'use client'

import React from 'react'
import dynamic from 'next/dynamic'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ImagePlus,
  MapPin,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react'
import { useTranslations } from 'next-intl'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'

const LocationPicker = dynamic(
  () => import('@/components/LocationPicker').then((m) => m.LocationPicker),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          height: '220px',
          background: '#eef2ec',
          border: '1px solid var(--line)',
          borderRadius: '14px',
          display: 'grid',
          placeItems: 'center',
          color: 'var(--muted)',
          fontSize: '12px',
        }}
      >
        Loading map...
      </div>
    ),
  },
)

const INDIAN_REGIONS = [
  'Maharashtra',
  'Himachal Pradesh',
  'Kashmir',
  'Kerala',
  'Punjab',
  'Karnataka',
  'Rajasthan',
  'Gujarat',
  'Uttarakhand',
  'Tamil Nadu',
  'West Bengal',
  'Assam',
] as const

const LANDMARK_TYPES = [
  'town',
  'highway_junction',
  'bridge',
  'toll_plaza',
  'fuel_station',
  'temple',
  'river',
  'landmark',
  'gate',
] as const

export type ListingWizardStep = 1 | 2 | 3 | 4 | 5

export interface LandmarkItem {
  name: string
  type: string
  note: string
  distance_km_to_farm: number | ''
}

export interface NearbyServicesState {
  fuel?: { name?: string; distance_km?: number | ''; phone?: string }
  atm?: { name?: string; distance_km?: number | '' }
  pharmacy?: { name?: string; distance_km?: number | ''; phone?: string }
  grocery?: { name?: string; distance_km?: number | '' }
  hospital?: { name?: string; distance_km?: number | ''; phone?: string }
  police?: { name?: string; distance_km?: number | ''; phone?: string }
}

interface FarmListingModalProps {
  isOpen: boolean
  onClose: () => void
  editingFarmId: string | null
  listingStep: ListingWizardStep
  setListingStep: (step: ListingWizardStep) => void
  onNextStep: () => void
  onSubmit: (e: React.FormEvent) => void
  listingSubmitting: boolean
  listingFormError: string | null
  // Step 1
  name: string
  setName: (v: string) => void
  region: string
  setRegion: (v: string) => void
  // Step 2
  place: string
  setPlace: (v: string) => void
  priceRupees: number | ''
  setPriceRupees: (v: number | '') => void
  maxGuests: number
  setMaxGuests: (v: number) => void
  allowsDayVisit: boolean
  setAllowsDayVisit: (v: boolean) => void
  dayVisitPriceRupees: number | ''
  setDayVisitPriceRupees: (v: number | '') => void
  dayVisitStart: string
  setDayVisitStart: (v: string) => void
  dayVisitEnd: string
  setDayVisitEnd: (v: string) => void
  hostName: string
  // Step 3 (Guided Story)
  farmStory: string
  setFarmStory: (v: string) => void
  farmActivities: string
  setFarmActivities: (v: string) => void
  farmMeals: string
  setFarmMeals: (v: string) => void
  farmRooms: string
  setFarmRooms: (v: string) => void
  availableCrops: any[]
  selectedCropIds: string[]
  setSelectedCropIds: (v: string[]) => void
  // Step 4 (Device Photos)
  imageUrl: string
  setImageUrl: (v: string) => void
  galleryImages: string[]
  isUploadingImages: boolean
  onMultipleFilesUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
  onRemoveGalleryImage: (index: number) => void
  // Step 5 (Location & Required Landmark)
  lat: number
  lng: number
  onLocationChange: (lat: number, lng: number) => void
  landmarkNote: string
  setLandmarkNote: (v: string) => void
  directionsSteps: string[]
  setDirectionsSteps: (v: string[]) => void
  landmarks: LandmarkItem[]
  setLandmarks: (v: LandmarkItem[]) => void
  nearbyServices: NearbyServicesState
  setNearbyServices: (v: NearbyServicesState) => void
  published: boolean
  setPublished: (v: boolean) => void
}

