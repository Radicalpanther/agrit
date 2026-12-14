'use client'

import DashboardLoading from './loading'
import { ListSkeleton, Skeleton } from '@/components/LoadingSkeleton'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Eye,
  EyeOff,
  MapPin,
  Plus,
  ShoppingBasket,
  Trash2,
  X,
  PackageCheck,
  Clock,
  Sparkles,
  Info,
  Compass,
  Upload,
  Image as ImageIcon,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { formatRupees } from '@/lib/money'
import { TelegramConnect } from '@/components/TelegramConnect'
import { FarmListingModal, type ListingWizardStep } from '@/components/FarmListingModal'
import { useTranslations, useLocale } from 'next-intl'
import dynamic from 'next/dynamic'

const LocationPicker = dynamic(
  () => import('@/components/LocationPicker').then((m) => m.LocationPicker),
  {
    ssr: false,
    loading: () => <Skeleton className="h-60 w-full" />,
  },
)

const TripMap = dynamic(
  () => import('@/components/TripMap').then((m) => m.TripMap),
  {
    ssr: false,
    loading: () => <Skeleton className="h-60 w-full" />,
  },
)

interface FarmerData {
  farmerId: string
  profile: { full_name: string; phone?: string; role: string }
  isDemo: boolean
  stats: {
    upcomingGuests: number
    thisMonthEarningsPaise: number
    newProduceOrders: number
  }
  farms: any[]
  bookings: any[]
  products: any[]
  reservations: any[]
  availableCrops: any[]
}

