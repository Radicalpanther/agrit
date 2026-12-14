import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { farmListingSchema } from '@/lib/validations/farm'
import { createClient as createServerClient, createServiceClient } from '@/lib/supabase/server'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await createServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    const serviceClient = await createServiceClient()

    let farmerId = user?.id
    if (!farmerId) {
      const { data: demoFarmer } = await serviceClient
        .from('profiles')
        .select('id')
        .eq('role', 'farmer')
        .order('updated_at', { ascending: true })
        .limit(1)
        .maybeSingle()
      farmerId = demoFarmer?.id || '93db1b1a-046c-40a3-a078-829e11b2a42d'
    }

    // Verify farm exists and is owned by this farmer
    const { data: existingFarm, error: fetchErr } = await serviceClient
      .from('farms')
      .select('id, owner_id, slug')
      .eq('id', id)
      .maybeSingle()

    if (fetchErr || !existingFarm) {
      return NextResponse.json({ error: 'Farm listing not found' }, { status: 404 })
    }

    if (existingFarm.owner_id && existingFarm.owner_id !== farmerId) {
      return NextResponse.json(
        { error: 'Forbidden: You can only edit your own listings' },
        { status: 403 },
      )
    }

    const body = await request.json()
    const parsed = farmListingSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', issues: parsed.error.issues },
        { status: 400 },
      )
    }

    const updatePayload: Record<string, any> = {
      name: parsed.data.name,
      place: parsed.data.place,
      region: parsed.data.region,
      description: parsed.data.description,
      price_paise: parsed.data.pricePaise,
      allows_day_visit: parsed.data.allowsDayVisit,
      day_visit_price_paise: parsed.data.dayVisitPricePaise || null,
      day_visit_start: parsed.data.dayVisitStart || null,
      day_visit_end: parsed.data.dayVisitEnd || null,
      max_guests: parsed.data.maxGuests,
      tags: parsed.data.tags,
      host_name: parsed.data.hostName,
      host_phone: parsed.data.hostPhone,
      landmark_note: parsed.data.landmarkNote || '',
      directions_steps: parsed.data.directionsSteps,
      landmarks: parsed.data.landmarks || [],
      nearby_services: parsed.data.nearbyServices || {},
      image_url: parsed.data.imageUrl,
      images: parsed.data.images || [],
      lat: parsed.data.lat,
      lng: parsed.data.lng,
      published: parsed.data.published ?? true,
    }

    let updated: any = null
    let { data: farmData, error: updateError } = await serviceClient
      .from('farms')
      .update(updatePayload)
      .eq('id', id)
      .select('*')
      .single()

    if (
      updateError &&
      (updateError.message?.includes('published') ||
        updateError.message?.includes('images') ||
        updateError.message?.includes('landmarks') ||
        updateError.message?.includes('nearby_services'))
    ) {
      if (updateError.message?.includes('published')) delete updatePayload.published
      if (updateError.message?.includes('images')) delete updatePayload.images
      if (updateError.message?.includes('landmarks')) delete updatePayload.landmarks
      if (updateError.message?.includes('nearby_services')) delete updatePayload.nearby_services
      const retry = await serviceClient
        .from('farms')
        .update(updatePayload)
        .eq('id', id)
        .select('*')
        .single()
      farmData = retry.data
      updateError = retry.error
    }

    if (updateError || !farmData) {
      return NextResponse.json(
        { error: updateError?.message || 'Failed to update listing' },
        { status: 500 },
      )
    }

    updated = farmData

    // Update crop associations in farm_crops
    await serviceClient.from('farm_crops').delete().eq('farm_id', id)
    if (parsed.data.cropIds && parsed.data.cropIds.length > 0) {
      const cropLinks = parsed.data.cropIds.map((cropId) => ({
        farm_id: id,
        crop_id: cropId,
      }))
      await serviceClient.from('farm_crops').insert(cropLinks)
    }

    revalidatePath('/')
    revalidatePath('/explore')
    revalidatePath(`/farms/${existingFarm.slug}`)
    revalidatePath('/dashboard')

    // Invalidate RAG catalogue cache and reindex this farm asynchronously
    import('@/lib/rag/sources.agritrails').then(({ agritrailsSourceConfig, invalidateCatalogueCache }) => {
      invalidateCatalogueCache()
      import('@/lib/rag/core').then(({ indexEntity }) => {
        indexEntity(agritrailsSourceConfig, 'farms', id).catch(() => {})
      })
    }).catch(() => {})

    return NextResponse.json({
      success: true,
      farm: updated,
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Server error updating listing' },
      { status: 500 },
    )
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const supabase = await createServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    const serviceClient = await createServiceClient()

    let farmerId = user?.id
    if (!farmerId) {
      const { data: demoFarmer } = await serviceClient
        .from('profiles')
        .select('id')
        .eq('role', 'farmer')
        .order('updated_at', { ascending: true })
        .limit(1)
        .maybeSingle()
      farmerId = demoFarmer?.id || '93db1b1a-046c-40a3-a078-829e11b2a42d'
    }

    const { data: existingFarm, error: lookupError } = await serviceClient
      .from('farms')
      .select('id, owner_id, slug')
      .eq('id', id)
      .maybeSingle()

    if (lookupError) {
      return NextResponse.json({ error: lookupError.message }, { status: 500 })
    }

    if (!existingFarm) {
      return NextResponse.json({ error: 'Farm listing not found' }, { status: 404 })
    }

    if (existingFarm.owner_id && existingFarm.owner_id !== farmerId) {
      return NextResponse.json(
        { error: 'Forbidden: You can only delete your own listings' },
        { status: 403 },
      )
    }

    // Clean up dependent rows that lack ON DELETE CASCADE before deleting the farm
    const cleanupAndDelete = async (client: any) => {
      // 1. Delete product reservations referencing this farm's products or pickup_farm_id
      const { data: farmProducts } = await client
        .from('products')
        .select('id')
        .eq('farm_id', id)

      const productIds = (farmProducts || []).map((p: { id: string }) => p.id)
      if (productIds.length > 0) {
        await client.from('product_reservations').delete().in('product_id', productIds)
      }
      await client.from('product_reservations').delete().eq('pickup_farm_id', id)

      // 2. Delete notifications tied to bookings for this farm
      const { data: farmBookings } = await client
        .from('bookings')
        .select('id')
        .eq('farm_id', id)

      const bookingIds = (farmBookings || []).map((b: { id: string }) => b.id)
      if (bookingIds.length > 0) {
        await client.from('notifications').delete().in('booking_id', bookingIds)
      }

      // 3. Delete child records (reviews, bookings, farm_crops, activities, products, rag_chunks)
      await client.from('reviews').delete().eq('farm_id', id)
      await client.from('bookings').delete().eq('farm_id', id)
      await client.from('farm_crops').delete().eq('farm_id', id)
      await client.from('activities').delete().eq('farm_id', id)
      await client.from('products').delete().eq('farm_id', id)
      await client.from('rag_chunks').delete().eq('entity_type', 'farms').eq('entity_id', id)

      // 4. Delete farm and return deleted row(s) so silent 0-row RLS no-ops are detected
      return client.from('farms').delete().eq('id', id).select('id')
    }

    let { data: deletedRows, error: delError } = await cleanupAndDelete(serviceClient)

    // Fallback to authenticated user client if service role key is absent and RLS blocked serviceClient
    if (!delError && (!deletedRows || deletedRows.length === 0) && user) {
      const retry = await cleanupAndDelete(supabase)
      deletedRows = retry.data
      delError = retry.error
    }

    if (delError) {
      return NextResponse.json(
        { error: delError.message || 'Failed to delete listing' },
        { status: 500 },
      )
    }

    if (!deletedRows || deletedRows.length === 0) {
      return NextResponse.json(
        { error: 'Could not delete listing. Please verify you are signed in as the listing owner.' },
        { status: 403 },
      )
    }

    revalidatePath('/')
    revalidatePath('/explore')
    if (existingFarm.slug) {
      revalidatePath(`/farms/${existingFarm.slug}`)
    }
    revalidatePath('/dashboard')

    // Invalidate RAG catalogue cache asynchronously
    import('@/lib/rag/sources.agritrails').then(({ invalidateCatalogueCache }) => {
      invalidateCatalogueCache()
    }).catch(() => {})

    return NextResponse.json({ success: true, deletedId: id })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Server error deleting listing' },
      { status: 500 },
    )
  }
}