const inputStyle: React.CSSProperties = {
  border: '1.5px solid var(--line)',
  borderRadius: '12px',
  padding: '12px 14px',
  fontSize: '14px',
  background: '#ffffff',
  color: 'var(--ink)',
  width: '100%',
}

const smallInputStyle: React.CSSProperties = {
  border: '1px solid var(--line)',
  borderRadius: '10px',
  padding: '8px 10px',
  fontSize: '12.5px',
  background: '#ffffff',
  color: 'var(--ink)',
  width: '100%',
}

const labelStyle: React.CSSProperties = {
  fontSize: '12.5px',
  fontWeight: 700,
  color: 'var(--ink)',
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
}

export function FarmListingModal(props: FarmListingModalProps) {
  const t = useTranslations('dashboard')

  if (!props.isOpen) return null

  const {
    onClose,
    editingFarmId,
    listingStep,
    setListingStep,
    onNextStep,
    onSubmit,
    listingSubmitting,
    listingFormError,
    name,
    setName,
    region,
    setRegion,
    place,
    setPlace,
    priceRupees,
    setPriceRupees,
    maxGuests,
    setMaxGuests,
    allowsDayVisit,
    setAllowsDayVisit,
    dayVisitPriceRupees,
    setDayVisitPriceRupees,
    dayVisitStart,
    setDayVisitStart,
    dayVisitEnd,
    setDayVisitEnd,
    hostName,
    farmStory,
    setFarmStory,
    farmActivities,
    setFarmActivities,
    farmMeals,
    setFarmMeals,
    farmRooms,
    setFarmRooms,
    availableCrops,
    selectedCropIds,
    setSelectedCropIds,
    imageUrl,
    setImageUrl,
    galleryImages,
    isUploadingImages,
    onMultipleFilesUpload,
    onRemoveGalleryImage,
    lat,
    lng,
    onLocationChange,
    landmarkNote,
    setLandmarkNote,
    directionsSteps,
    setDirectionsSteps,
    landmarks,
    setLandmarks,
    nearbyServices,
    setNearbyServices,
    published,
    setPublished,
  } = props

  const TOTAL_STEPS = 5
  const progressPct = Math.round((listingStep / TOTAL_STEPS) * 100)

  const stepHeadings: Record<ListingWizardStep, { title: string; subtitle: string }> = {
    1: {
      title: editingFarmId ? t('farmModal.updateTitle', { name }) : t('farmModal.namaskarGreeting'),
      subtitle: editingFarmId ? t('farmModal.step1EditSub') : t('farmModal.namaskarSubtitle'),
    },
    2: {
      title: t('farmModal.step2Title'),
      subtitle: t('farmModal.step2Subtitle'),
    },
    3: {
      title: t('farmModal.step3Title'),
      subtitle: t('farmModal.step3Subtitle'),
    },
    4: {
      title: t('farmModal.step4Title'),
      subtitle: t('farmModal.step4Subtitle'),
    },
    5: {
      title: t('farmModal.step5Title'),
      subtitle: t('farmModal.step5Subtitle'),
    },
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 35, 27, 0.64)',
        backdropFilter: 'blur(6px)',
        zIndex: 10000,
        display: 'grid',
        placeItems: 'center',
        padding: '16px',
        overflowY: 'auto',
      }}
    >
      <div
        style={{
          background: '#ffffff',
          border: '1px solid var(--line)',
          borderRadius: '22px',
          maxWidth: '640px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '24px 26px 22px',
          boxShadow: '0 24px 64px rgba(15, 35, 27, 0.26)',
          position: 'relative',
        }}
      >
        {/* Top Utility Bar: Progress label + Persistent Language Switcher + Close */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '14px',
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              fontSize: '11.5px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.8px',
              color: 'var(--forest)',
              background: '#eaf3e8',
              padding: '5px 11px',
              borderRadius: '999px',
            }}
          >
            {t('farmModal.stepProgress', { current: listingStep, total: TOTAL_STEPS })}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <LanguageSwitcher variant="pills" />
            <button
              type="button"
              onClick={onClose}
              aria-label={t('farmModal.close')}
              style={{
                width: '34px',
                height: '34px',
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
        </div>

        {/* Sleek Continuous Progress Bar */}
        <div
          style={{
            height: '6px',
            width: '100%',
            background: '#edf2eb',
            borderRadius: '999px',
            overflow: 'hidden',
            marginBottom: '22px',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progressPct}%`,
              background: 'var(--forest)',
              borderRadius: '999px',
              transition: 'width 0.25s ease',
            }}
          />
        </div>

        {/* Conversational Step Heading */}
        <div style={{ marginBottom: '20px' }}>
          <h2
            style={{
              fontSize: listingStep === 1 ? '28px' : '22px',
              fontWeight: 800,
              margin: '0 0 6px',
              color: 'var(--ink)',
              letterSpacing: '-0.5px',
              lineHeight: 1.2,
            }}
          >
            {stepHeadings[listingStep].title}
          </h2>
          <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--muted)', lineHeight: 1.5 }}>
            {stepHeadings[listingStep].subtitle}
          </p>
        </div>

        {listingFormError && (
          <div
            style={{
              background: '#fdf2f2',
              border: '1px solid #f2c8c8',
              borderRadius: '12px',
              color: '#992222',
              padding: '10px 14px',
              fontSize: '13px',
              marginBottom: '16px',
            }}
          >
            {listingFormError}
          </div>
        )}

        <form onSubmit={onSubmit}>
          {/* STEP 1: Namaskar! ONLY Farm Stay Name & Region */}
          {listingStep === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', padding: '4px 0 8px' }}>
              <label style={labelStyle}>
                {t('farmModal.nameLabel')}
                <input
                  required
                  autoFocus
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      onNextStep()
                    }
                  }}
                  placeholder={t('farmModal.namePlaceholder')}
                  style={{ ...inputStyle, fontSize: '15px', padding: '14px 16px' }}
                />
              </label>

              <label style={labelStyle}>
                {t('farmModal.regionLabel')}
                <select
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  style={{ ...inputStyle, fontSize: '15px', padding: '14px 16px' }}
                >
                  {INDIAN_REGIONS.map((reg) => (
                    <option key={reg} value={reg}>
                      {t(`farmModal.regions.${reg}`)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          {/* STEP 2: Village, Pricing & Guests (No Editable Host/Phone) */}
          {listingStep === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <label style={labelStyle}>
                {t('farmModal.placeLabel')}
                <input
                  required
                  autoFocus
                  type="text"
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                  placeholder={t('farmModal.placePlaceholder')}
                  style={inputStyle}
                />
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <label style={labelStyle}>
                  {t('farmModal.priceLabel')}
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <span
                      style={{
                        position: 'absolute',
                        left: '14px',
                        color: 'var(--forest)',
                        fontWeight: 800,
                        fontSize: '15px',
                        pointerEvents: 'none',
                      }}
                    >
                      ₹
                    </span>
                    <input
                      required
                      type="number"
                      min={1}
                      value={priceRupees}
                      onChange={(e) =>
                        setPriceRupees(e.target.value === '' ? '' : Number(e.target.value))
                      }
                      placeholder={t('farmModal.pricePlaceholder')}
                      style={{ ...inputStyle, paddingLeft: '30px' }}
                    />
                  </div>
                </label>

                <label style={labelStyle}>
                  {t('farmModal.maxGuestsLabel')}
                  <input
                    required
                    type="number"
                    min={1}
                    max={50}
                    value={maxGuests}
                    onChange={(e) => setMaxGuests(Number(e.target.value))}
                    style={inputStyle}
                  />
                </label>
              </div>

              {/* Day Visits Toggle Card */}
              <div
                style={{
                  border: '1px solid var(--line)',
                  borderRadius: '14px',
                  background: '#f8fbf6',
                  padding: '14px 16px',
                }}
              >
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    color: 'var(--ink)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={allowsDayVisit}
                    onChange={(e) => setAllowsDayVisit(e.target.checked)}
                    style={{ accentColor: 'var(--forest)', width: '17px', height: '17px' }}
                  />
                  {t('farmModal.allowDayVisits')}
                </label>

                {allowsDayVisit && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginTop: '12px' }}>
                    <label style={{ ...labelStyle, fontSize: '11.5px' }}>
                      {t('farmModal.dayPriceLabel')}
                      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                        <span
                          style={{
                            position: 'absolute',
                            left: '10px',
                            color: 'var(--forest)',
                            fontWeight: 700,
                            fontSize: '12px',
                            pointerEvents: 'none',
                          }}
                        >
                          ₹
                        </span>
                        <input
                          type="number"
                          min={1}
                          value={dayVisitPriceRupees}
                          onChange={(e) =>
                            setDayVisitPriceRupees(e.target.value === '' ? '' : Number(e.target.value))
                          }
                          placeholder={t('farmModal.dayPricePlaceholder')}
                          style={{ ...smallInputStyle, paddingLeft: '24px' }}
                        />
                      </div>
                    </label>
                    <label style={{ ...labelStyle, fontSize: '11.5px' }}>
                      {t('farmModal.startHourLabel')}
                      <input
                        type="time"
                        value={dayVisitStart}
                        onChange={(e) => setDayVisitStart(e.target.value)}
                        style={smallInputStyle}
                      />
                    </label>
                    <label style={{ ...labelStyle, fontSize: '11.5px' }}>
                      {t('farmModal.endHourLabel')}
                      <input
                        type="time"
                        value={dayVisitEnd}
                        onChange={(e) => setDayVisitEnd(e.target.value)}
                        style={smallInputStyle}
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* Subtle read-only Host verification indicator */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '12px',
                  color: 'var(--muted)',
                  background: '#f5f8f3',
                  borderRadius: '10px',
                  padding: '9px 12px',
                }}
              >
                <ShieldCheck size={15} style={{ color: 'var(--forest)', flexShrink: 0 }} />
                <span>{t('farmModal.hostingAsNote', { host: hostName })}</span>
              </div>
            </div>
          )}

          {/* STEP 3: Guided Farm Story (4 Required Focused Boxes) */}
          {listingStep === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <label style={labelStyle}>
                {t('farmModal.storyAboutLabel')}
                <textarea
                  required
                  rows={2}
                  value={farmStory}
                  onChange={(e) => setFarmStory(e.target.value)}
                  placeholder={t('farmModal.storyAboutPlaceholder')}
                  style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.45 }}
                />
              </label>

              <label style={labelStyle}>
                {t('farmModal.storyActivitiesLabel')}
                <textarea
                  required
                  rows={2}
                  value={farmActivities}
                  onChange={(e) => setFarmActivities(e.target.value)}
                  placeholder={t('farmModal.storyActivitiesPlaceholder')}
                  style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.45 }}
                />
              </label>

              <label style={labelStyle}>
                {t('farmModal.storyMealsLabel')}
                <textarea
                  required
                  rows={2}
                  value={farmMeals}
                  onChange={(e) => setFarmMeals(e.target.value)}
                  placeholder={t('farmModal.storyMealsPlaceholder')}
                  style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.45 }}
                />
              </label>

              <label style={labelStyle}>
                {t('farmModal.storyRoomsLabel')}
                <textarea
                  required
                  rows={2}
                  value={farmRooms}
                  onChange={(e) => setFarmRooms(e.target.value)}
                  placeholder={t('farmModal.storyRoomsPlaceholder')}
                  style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.45 }}
                />
              </label>

              {availableCrops.length > 0 && (
                <div
                  style={{
                    border: '1px solid var(--line)',
                    borderRadius: '14px',
                    background: '#fafcfa',
                    padding: '12px 14px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)' }}>
                      {t('farmModal.seasonalCropsHeading')}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--muted)' }}>{t('farmModal.optionalBadge')}</span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', maxHeight: '105px', overflowY: 'auto' }}>
                    {availableCrops.map((crop) => {
                      const isSelected = selectedCropIds.includes(crop.id)
                      return (
                        <button
                          key={crop.id}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setSelectedCropIds(selectedCropIds.filter((id) => id !== crop.id))
                            } else {
                              setSelectedCropIds([...selectedCropIds, crop.id])
                            }
                          }}
                          style={{
                            padding: '5px 11px',
                            fontSize: '11.5px',
                            fontWeight: isSelected ? 700 : 500,
                            background: isSelected ? 'var(--forest)' : '#ffffff',
                            color: isSelected ? '#ffffff' : 'var(--ink)',
                            border: '1px solid',
                            borderColor: isSelected ? 'var(--forest)' : 'var(--line)',
                            borderRadius: '999px',
                            cursor: 'pointer',
                          }}
                        >
                          {crop.name}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: Device-Only Photo Upload (No URL Inputs) */}
          {listingStep === 4 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <input
                type="file"
                id="farm-device-image-upload"
                multiple
                accept="image/*"
                style={{ display: 'none' }}
                onChange={onMultipleFilesUpload}
              />

              <label
                htmlFor="farm-device-image-upload"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  border: '2px dashed var(--leaf)',
                  borderRadius: '18px',
                  background: '#f6faf4',
                  padding: '30px 20px',
                  cursor: 'pointer',
                  textAlign: 'center',
                  transition: 'background 0.15s ease',
                }}
              >
                <div
                  style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '999px',
                    background: '#e4f0e1',
                    color: 'var(--forest)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {isUploadingImages ? <Upload size={22} /> : <ImagePlus size={22} />}
                </div>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--ink)' }}>
                    {isUploadingImages ? t('farmModal.readingFiles') : t('farmModal.uploadPhotosDeviceTitle')}
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--muted)', marginTop: '4px' }}>
                    {t('farmModal.uploadPhotosDeviceHint')}
                  </div>
                </div>
              </label>

              {galleryImages.length > 0 && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--ink)' }}>
                      {t('farmModal.photosHeading', { count: galleryImages.length })}
                    </span>
                    <span style={{ fontSize: '11.5px', color: 'var(--muted)' }}>
                      {t('farmModal.firstPhotoNote')}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
                      gap: '10px',
                    }}
                  >
                    {galleryImages.map((imgSrc, idx) => {
                      const isCover = imgSrc === imageUrl
                      return (
                        <div
                          key={idx}
                          style={{
                            position: 'relative',
                            aspectRatio: '1 / 1',
                            borderRadius: '14px',
                            overflow: 'hidden',
                            border: isCover ? '2.5px solid var(--forest)' : '1px solid var(--line)',
                            background: '#f4f6f2',
                          }}
                        >
                          <img
                            src={imgSrc}
                            alt={`Farm photo ${idx + 1}`}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                          />
                          {isCover ? (
                            <span
                              style={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                background: 'var(--forest)',
                                color: '#fff',
                                fontSize: '10px',
                                fontWeight: 700,
                                textAlign: 'center',
                                padding: '3px 0',
                                textTransform: 'uppercase',
                              }}
                            >
                              {t('farmModal.coverBadge')}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setImageUrl(imgSrc)}
                              style={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                background: 'rgba(15, 35, 27, 0.72)',
                                color: '#fff',
                                fontSize: '10px',
                                fontWeight: 600,
                                border: 'none',
                                cursor: 'pointer',
                                padding: '3px 0',
                                textAlign: 'center',
                              }}
                            >
                              {t('farmModal.setCover')}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onRemoveGalleryImage(idx)}
                            title={t('farmModal.removePhoto')}
                            style={{
                              position: 'absolute',
                              top: 6,
                              right: 6,
                              width: '22px',
                              height: '22px',
                              borderRadius: '999px',
                              background: 'rgba(192, 57, 43, 0.92)',
                              color: '#fff',
                              border: 'none',
                              cursor: 'pointer',
                              display: 'grid',
                              placeItems: 'center',
                              padding: 0,
                            }}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 5: Map Pin & Mandatory Landmark Note */}
          {listingStep === 5 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px' }}>
                  <MapPin size={14} style={{ color: 'var(--forest)' }} />
                  {t('farmModal.geolocationHeading')}
                </label>
                <div style={{ borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--line)' }}>
                  <LocationPicker lat={lat} lng={lng} onChange={onLocationChange} />
                </div>
              </div>

              <label style={labelStyle}>
                <span>
                  {t('farmModal.landmarkRequiredLabel')}{' '}
                  <span style={{ color: '#c0392b' }}>*</span>
                </span>
                <input
                  required
                  type="text"
                  value={landmarkNote}
                  onChange={(e) => setLandmarkNote(e.target.value)}
                  placeholder={t('farmModal.landmarkPlaceholder')}
                  style={inputStyle}
                />
                <span style={{ fontSize: '11.5px', fontWeight: 500, color: 'var(--muted)' }}>
                  {t('farmModal.landmarkHelper')}
                </span>
              </label>

              {/* Single Clean Collapsible Accordion for Optional Travel Extras */}
              <details
                style={{
                  border: '1px solid var(--line)',
                  borderRadius: '14px',
                  background: '#fafcfa',
                  padding: '12px 14px',
                }}
              >
                <summary
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 700,
                    color: 'var(--ink)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    listStyle: 'none',
                  }}
                >
                  <span>{t('farmModal.optionalExtrasTitle')}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: 'var(--muted)', fontWeight: 500 }}>
                    {t('farmModal.optionalBadge')} <ChevronDown size={14} />
                  </span>
                </summary>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '14px' }}>
                  {/* Road directions */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)' }}>
                        {t('farmModal.directionsHeading')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setDirectionsSteps([...directionsSteps, ''])}
                        style={{
                          fontSize: '11px',
                          color: 'var(--forest)',
                          fontWeight: 700,
                          background: 'var(--mint)',
                          padding: '4px 10px',
                          borderRadius: '8px',
                        }}
                      >
                        {t('farmModal.addStep')}
                      </button>
                    </div>
                    {directionsSteps.map((step, idx) => (
                      <div key={idx} style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
                        <input
                          type="text"
                          value={step}
                          onChange={(e) => {
                            const copy = [...directionsSteps]
                            copy[idx] = e.target.value
                            setDirectionsSteps(copy)
                          }}
                          placeholder={t('farmModal.stepPlaceholder', { step: idx + 1 })}
                          style={{ ...smallInputStyle, flex: 1 }}
                        />
                        {directionsSteps.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setDirectionsSteps(directionsSteps.filter((_, i) => i !== idx))}
                            style={{
                              padding: '0 9px',
                              color: '#c0392b',
                              background: '#fff',
                              border: '1px solid var(--line)',
                              borderRadius: '9px',
                            }}
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Route landmarks */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)' }}>
                        {t('farmModal.landmarksHeading')}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setLandmarks([
                            ...landmarks,
                            { name: '', type: 'town', note: '', distance_km_to_farm: '' },
                          ])
                        }
                        style={{
                          fontSize: '11px',
                          color: 'var(--forest)',
                          fontWeight: 700,
                          background: 'var(--mint)',
                          padding: '4px 10px',
                          borderRadius: '8px',
                        }}
                      >
                        {t('farmModal.addLandmark')}
                      </button>
                    </div>
                    {landmarks.map((lm, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1.2fr 1fr 1.2fr 0.8fr auto',
                          gap: '6px',
                          marginBottom: '6px',
                          alignItems: 'center',
                        }}
                      >
                        <input
                          type="text"
                          value={lm.name}
                          onChange={(e) => {
                            const copy = [...landmarks]
                            copy[idx] = { ...copy[idx], name: e.target.value }
                            setLandmarks(copy)
                          }}
                          placeholder={t('farmModal.landmarkNamePlaceholder')}
                          style={smallInputStyle}
                        />
                        <select
                          value={lm.type}
                          onChange={(e) => {
                            const copy = [...landmarks]
                            copy[idx] = { ...copy[idx], type: e.target.value }
                            setLandmarks(copy)
                          }}
                          style={smallInputStyle}
                        >
                          {LANDMARK_TYPES.map((lt) => (
                            <option key={lt} value={lt}>
                              {t(`farmModal.landmarkTypes.${lt}`)}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={lm.note}
                          onChange={(e) => {
                            const copy = [...landmarks]
                            copy[idx] = { ...copy[idx], note: e.target.value }
                            setLandmarks(copy)
                          }}
                          placeholder={t('farmModal.landmarkNotePlaceholder')}
                          style={smallInputStyle}
                        />
                        <input
                          type="number"
                          step="0.1"
                          value={lm.distance_km_to_farm}
                          onChange={(e) => {
                            const copy = [...landmarks]
                            copy[idx] = {
                              ...copy[idx],
                              distance_km_to_farm: e.target.value === '' ? '' : parseFloat(e.target.value),
                            }
                            setLandmarks(copy)
                          }}
                          placeholder={t('farmModal.kmToFarmPlaceholder')}
                          style={smallInputStyle}
                        />
                        <button
                          type="button"
                          onClick={() => setLandmarks(landmarks.filter((_, i) => i !== idx))}
                          style={{
                            padding: '7px 8px',
                            color: '#c0392b',
                            background: '#fff',
                            border: '1px solid var(--line)',
                            borderRadius: '9px',
                          }}
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Nearby Essential Services */}
                  <div>
                    <span style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px' }}>
                      {t('farmModal.nearbyServicesHeading')}
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '8px' }}>
                      <input
                        type="text"
                        placeholder={t('farmModal.hospitalName')}
                        value={nearbyServices.hospital?.name || ''}
                        onChange={(e) =>
                          setNearbyServices({
                            ...nearbyServices,
                            hospital: { ...nearbyServices.hospital, name: e.target.value },
                          })
                        }
                        style={smallInputStyle}
                      />
                      <input
                        type="text"
                        placeholder={t('farmModal.stationName')}
                        value={nearbyServices.fuel?.name || ''}
                        onChange={(e) =>
                          setNearbyServices({
                            ...nearbyServices,
                            fuel: { ...nearbyServices.fuel, name: e.target.value },
                          })
                        }
                        style={smallInputStyle}
                      />
                      <input
                        type="text"
                        placeholder={t('farmModal.atmName')}
                        value={nearbyServices.atm?.name || ''}
                        onChange={(e) =>
                          setNearbyServices({
                            ...nearbyServices,
                            atm: { ...nearbyServices.atm, name: e.target.value },
                          })
                        }
                        style={smallInputStyle}
                      />
                      <input
                        type="text"
                        placeholder={t('farmModal.pharmacyName')}
                        value={nearbyServices.pharmacy?.name || ''}
                        onChange={(e) =>
                          setNearbyServices({
                            ...nearbyServices,
                            pharmacy: { ...nearbyServices.pharmacy, name: e.target.value },
                          })
                        }
                        style={smallInputStyle}
                      />
                    </div>
                  </div>
                </div>
              </details>

              {/* Published toggle */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: 'var(--ink)',
                  padding: '11px 14px',
                  borderRadius: '12px',
                  background: '#f4f9f2',
                  border: '1px solid var(--line)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                  style={{ accentColor: 'var(--forest)', width: '16px', height: '16px' }}
                />
                {t('farmModal.publishedImmediate')}
              </label>
            </div>
          )}

          {/* Footer Navigation */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
              marginTop: '24px',
              paddingTop: '16px',
              borderTop: '1px solid var(--line)',
            }}
          >
            {listingStep > 1 ? (
              <button
                type="button"
                onClick={() => setListingStep((listingStep - 1) as ListingWizardStep)}
                className="outline-btn"
                style={{ marginLeft: 0, borderRadius: '12px', padding: '11px 18px' }}
              >
                <ArrowLeft size={15} /> {t('farmModal.previousStep')}
              </button>
            ) : (
              <div />
            )}

            {listingStep < TOTAL_STEPS ? (
              <button
                type="button"
                onClick={onNextStep}
                className="primary-btn"
                style={{ borderRadius: '12px', padding: '12px 24px', fontSize: '14px' }}
              >
                {t('farmModal.nextStep')} <ArrowRight size={15} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={listingSubmitting}
                className="primary-btn"
                style={{ borderRadius: '12px', padding: '12px 24px', fontSize: '14px' }}
              >
                <Check size={15} />{' '}
                {listingSubmitting
                  ? t('farmModal.savingListing')
                  : editingFarmId
                  ? t('farmModal.updateListing')
                  : t('farmModal.createListing')}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