export default function DashboardPage() {
  const t = useTranslations('dashboard')
  const tBooking = useTranslations('booking')
  const locale = useLocale()

  const getStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      pending: tBooking('statuses.pending'),
      confirmed: tBooking('statuses.confirmed'),
      declined: tBooking('statuses.declined'),
      completed: tBooking('statuses.completed'),
      cancelled: tBooking('statuses.cancelled'),
    }
    return map[status.toLowerCase()] || status
  }

  const getReservationStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      reserved: t('inventory.reservationStatuses.reserved'),
      ready: t('inventory.reservationStatuses.ready'),
      collected: t('inventory.reservationStatuses.collected'),
      cancelled: t('inventory.reservationStatuses.cancelled'),
    }
    return map[status.toLowerCase()] || status
  }

  const [data, setData] = useState<FarmerData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Listing modal state
  const [isListingModalOpen, setIsListingModalOpen] = useState(false)
  const [listingStep, setListingStep] = useState<ListingWizardStep>(1)
  const [editingFarmId, setEditingFarmId] = useState<string | null>(null)
  const [listingSubmitting, setListingSubmitting] = useState(false)
  const [listingFormError, setListingFormError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)
  const [deletingFarm, setDeletingFarm] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  // Listing Form Fields (prices entered in ₹ Rupees and converted to paise on submit)
  const [name, setName] = useState('')
  const [place, setPlace] = useState('')
  const [region, setRegion] = useState('Maharashtra')
  const [farmStory, setFarmStory] = useState('')
  const [farmActivities, setFarmActivities] = useState('')
  const [farmMeals, setFarmMeals] = useState('')
  const [farmRooms, setFarmRooms] = useState('')
  const [priceRupees, setPriceRupees] = useState<number | ''>(2500)
  const [allowsDayVisit, setAllowsDayVisit] = useState(false)
  const [dayVisitPriceRupees, setDayVisitPriceRupees] = useState<number | ''>(850)
  const [dayVisitStart, setDayVisitStart] = useState('09:00')
  const [dayVisitEnd, setDayVisitEnd] = useState('17:00')
  const [maxGuests, setMaxGuests] = useState(4)
  const [hostName, setHostName] = useState('')
  const [hostPhone, setHostPhone] = useState('')
  const [landmarkNote, setLandmarkNote] = useState('')
  const [directionsSteps, setDirectionsSteps] = useState<string[]>([
    'Take state highway towards village exit',
    'Follow hand-painted farm stay signboard at the crossroad',
  ])
  const [landmarks, setLandmarks] = useState<
    Array<{ name: string; type: string; note: string; distance_km_to_farm: number | '' }>
  >([])
  const [nearbyServices, setNearbyServices] = useState<{
    fuel?: { name?: string; distance_km?: number | ''; phone?: string }
    atm?: { name?: string; distance_km?: number | '' }
    pharmacy?: { name?: string; distance_km?: number | ''; phone?: string }
    grocery?: { name?: string; distance_km?: number | '' }
    hospital?: { name?: string; distance_km?: number | ''; phone?: string }
    police?: { name?: string; distance_km?: number | ''; phone?: string }
  }>({})
  const [selectedCropIds, setSelectedCropIds] = useState<string[]>([])
  const [imageUrl, setImageUrl] = useState('')
  const [galleryImages, setGalleryImages] = useState<string[]>([])
  const [isUploadingImages, setIsUploadingImages] = useState(false)
  const [lat, setLat] = useState(17.0016)
  const [lng, setLng] = useState(73.312)
  const [published, setPublished] = useState(true)

  // Add Product Modal state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false)
  const [productFarmId, setProductFarmId] = useState('')
  const [productName, setProductName] = useState('')
  const [productDetail, setProductDetail] = useState('')
  const [productUnit, setProductUnit] = useState('1 kg')
  const [productPriceRupees, setProductPriceRupees] = useState<number | ''>(250)
  const [productStock, setProductStock] = useState(20)
  const [productSubmitting, setProductSubmitting] = useState(false)
  const [productError, setProductError] = useState<string | null>(null)
  const [showAllProducts, setShowAllProducts] = useState(false)
  const [showAllFarms, setShowAllFarms] = useState(false)
  const [showAllBookings, setShowAllBookings] = useState(false)

  // View mode switcher: 'farmer' or 'tourist'
  const [viewMode, setViewMode] = useState<'farmer' | 'tourist'>('farmer')
  const [touristData, setTouristData] = useState<{ profile: any; bookings: any[] } | null>(null)
  const [touristLoading, setTouristLoading] = useState(false)
  const [touristError, setTouristError] = useState<string | null>(null)
  const [expandedBookingId, setExpandedBookingId] = useState<string | null>(null)

  const touristAbortControllerRef = useRef<AbortController | null>(null)
  const touristDataRef = useRef(touristData)
  touristDataRef.current = touristData
  const lastMapInteractionRef = useRef<number>(0)

  const handleMapInteraction = useCallback(() => {
    lastMapInteractionRef.current = Date.now()
  }, [])

  const loadTouristData = useCallback(async (_isManualTrigger?: boolean) => {
    if (touristAbortControllerRef.current) {
      touristAbortControllerRef.current.abort()
    }
    const controller = new AbortController()
    touristAbortControllerRef.current = controller

    // Full page loading state only when no cached data is present
    if (!touristDataRef.current) {
      setTouristLoading(true)
    }

    try {
      const res = await fetch('/api/tourist/bookings', {
        signal: controller.signal,
      })
      if (!res.ok) {
        throw new Error(`Failed to load tourist bookings (${res.status})`)
      }
      const json = await res.json()
      setTouristData(json)
      setTouristError(null)
      if (json.bookings?.length > 0) {
        setExpandedBookingId((prev) => prev || json.bookings[0].id)
      }
    } catch (e: unknown) {
      const err = e as { name?: string; message?: string }
      if (err?.name === 'AbortError') {
        return
      }
      console.error('Error fetching tourist bookings', e)
      if (!touristDataRef.current) {
        setTouristError(err?.message || 'Failed to load bookings')
      }
    } finally {
      if (touristAbortControllerRef.current === controller) {
        touristAbortControllerRef.current = null
        setTouristLoading(false)
      }
    }
  }, [])

  const loadDashboardData = async () => {
    try {
      const res = await fetch('/api/farmer/overview', { cache: 'no-store' })
      const json = await res.json()
      if (!res.ok) {
        if (res.status === 403) {
          // Current user is a tourist viewing dashboard
          setViewMode('tourist')
          setError(null)
          await loadTouristData(false)
          return
        }
        setError(json.error || 'Failed to load dashboard')
        return
      }
      setData(json)
      if (json.farms?.length > 0 && !productFarmId) {
        setProductFarmId(json.farms[0].id)
      }
      if (json.profile?.full_name && !hostName) {
        const hName = /jbehd/i.test(json.profile.full_name) ? 'Rajesh Patil' : json.profile.full_name
        setHostName(hName)
      }
      if (json.profile?.phone && !hostPhone) {
        setHostPhone(json.profile.phone)
      }
      if (json.profile?.role === 'tourist') {
        setViewMode('tourist')
        await loadTouristData(false)
      } else {
        setViewMode('farmer')
      }
    } catch {
      setError('An error occurred while connecting to the dashboard service')
    } finally {
      setLoading(false)
    }
  }

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      if (touristAbortControllerRef.current) {
        touristAbortControllerRef.current.abort()
      }
    }
  }, [])

  useEffect(() => {
    const isTouristParam =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('view') === 'tourist'

    if (isTouristParam) {
      setViewMode('tourist')
      loadTouristData(false).finally(() => setLoading(false))
    } else {
      loadDashboardData()
    }
  }, [loadTouristData])

  const composeFullDescription = () => {
    const sections = [
      farmStory.trim(),
      farmActivities.trim() ? `Crops & Activities: ${farmActivities.trim()}` : '',
      farmMeals.trim() ? `Meals & Food: ${farmMeals.trim()}` : '',
      farmRooms.trim() ? `Stay & Comfort: ${farmRooms.trim()}` : '',
    ].filter(Boolean)
    return sections.join('\n\n')
  }

  const parseExistingDescription = (raw: string) => {
    const text = (raw || '').trim()
    const actMatch = text.match(/Crops & Activities:\s*([^\n]+(?:\n(?!Meals & Food:|Stay & Comfort:)[^\n]+)*)/i)
    const mealMatch = text.match(/Meals & Food:\s*([^\n]+(?:\n(?!Stay & Comfort:)[^\n]+)*)/i)
    const roomMatch = text.match(/Stay & Comfort:\s*([\s\S]+)$/i)
    if (actMatch || mealMatch || roomMatch) {
      const storyPart = text.split(/Crops & Activities:|Meals & Food:|Stay & Comfort:/i)[0]?.trim() || ''
      return {
        story: storyPart,
        activities: actMatch?.[1]?.trim() || '',
        meals: mealMatch?.[1]?.trim() || '',
        rooms: roomMatch?.[1]?.trim() || '',
      }
    }
    return { story: text, activities: '', meals: '', rooms: '' }
  }

  // Open Create Listing modal
  const openCreateListing = () => {
    setEditingFarmId(null)
    setListingStep(1)
    setName('')
    setPlace('')
    setRegion('Maharashtra')
    setFarmStory('')
    setFarmActivities('')
    setFarmMeals('')
    setFarmRooms('')
    setPriceRupees(2500)
    setAllowsDayVisit(false)
    setDayVisitPriceRupees(850)
    setDayVisitStart('09:00')
    setDayVisitEnd('17:00')
    setMaxGuests(4)
    const initialHost = data?.profile?.full_name && !/jbehd/i.test(data.profile.full_name) ? data.profile.full_name : 'Rajesh Patil'
    setHostName(initialHost)
    setHostPhone(data?.profile?.phone || '+919800000002')
    setLandmarkNote('')
    setDirectionsSteps([
      'Take state highway towards village exit',
      'Follow hand-painted farm stay signboard at the crossroad',
    ])
    setLandmarks([])
    setNearbyServices({})
    setSelectedCropIds([])
    setImageUrl('')
    setGalleryImages([])
    setLat(17.0016)
    setLng(73.312)
    setPublished(true)
    setListingFormError(null)
    setIsListingModalOpen(true)
  }

  // Open Edit Listing modal
  const openEditListing = (farm: any) => {
    setEditingFarmId(farm.id)
    setListingStep(1)
    setName(farm.name || '')
    setPlace(farm.place || '')
    setRegion(farm.region || 'Maharashtra')
    const parsedDesc = parseExistingDescription(farm.description || '')
    setFarmStory(parsedDesc.story)
    setFarmActivities(parsedDesc.activities)
    setFarmMeals(parsedDesc.meals)
    setFarmRooms(parsedDesc.rooms)
    setPriceRupees(farm.price_paise ? Math.round(Number(farm.price_paise) / 100) : 2000)
    setAllowsDayVisit(Boolean(farm.allows_day_visit))
    setDayVisitPriceRupees(farm.day_visit_price_paise ? Math.round(Number(farm.day_visit_price_paise) / 100) : 800)
    setDayVisitStart(farm.day_visit_start ? farm.day_visit_start.slice(0, 5) : '09:00')
    setDayVisitEnd(farm.day_visit_end ? farm.day_visit_end.slice(0, 5) : '17:00')
    setMaxGuests(farm.max_guests || 4)
    const editHost = farm.host_name && !/jbehd/i.test(farm.host_name)
      ? farm.host_name
      : (data?.profile?.full_name && !/jbehd/i.test(data.profile.full_name) ? data.profile.full_name : 'Rajesh Patil')
    setHostName(editHost)
    setHostPhone(farm.host_phone || data?.profile?.phone || '')
    setLandmarkNote(farm.landmark_note || '')
    setDirectionsSteps(
      Array.isArray(farm.directions_steps) && farm.directions_steps.length > 0
        ? farm.directions_steps
        : ['Take main road to the farm entrance gate'],
    )
    setLandmarks(
      Array.isArray(farm.landmarks)
        ? farm.landmarks
        : Array.isArray(farm.raw?.landmarks)
        ? farm.raw.landmarks
        : [],
    )
    setNearbyServices(farm.nearby_services || farm.nearbyServices || farm.raw?.nearby_services || {})
    const existingCropIds = farm.crops
      ? farm.crops.map((fc: any) => fc.crop?.id || fc.crop_id).filter(Boolean)
      : []
    setSelectedCropIds(existingCropIds)
    const farmPrimaryImage = farm.image_url || ''
    setImageUrl(farmPrimaryImage)
    const existingImgs: string[] = Array.isArray(farm.images) && farm.images.length > 0
      ? farm.images
      : (farmPrimaryImage ? [farmPrimaryImage] : [])
    setGalleryImages(existingImgs)
    setLat(Number(farm.lat) || 17.0016)
    setLng(Number(farm.lng) || 73.312)
    setPublished(farm.published !== false)
    setListingFormError(null)
    setIsListingModalOpen(true)
  }

  const handleNextListingStep = () => {
    setListingFormError(null)
    if (listingStep === 1) {
      if (name.trim().length < 3 || !region.trim()) {
        setListingFormError(t('farmModal.step1Error'))
        return
      }
      setListingStep(2)
      return
    }
    if (listingStep === 2) {
      if (place.trim().length < 2 || !priceRupees || Number(priceRupees) <= 0 || maxGuests < 1) {
        setListingFormError(t('farmModal.step2Error'))
        return
      }
      setListingStep(3)
      return
    }
    if (listingStep === 3) {
      if (
        farmStory.trim().length < 8 ||
        farmActivities.trim().length < 5 ||
        farmMeals.trim().length < 5 ||
        farmRooms.trim().length < 5
      ) {
        setListingFormError(t('farmModal.step3Error'))
        return
      }
      setListingStep(4)
      return
    }
    if (listingStep === 4) {
      if (galleryImages.length === 0) {
        setListingFormError(t('farmModal.step4Error'))
        return
      }
      setListingStep(5)
    }
  }

  const compressImageFile = (file: File): Promise<string> =>
    new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string
        if (!dataUrl) return resolve('')
        const img = new Image()
        img.onload = () => {
          const maxWidth = 1200
          const scale = img.width > maxWidth ? maxWidth / img.width : 1
          const canvas = document.createElement('canvas')
          canvas.width = Math.round(img.width * scale)
          canvas.height = Math.round(img.height * scale)
          const ctx = canvas.getContext('2d')
          if (!ctx) return resolve(dataUrl)
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
          resolve(canvas.toDataURL('image/jpeg', 0.78))
        }
        img.onerror = () => resolve(dataUrl)
        img.src = dataUrl
      }
      reader.onerror = () => resolve('')
      reader.readAsDataURL(file)
    })

  // Handle uploading multiple image files from device with lightweight compression
  const handleMultipleFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    setIsUploadingImages(true)
    setListingFormError(null)
    try {
      const loadedDataUrls = (await Promise.all(Array.from(files).map(compressImageFile))).filter(Boolean)
      if (loadedDataUrls.length > 0) {
        setGalleryImages((prev) => {
          const updated = [...prev, ...loadedDataUrls]
          if (!imageUrl && updated.length > 0) {
            setImageUrl(updated[0])
          }
          return updated
        })
      }
    } finally {
      setIsUploadingImages(false)
      e.target.value = ''
    }
  }

  // Handle removing an image from gallery
  const handleRemoveGalleryImage = (indexToRemove: number) => {
    setGalleryImages((prev) => {
      const updated = prev.filter((_, idx) => idx !== indexToRemove)
      if (imageUrl === prev[indexToRemove]) {
        setImageUrl(updated[0] || '')
      }
      return updated
    })
  }

  // Handle Save Listing (Create / Update)
  const handleSaveListing = async (e: React.FormEvent) => {
    e.preventDefault()
    setListingFormError(null)

    if (landmarkNote.trim().length < 4) {
      setListingFormError(t('farmModal.step5LandmarkError'))
      return
    }
    if (galleryImages.length === 0) {
      setListingFormError(t('farmModal.step4Error'))
      return
    }

    setListingSubmitting(true)

    const cleanSteps = directionsSteps
      .map((s) => s.trim())
      .filter((s) => s.length > 0)

    const cleanLandmarks = landmarks
      .filter((l) => l.name && l.name.trim().length > 0)
      .map((l) => ({
        name: l.name.trim(),
        type: l.type || 'town',
        note: l.note?.trim() || '',
        distance_km_to_farm:
          l.distance_km_to_farm === '' || l.distance_km_to_farm === null || l.distance_km_to_farm === undefined
            ? null
            : Number(l.distance_km_to_farm),
      }))

    const cleanNearbyServices = {
      fuel: nearbyServices.fuel?.name ? {
        name: nearbyServices.fuel.name.trim(),
        distance_km: Number(nearbyServices.fuel.distance_km) || 0,
        phone: nearbyServices.fuel.phone?.trim() || '',
      } : undefined,
      atm: nearbyServices.atm?.name ? {
        name: nearbyServices.atm.name.trim(),
        distance_km: Number(nearbyServices.atm.distance_km) || 0,
      } : undefined,
      pharmacy: nearbyServices.pharmacy?.name ? {
        name: nearbyServices.pharmacy.name.trim(),
        distance_km: Number(nearbyServices.pharmacy.distance_km) || 0,
        phone: nearbyServices.pharmacy.phone?.trim() || '',
      } : undefined,
      grocery: nearbyServices.grocery?.name ? {
        name: nearbyServices.grocery.name.trim(),
        distance_km: Number(nearbyServices.grocery.distance_km) || 0,
      } : undefined,
      hospital: nearbyServices.hospital?.name ? {
        name: nearbyServices.hospital.name.trim(),
        distance_km: Number(nearbyServices.hospital.distance_km) || 0,
        phone: nearbyServices.hospital.phone?.trim() || '',
      } : undefined,
      police: nearbyServices.police?.name ? {
        name: nearbyServices.police.name.trim(),
        distance_km: Number(nearbyServices.police.distance_km) || 0,
        phone: nearbyServices.police.phone?.trim() || '',
      } : undefined,
    }

    const effectiveImageUrl = imageUrl.trim() || galleryImages[0]
    const cleanGallery = Array.from(
      new Set([effectiveImageUrl, ...galleryImages].filter(Boolean)),
    )

    const composedDescription = composeFullDescription()

    const payload = {
      name: name.trim(),
      place: place.trim(),
      region: region.trim(),
      description: composedDescription,
      pricePaise: Math.round(Number(priceRupees || 0) * 100),
      allowsDayVisit,
      dayVisitPricePaise: allowsDayVisit && dayVisitPriceRupees ? Math.round(Number(dayVisitPriceRupees) * 100) : null,
      dayVisitStart: allowsDayVisit ? dayVisitStart : null,
      dayVisitEnd: allowsDayVisit ? dayVisitEnd : null,
      maxGuests: Number(maxGuests),
      tags: [],
      hostName: hostName.trim(),
      hostPhone: hostPhone.trim(),
      landmarkNote: landmarkNote.trim(),
      directionsSteps: cleanSteps,
      landmarks: cleanLandmarks,
      nearbyServices: cleanNearbyServices,
      cropIds: selectedCropIds,
      imageUrl: effectiveImageUrl,
      images: cleanGallery,
      lat: Number(lat),
      lng: Number(lng),
      published,
    }

    try {
      const url = editingFarmId
        ? `/api/farmer/farms/${editingFarmId}`
        : '/api/farmer/farms'
      const method = editingFarmId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const json = await res.json()
      if (!res.ok) {
        setListingFormError(json.error || 'Failed to save listing')
        return
      }

      setIsListingModalOpen(false)
      loadDashboardData()
    } catch {
      setListingFormError('Network error saving listing')
    } finally {
      setListingSubmitting(false)
    }
  }

  // Toggle publish / unpublish
  const handleTogglePublish = async (farmId: string, currentPublished: boolean) => {
    try {
      const res = await fetch(`/api/farmer/farms/${farmId}/publish`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: !currentPublished }),
      })
      if (res.ok) {
        loadDashboardData()
      }
    } catch (e) {
      console.error('Error toggling published status', e)
    }
  }

  // Open in-app delete confirmation modal
  const handleDeleteFarm = (farmId: string, farmName: string) => {
    setDeleteError(null)
    setDeleteTarget({ id: farmId, name: farmName })
  }

  // Confirm delete listing
  const confirmDeleteFarm = async () => {
    if (!deleteTarget || deletingFarm) return
    setDeletingFarm(true)
    setDeleteError(null)
    try {
      const res = await fetch(`/api/farmer/farms/${deleteTarget.id}`, {
        method: 'DELETE',
        cache: 'no-store',
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setDeleteError(json.error || t('listings.deleteFailed'))
        return
      }
      const removedId = deleteTarget.id
      setData((prev) =>
        prev
          ? {
              ...prev,
              farms: prev.farms.filter((f) => f.id !== removedId),
            }
          : prev,
      )
      setDeleteTarget(null)
      await loadDashboardData()
    } catch (e) {
      console.error('Error deleting listing', e)
      setDeleteError(t('listings.deleteFailed'))
    } finally {
      setDeletingFarm(false)
    }
  }

  // Booking confirm / decline
  const handleBookingAction = async (bookingId: string, status: 'confirmed' | 'declined') => {
    try {
      const res = await fetch(`/api/farmer/bookings/${bookingId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (res.ok) {
        loadDashboardData()
      }
    } catch (e) {
      console.error('Error updating booking status', e)
    }
  }

  // Update product stock
  const handleStockUpdate = async (productId: string, currentStock: number, delta: number) => {
    const newStock = Math.max(0, currentStock + delta)
    try {
      const res = await fetch(`/api/farmer/products/${productId}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: newStock }),
      })
      if (res.ok) {
        setData((prev) => {
          if (!prev) return prev
          return {
            ...prev,
            products: prev.products.map((p) =>
              p.id === productId ? { ...p, stock: newStock } : p,
            ),
          }
        })
      }
    } catch (e) {
      console.error('Error updating stock', e)
    }
  }

  // Reservation mark ready / collected
  const handleReservationStatus = async (
    reservationId: string,
    status: 'ready' | 'collected' | 'cancelled',
  ) => {
    try {
      const res = await fetch(`/api/farmer/reservations/${reservationId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (res.ok) {
        loadDashboardData()
      }
    } catch (e) {
      console.error('Error updating reservation status', e)
    }
  }

  // Add Product form submit
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    setProductError(null)
    setProductSubmitting(true)

    try {
      const res = await fetch('/api/farmer/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmId: productFarmId,
          name: productName.trim(),
          detail: productDetail.trim(),
          unit: productUnit.trim(),
          pricePaise: Math.round(Number(productPriceRupees || 0) * 100),
          stock: Number(productStock),
          inSeasonMonths: [],
        }),
      })

      const json = await res.json()
      if (!res.ok) {
        setProductError(json.error || 'Failed to add product')
        return
      }

      setIsProductModalOpen(false)
      setProductName('')
      setProductDetail('')
      loadDashboardData()
    } catch {
      setProductError('Network error adding product')
    } finally {
      setProductSubmitting(false)
    }
  }

  if (loading) return <DashboardLoading />

  if (viewMode !== 'tourist' && error && !data) {
    return (
      <section className="dashboard-page" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <p className="section-kicker" style={{ color: '#b33939' }}>{t('portalError')}</p>
        <h2>{t('unableToLoad')}</h2>
        <p className="muted" style={{ maxWidth: '420px', margin: '10px auto 24px', lineHeight: 1.6 }}>
          {error}
        </p>
        <button
          type="button"
          onClick={() => {
            setLoading(true)
            setError(null)
            loadDashboardData()
          }}
          className="outline-btn"
          style={{ padding: '10px 20px', fontSize: '12px' }}
        >
          {t('retryConnection')}
        </button>
      </section>
    )
  }

  const rawFarmerName = data?.profile?.full_name?.trim() || ''
  const farmerName = (!rawFarmerName || /jbehd/i.test(rawFarmerName)) ? 'Rajesh Patil' : rawFarmerName
  const farms = data?.farms || []
  const INITIAL_FARM_LIMIT = 4
  const displayedFarms = showAllFarms ? farms : farms.slice(0, INITIAL_FARM_LIMIT)
  const hasMoreFarms = farms.length > INITIAL_FARM_LIMIT

  const bookings = data?.bookings || []
  const INITIAL_BOOKING_LIMIT = 4
  const displayedBookings = showAllBookings ? bookings : bookings.slice(0, INITIAL_BOOKING_LIMIT)
  const hasMoreBookings = bookings.length > INITIAL_BOOKING_LIMIT

  const products = data?.products || []
  const INITIAL_PRODUCT_LIMIT = 6
  const displayedProducts = showAllProducts ? products : products.slice(0, INITIAL_PRODUCT_LIMIT)
  const hasMoreProducts = products.length > INITIAL_PRODUCT_LIMIT
  const reservations = data?.reservations || []
  const availableCrops = data?.availableCrops || []
  const stats = data?.stats || {
    upcomingGuests: 0,
    thisMonthEarningsPaise: 0,
    newProduceOrders: 0,
  }

  const isTouristRole =
    touristData?.profile?.role === 'tourist' || data?.profile?.role === 'tourist'

  return (
    <section className="dashboard-page">
      {viewMode === 'tourist' ? (
        <div>
          <div className="dashboard-head" style={{ marginBottom: '28px' }}>
            <div>
              <p className="section-kicker">{t('tourist.portalKicker')}</p>
              <h1>{t('tourist.heading')}</h1>
              <p>{t('tourist.subhead')}</p>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <Link className="primary-btn" href="/explore" style={{ textDecoration: 'none' }}>
                {t('tourist.exploreMore')}
              </Link>
            </div>
          </div>

          {touristLoading && !touristData ? (
            <ListSkeleton label={t('tourist.loadingBookings')} />
          ) : touristError && !touristData ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', border: '1px solid var(--line)' }}>
              <p className="section-kicker" style={{ color: '#b33939' }}>{t('portalError')}</p>
              <h2>{t('unableToLoad')}</h2>
              <p className="muted" style={{ maxWidth: '420px', margin: '10px auto 24px', lineHeight: 1.6 }}>
                {touristError}
              </p>
              <button
                type="button"
                onClick={() => loadTouristData(false)}
                className="outline-btn"
                style={{ padding: '10px 20px', fontSize: '12px' }}
              >
                {t('retryConnection')}
              </button>
            </div>
          ) : !touristData?.bookings || touristData.bookings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', background: '#fff', border: '1px solid var(--line)' }}>
              <p style={{ fontSize: '15px', color: 'var(--ink)', marginBottom: '8px' }}>
                {t('tourist.emptyHeading')}
              </p>
              <p className="muted" style={{ marginBottom: '20px' }}>
                {t('tourist.emptySubhead')}
              </p>
              <Link className="primary-btn" href="/explore" style={{ textDecoration: 'none' }}>
                {t('tourist.browseStays')}
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
              {touristData.bookings.map((booking: any) => {
                const farm = booking.farm || {}
                const checkInDate = booking.check_in
                const isPending = booking.status === 'pending'
                const reservations = booking.reservations || []

                return (
                  <div
                    key={booking.id}
                    style={{
                      background: '#ffffff',
                      border: '1px solid var(--line)',
                      padding: '28px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        borderBottom: '1px solid var(--line)',
                        paddingBottom: '16px',
                        marginBottom: '16px',
                        flexWrap: 'wrap',
                        gap: '12px',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                          <span
                            className={`booking-status ${isPending ? 'pending' : ''}`}
                            style={{ textTransform: 'uppercase', fontSize: '10px', fontWeight: 800 }}
                          >
                            {getStatusLabel(booking.status)}
                          </span>
                          <span style={{ fontSize: '11px', color: 'var(--muted)', letterSpacing: '0.5px' }}>
                            {t('tourist.ref', { id: booking.id })}
                          </span>
                        </div>
                        <h2 style={{ fontSize: '24px', letterSpacing: '-0.5px', margin: '4px 0' }}>
                          {farm.name || 'Farm Stay'}
                        </h2>
                        <p className="muted" style={{ margin: '4px 0 0' }}>
                          <MapPin size={13} /> {farm.place || 'Rural district'} · {farm.region}
                        </p>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <strong style={{ fontSize: '20px', color: 'var(--ink)' }}>
                          {formatRupees(booking.total_paise, locale)}
                        </strong>
                        <small style={{ display: 'block', fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>
                          {booking.visit_type === 'day' ? t('bookings.dayVisit') : t('bookings.nightCount', { count: booking.nights })} · {t('bookings.guestCount', { count: booking.guests })}
                        </small>
                        {booking.check_in && (
                          <small style={{ display: 'block', fontSize: '11px', color: 'var(--forest)', fontWeight: 700, marginTop: '2px' }}>
                            {t('tourist.arrival', {
                              date: new Date(booking.check_in).toLocaleDateString(locale, {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              }),
                            })}
                          </small>
                        )}
                      </div>
                    </div>

                    {reservations.length > 0 && (
                      <div
                        style={{
                          background: 'var(--cream)',
                          border: '1px solid var(--line)',
                          padding: '12px 16px',
                          marginBottom: '20px',
                        }}
                      >
                        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--forest)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>
                          {t('tourist.reservedProducts', { count: reservations.length })}
                        </span>
                        <ul style={{ margin: '6px 0 0', paddingLeft: '20px', fontSize: '12px', color: '#53685d' }}>
                          {reservations.map((res: any) => (
                            <li key={res.id}>
                              <strong>{res.product?.name}</strong> × {res.qty} ({res.product?.unit}) — {formatRupees((res.product?.price_paise || 0) * res.qty, locale)} · {t('tourist.status', { status: getReservationStatusLabel(res.status) })}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Collapsible Travel map section per booking */}
                    <details
                      className="tourist-travel-map-collapsible"
                      onToggle={handleMapInteraction}
                      style={{
                        marginTop: '16px',
                        border: '1px solid var(--line)',
                        background: '#ffffff',
                      }}
                    >
                      <summary
                        style={{
                          padding: '12px 16px',
                          fontWeight: 700,
                          fontSize: '13px',
                          color: 'var(--forest)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          background: 'var(--cream)',
                          userSelect: 'none',
                        }}
                      >
                        <Compass size={14} />
                        <span>{t('tourist.travelMapDirections')}</span>
                        <span
                          style={{
                            fontSize: '11px',
                            color: 'var(--muted)',
                            fontWeight: 400,
                            marginLeft: 'auto',
                          }}
                        >
                          {t('tourist.tapToViewRoute')}
                        </span>
                      </summary>
                      <div style={{ padding: '14px' }}>
                        <TripMap
                          key={`trip-map-${booking.id}`}
                          farm={farm}
                          bookingId={booking.id}
                          guestName={booking.guest_name || touristData?.profile?.full_name || 'Guest Traveller'}
                          checkInDate={checkInDate}
                          visitType={booking.visit_type}
                          guests={booking.guests}
                          bookingStatus={booking.status}
                          reservations={reservations}
                          onInteraction={handleMapInteraction}
                        />
                      </div>
                    </details>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Head */}
          <div className="dashboard-head flex-wrap">
            <div className="min-w-0 max-w-full flex-auto">
              <p className="section-kicker">{t('farmerPortal')}</p>
              <h1 style={{ wordBreak: 'break-word' }}>{t('greeting', { name: farmerName })}</h1>
              <p>{t('subtitle')}</p>
            </div>
            <div
              className="dashboard-head-actions max-w-full shrink-0"
              style={{
                display: 'flex',
                gap: '10px',
                alignItems: 'center',
                flexWrap: 'wrap',
              }}
            >
              <TelegramConnect compact showDisconnect role="farmer" />
              <button
                className="primary-btn h-11"
                type="button"
                onClick={openCreateListing}
                style={{ whiteSpace: 'nowrap', borderRadius: '10px' }}
              >
                <span>+</span> {t('addNewListing')}
              </button>
            </div>
          </div>

      {/* Overview Stats */}
      <div className="dashboard-stats">
        <div>
          <span className="stat-icon green">
            <ClipboardList size={19} />
          </span>
          <span>
            <strong>{stats.upcomingGuests}</strong>
            <small>{t('stats.upcomingGuests')}</small>
          </span>
          <b>{t('stats.active')}</b>
        </div>

        <div>
          <span className="stat-icon yellow">
            <CalendarDays size={19} />
          </span>
          <span>
            <strong>{formatRupees(stats.thisMonthEarningsPaise, locale)}</strong>
            <small>{t('stats.monthEarnings')}</small>
          </span>
          <b>{t('stats.direct')}</b>
        </div>

        <div>
          <span className="stat-icon blue">
            <ShoppingBasket size={19} />
          </span>
          <span>
            <strong>{stats.newProduceOrders}</strong>
            <small>{t('stats.newOrders')}</small>
          </span>
          <b>{t('stats.pickup')}</b>
        </div>
      </div>

      {/* Main Grid: Listings + Bookings */}
      <div className="dashboard-grid items-start">
        {/* Panel 1: My Listings */}
        <div className="dashboard-panel">
          <div className="panel-title">
            <div>
              <p className="section-kicker">{t('listings.kicker', { count: farms.length })}</p>
              <h2>{t('listings.heading')}</h2>
            </div>
            <button
              className="text-btn"
              type="button"
              onClick={openCreateListing}
            >
              {t('listings.newStay')}
            </button>
          </div>

          {farms.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '20px 0' }}>
              {t('listings.empty')}
            </p>
          ) : (
            <>
              {displayedFarms.map((farm) => {
                const isPub = farm.published !== false
                return (
                  <div className="listing-row" key={farm.id}>
                    <img
                      src={farm.image_url}
                      alt={farm.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = '/placeholder.jpg'
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={{ margin: '0 0 2px' }}>
                        <Link
                          href={`/farms/${farm.slug}`}
                          style={{ color: 'inherit', textDecoration: 'none' }}
                        >
                          {farm.name}
                        </Link>
                      </h3>
                      <p style={{ margin: '0 0 4px' }}>
                        {farm.place} · {t('listings.guestsMax', { count: farm.max_guests })}
                      </p>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <span
                          className="status-pill"
                          style={{
                            background: isPub ? '#e4f0e1' : '#f0f0f0',
                            color: isPub ? 'var(--forest)' : 'var(--muted)',
                          }}
                        >
                          {isPub ? t('listings.published') : t('listings.unpublished')}
                        </span>
                        {farm.allows_day_visit && (
                          <span className="status-pill" style={{ background: '#e8f0fe', color: '#1a56db' }}>
                            {t('listings.dayVisits')}
                          </span>
                        )}
                      </div>
                    </div>
                    <strong>
                      {formatRupees(farm.price_paise, locale)}
                      <small>{t('listings.perGuest')}</small>
                    </strong>
                    <div style={{ display: 'flex', gap: '4px', alignItems: 'center', flex: '0 0 auto', flexShrink: 0 }}>
                      <button
                        className="icon-only"
                        title={isPub ? t('listings.unpublishAction') : t('listings.publishAction')}
                        onClick={() => handleTogglePublish(farm.id, isPub)}
                        type="button"
                        style={{ padding: '6px', cursor: 'pointer' }}
                      >
                        {isPub ? <Eye size={15} /> : <EyeOff size={15} />}
                      </button>
                      <button
                        className="icon-only"
                        title={t('listings.editAction')}
                        onClick={() => openEditListing(farm)}
                        type="button"
                        style={{ padding: '6px', cursor: 'pointer' }}
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        className="icon-only"
                        title={t('listings.deleteAction')}
                        onClick={() => handleDeleteFarm(farm.id, farm.name)}
                        type="button"
                        style={{ padding: '6px', cursor: 'pointer', color: '#c0392b' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                )
              })}
              {hasMoreFarms && (
                <button
                  type="button"
                  className="dashboard-view-more-btn"
                  onClick={() => setShowAllFarms((prev) => !prev)}
                  aria-expanded={showAllFarms}
                >
                  <span>
                    {showAllFarms
                      ? t('listings.showLess')
                      : t('listings.viewMore', { count: farms.length - INITIAL_FARM_LIMIT })}
                  </span>
                  {showAllFarms ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              )}
            </>
          )}
        </div>

        {/* Panel 2: Visitor Bookings */}
        <div className="dashboard-panel">
          <div className="panel-title">
            <div>
              <p className="section-kicker">{t('bookings.kicker', { count: bookings.length })}</p>
              <h2>{t('bookings.heading')}</h2>
            </div>
            <span style={{ fontSize: '11px', color: 'var(--muted)' }}>
              {t('bookings.subhead')}
            </span>
          </div>

          {bookings.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '20px 0' }}>
              {t('bookings.empty')}
            </p>
          ) : (
            <>
              {displayedBookings.map((booking) => {
                const dateObj = booking.check_in ? new Date(booking.check_in) : new Date()
                const dayStr = dateObj.toLocaleDateString(locale, { day: 'numeric' })
                const monthStr = dateObj
                  .toLocaleDateString(locale, { month: 'short' })
                  .toUpperCase()

                const isPending = booking.status === 'pending'
                const isConfirmed = booking.status === 'confirmed'

                return (
                  <div className="visitor-row" key={booking.id}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span className="date-badge">
                          <b>{dayStr}</b> {monthStr}
                        </span>
                        <h3 style={{ margin: 0, fontSize: '12.5px', fontWeight: 600, color: 'var(--ink)' }}>
                          {booking.tourist?.full_name || 'Guest'}
                        </h3>
                        <span style={{ color: 'var(--muted)', fontSize: '12px' }}>·</span>
                        <span style={{ fontSize: '12px', color: 'var(--forest)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {booking.farm?.name || 'Stay'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--muted)', marginTop: '3px' }}>
                        <span>{t('bookings.total', { total: formatRupees(booking.total_paise, locale) })}</span>
                        {booking.tourist?.phone && <span>· {booking.tourist.phone}</span>}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px', flexShrink: 0 }}>
                      <span
                        className={`booking-status ${isPending ? 'pending' : ''}`}
                        style={{
                          background: isConfirmed ? '#e4f0e1' : isPending ? '#fff1dd' : '#f0f0f0',
                          color: isConfirmed ? 'var(--forest)' : isPending ? '#a86f27' : 'var(--muted)',
                        }}
                      >
                        {getStatusLabel(booking.status)}
                      </span>

                      {isPending && (
                        <div style={{ display: 'flex', gap: '5px' }}>
                          <button
                            type="button"
                            onClick={() => handleBookingAction(booking.id, 'confirmed')}
                            style={{
                              padding: '5px 10px',
                              background: 'var(--forest)',
                              color: '#ffffff',
                              fontSize: '11px',
                              fontWeight: 700,
                              borderRadius: '8px',
                            }}
                          >
                            {t('bookings.confirm')}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleBookingAction(booking.id, 'declined')}
                            style={{
                              padding: '5px 10px',
                              background: '#f8d7da',
                              color: '#842029',
                              fontSize: '11px',
                              fontWeight: 700,
                              borderRadius: '8px',
                            }}
                          >
                            {t('bookings.decline')}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
              {hasMoreBookings && (
                <button
                  type="button"
                  className="dashboard-view-more-btn"
                  onClick={() => setShowAllBookings((prev) => !prev)}
                  aria-expanded={showAllBookings}
                >
                  <span>
                    {showAllBookings
                      ? t('bookings.showLess')
                      : t('bookings.viewMore', { count: bookings.length - INITIAL_BOOKING_LIMIT })}
                  </span>
                  {showAllBookings ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Panel 3: Produce Inventory */}
      <div className="inventory-panel" style={{ marginTop: '24px' }}>
        <div className="panel-title">
          <div>
            <p className="section-kicker">
              {products.length > 0 ? t('inventory.kicker', { count: products.length }) : t('inventory.kickerEmpty')}
            </p>
            <h2>{t('inventory.heading')}</h2>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {hasMoreProducts && (
              <button
                className="outline-btn"
                type="button"
                onClick={() => setShowAllProducts((prev) => !prev)}
                style={{ fontSize: '12px' }}
              >
                {showAllProducts ? t('inventory.showLess') : t('inventory.viewAll', { count: products.length })}
              </button>
            )}
            <button
              className="outline-btn"
              type="button"
              onClick={() => setIsProductModalOpen(true)}
            >
              {t('inventory.addProduct')}
            </button>
          </div>
        </div>

        {products.length === 0 ? (
          <p style={{ color: 'var(--muted)', fontSize: '13px', margin: '20px 0' }}>
            {t('inventory.empty')}
          </p>
        ) : (
          <>
            <div className="inventory-grid">
              {displayedProducts.map((item) => {
                const stockPct = Math.min(100, Math.round((item.stock / 50) * 100))
                const isLow = item.stock <= 5

                return (
                  <div key={item.id} style={{ position: 'relative' }}>
                    <span>{item.name}</span>
                    <strong>
                      {item.stock} <small>{item.unit}</small>
                    </strong>
                    <div className="progress">
                      <i style={{ width: `${stockPct}%` }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                      <em className={isLow ? 'low' : ''}>
                        {isLow ? t('inventory.lowStock') : t('inventory.inStock')} · {formatRupees(item.price_paise, locale)}
                      </em>
                      <div style={{ display: 'flex', gap: '3px' }}>
                        <button
                          type="button"
                          aria-label={t('inventory.decreaseStock')}
                          onClick={() => handleStockUpdate(item.id, item.stock, -1)}
                          style={{
                            background: 'var(--mint)',
                            color: 'var(--forest)',
                            width: '24px',
                            height: '24px',
                            fontWeight: 800,
                            fontSize: '13px',
                            borderRadius: '7px',
                            lineHeight: 1,
                          }}
                        >
                          -
                        </button>
                        <button
                          type="button"
                          aria-label={t('inventory.increaseStock')}
                          onClick={() => handleStockUpdate(item.id, item.stock, 1)}
                          style={{
                            background: 'var(--forest)',
                            color: '#ffffff',
                            width: '24px',
                            height: '24px',
                            fontWeight: 800,
                            fontSize: '13px',
                            borderRadius: '7px',
                            lineHeight: 1,
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {hasMoreProducts && (
              <div
                style={{
                  textAlign: 'center',
                  marginTop: '18px',
                  paddingTop: '16px',
                  borderTop: '1px solid var(--line)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowAllProducts((prev) => !prev)}
                  className="outline-btn"
                  style={{
                    fontSize: '12px',
                    padding: '8px 20px',
                    cursor: 'pointer',
                    background: '#ffffff',
                  }}
                >
                  {showAllProducts
                    ? t('inventory.showLess')
                    : t('inventory.viewAll', { count: products.length })}
                </button>
              </div>
            )}
          </>
        )}

        {/* Product Pickup Reservations */}
        {reservations.length > 0 && (
          <div style={{ marginTop: '28px', borderTop: '1px solid var(--line)', paddingTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
              <div>
                <p className="section-kicker" style={{ margin: '0 0 2px' }}>
                  {t('inventory.pickupBasketKicker')}
                </p>
                <h3 style={{ fontSize: '16px', fontWeight: 800, margin: 0, color: 'var(--ink)' }}>
                  {t('inventory.reservationsHeading', { count: reservations.length })}
                </h3>
              </div>
              <span style={{ fontSize: '11px', color: 'var(--muted)' }}>
                {t('inventory.payUponCollection')}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
              {reservations.map((res) => (
                <div
                  key={res.id}
                  style={{
                    border: '1px solid var(--line)',
                    borderRadius: '14px',
                    background: '#ffffff',
                    padding: '14px 16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div>
                      <strong style={{ fontSize: '13px', color: 'var(--ink)' }}>
                        {res.product?.name || 'Produce item'}
                      </strong>
                      <div style={{ fontSize: '11px', color: 'var(--muted)' }}>
                        {t('inventory.reservedBy', { qty: res.qty, name: res.tourist?.full_name || 'Guest' })}
                      </div>
                    </div>
                    <span
                      className="status-pill"
                      style={{
                        background:
                          res.status === 'collected'
                            ? '#e4f0e1'
                            : res.status === 'ready'
                            ? '#dcebd4'
                            : '#fff1dd',
                        color:
                          res.status === 'collected'
                            ? 'var(--forest)'
                            : res.status === 'ready'
                            ? 'var(--forest)'
                            : '#a86f27',
                      }}
                    >
                      {getReservationStatusLabel(res.status)}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                    {res.status === 'reserved' && (
                      <button
                        type="button"
                        onClick={() => handleReservationStatus(res.id, 'ready')}
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          color: 'var(--forest)',
                          background: 'var(--mint)',
                          padding: '5px 10px',
                          border: '1px solid #c2d6be',
                          borderRadius: '8px',
                        }}
                      >
                        {t('inventory.markReady')}
                      </button>
                    )}
                    {res.status === 'ready' && (
                      <button
                        type="button"
                        onClick={() => handleReservationStatus(res.id, 'collected')}
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          color: '#ffffff',
                          background: 'var(--forest)',
                          padding: '5px 10px',
                          borderRadius: '8px',
                        }}
                      >
                        {t('inventory.markCollected')}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
        </>
      )}

      {/* Listing Modal: Create or Edit */}
      <FarmListingModal
        isOpen={isListingModalOpen}
        onClose={() => setIsListingModalOpen(false)}
        editingFarmId={editingFarmId}
        listingStep={listingStep}
        setListingStep={setListingStep}
        onNextStep={handleNextListingStep}
        onSubmit={handleSaveListing}
        listingSubmitting={listingSubmitting}
        listingFormError={listingFormError}
        name={name}
        setName={setName}
        region={region}
        setRegion={setRegion}
        place={place}
        setPlace={setPlace}
        priceRupees={priceRupees}
        setPriceRupees={setPriceRupees}
        maxGuests={maxGuests}
        setMaxGuests={setMaxGuests}
        allowsDayVisit={allowsDayVisit}
        setAllowsDayVisit={setAllowsDayVisit}
        dayVisitPriceRupees={dayVisitPriceRupees}
        setDayVisitPriceRupees={setDayVisitPriceRupees}
        dayVisitStart={dayVisitStart}
        setDayVisitStart={setDayVisitStart}
        dayVisitEnd={dayVisitEnd}
        setDayVisitEnd={setDayVisitEnd}
        hostName={hostName || farmerName}
        farmStory={farmStory}
        setFarmStory={setFarmStory}
        farmActivities={farmActivities}
        setFarmActivities={setFarmActivities}
        farmMeals={farmMeals}
        setFarmMeals={setFarmMeals}
        farmRooms={farmRooms}
        setFarmRooms={setFarmRooms}
        availableCrops={availableCrops}
        selectedCropIds={selectedCropIds}
        setSelectedCropIds={setSelectedCropIds}
        imageUrl={imageUrl}
        setImageUrl={setImageUrl}
        galleryImages={galleryImages}
        isUploadingImages={isUploadingImages}
        onMultipleFilesUpload={handleMultipleFilesUpload}
        onRemoveGalleryImage={handleRemoveGalleryImage}
        lat={lat}
        lng={lng}
        onLocationChange={(newLat, newLng) => {
          setLat(newLat)
          setLng(newLng)
        }}
        landmarkNote={landmarkNote}
        setLandmarkNote={setLandmarkNote}
        directionsSteps={directionsSteps}
        setDirectionsSteps={setDirectionsSteps}
        landmarks={landmarks}
        setLandmarks={setLandmarks}
        nearbyServices={nearbyServices}
        setNearbyServices={setNearbyServices}
        published={published}
        setPublished={setPublished}
      />

      {/* Add Product Modal */}
      {isProductModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 35, 27, 0.62)',
            backdropFilter: 'blur(6px)',
            zIndex: 10000,
            display: 'grid',
            placeItems: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              border: '1px solid var(--line)',
              borderRadius: '20px',
              maxWidth: '460px',
              width: '100%',
              padding: '26px 24px',
              boxShadow: '0 24px 60px rgba(15, 35, 27, 0.24)',
              position: 'relative',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <p className="section-kicker" style={{ margin: '0 0 2px' }}>
                  {t('productModal.kicker')}
                </p>
                <h3 style={{ fontSize: '19px', fontWeight: 800, margin: 0, color: 'var(--ink)' }}>
                  {t('productModal.heading')}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                aria-label={t('farmModal.close')}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '999px',
                  background: '#f3f6f1',
                  color: 'var(--muted)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <X size={17} />
              </button>
            </div>

            {productError && (
              <div
                style={{
                  background: '#fdf2f2',
                  border: '1px solid #f2c8c8',
                  borderRadius: '12px',
                  color: '#992222',
                  padding: '9px 12px',
                  fontSize: '12px',
                  marginBottom: '14px',
                }}
              >
                {productError}
              </div>
            )}

            <form onSubmit={handleCreateProduct}>
              {farms.length > 1 && (
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', marginBottom: '12px' }}>
                  {t('productModal.pickupFarm')}
                  <select
                    value={productFarmId}
                    onChange={(e) => setProductFarmId(e.target.value)}
                    style={{ width: '100%', border: '1px solid var(--line)', borderRadius: '10px', padding: '9px 11px', fontSize: '13px', marginTop: '5px', background: '#fff' }}
                  >
                    {farms.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', marginBottom: '12px' }}>
                {t('productModal.nameLabel')}
                <input
                  required
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder={t('productModal.namePlaceholder')}
                  style={{ width: '100%', border: '1px solid var(--line)', borderRadius: '10px', padding: '9px 11px', fontSize: '13px', marginTop: '5px' }}
                />
              </label>

              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', marginBottom: '12px' }}>
                {t('productModal.detailLabel')}
                <input
                  type="text"
                  value={productDetail}
                  onChange={(e) => setProductDetail(e.target.value)}
                  placeholder={t('productModal.detailPlaceholder')}
                  style={{ width: '100%', border: '1px solid var(--line)', borderRadius: '10px', padding: '9px 11px', fontSize: '13px', marginTop: '5px' }}
                />
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)' }}>
                  {t('productModal.unitLabel')}
                  <input
                    required
                    type="text"
                    value={productUnit}
                    onChange={(e) => setProductUnit(e.target.value)}
                    placeholder={t('productModal.unitPlaceholder')}
                    style={{ width: '100%', border: '1px solid var(--line)', borderRadius: '10px', padding: '9px 11px', fontSize: '13px', marginTop: '5px' }}
                  />
                </label>

                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--muted)' }}>
                  {t('productModal.priceLabel')}
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center', marginTop: '5px' }}>
                    <span style={{ position: 'absolute', left: '11px', color: 'var(--forest)', fontWeight: 700, fontSize: '13px', pointerEvents: 'none' }}>₹</span>
                    <input
                      required
                      type="number"
                      min={1}
                      value={productPriceRupees}
                      onChange={(e) => setProductPriceRupees(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder={t('productModal.pricePlaceholder')}
                      style={{ width: '100%', border: '1px solid var(--line)', borderRadius: '10px', padding: '9px 11px 9px 25px', fontSize: '13px' }}
                    />
                  </div>
                </label>
              </div>

              <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', marginBottom: '18px' }}>
                {t('productModal.stockLabel')}
                <input
                  required
                  type="number"
                  min={0}
                  value={productStock}
                  onChange={(e) => setProductStock(Number(e.target.value))}
                  style={{ width: '100%', border: '1px solid var(--line)', borderRadius: '10px', padding: '9px 11px', fontSize: '13px', marginTop: '5px' }}
                />
              </label>

              <button
                type="submit"
                disabled={productSubmitting}
                className="primary-btn"
                style={{ width: '100%', padding: '11px', fontSize: '13px', borderRadius: '10px' }}
              >
                {productSubmitting ? t('productModal.saving') : t('productModal.submit')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Listing Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 35, 27, 0.62)',
            backdropFilter: 'blur(6px)',
            zIndex: 10001,
            display: 'grid',
            placeItems: 'center',
            padding: '20px',
          }}
          onClick={() => {
            if (!deletingFarm) {
              setDeleteTarget(null)
              setDeleteError(null)
            }
          }}
        >
          <div
            style={{
              background: '#ffffff',
              border: '1px solid var(--line)',
              borderRadius: '20px',
              maxWidth: '420px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 24px 60px rgba(15, 35, 27, 0.24)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: 'var(--ink)' }}>
                {t('listings.deleteAction')}
              </h3>
              <button
                type="button"
                disabled={deletingFarm}
                onClick={() => {
                  setDeleteTarget(null)
                  setDeleteError(null)
                }}
                aria-label={t('farmModal.close')}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '999px',
                  background: '#f3f6f1',
                  color: 'var(--muted)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <X size={16} />
              </button>
            </div>

            <p style={{ fontSize: '13.5px', color: 'var(--muted)', lineHeight: 1.6, margin: '0 0 16px' }}>
              {t('listings.confirmDelete', { name: deleteTarget.name })}
            </p>

            {deleteError && (
              <div
                style={{
                  background: '#fdf2f2',
                  border: '1px solid #f2c8c8',
                  borderRadius: '12px',
                  color: '#992222',
                  padding: '9px 12px',
                  fontSize: '12px',
                  marginBottom: '16px',
                }}
              >
                {deleteError}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                disabled={deletingFarm}
                onClick={() => {
                  setDeleteTarget(null)
                  setDeleteError(null)
                }}
                className="outline-btn"
                style={{ padding: '9px 16px', fontSize: '12.5px', borderRadius: '10px' }}
              >
                {t('listings.cancelDelete')}
              </button>
              <button
                type="button"
                disabled={deletingFarm}
                onClick={confirmDeleteFarm}
                style={{
                  padding: '9px 18px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  borderRadius: '10px',
                  background: '#c0392b',
                  color: '#ffffff',
                  cursor: deletingFarm ? 'not-allowed' : 'pointer',
                  opacity: deletingFarm ? 0.7 : 1,
                }}
              >
                {deletingFarm ? t('listings.deleting') : t('listings.deleteAction')}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
