'use client'

import React from 'react'
import dynamic from 'next/dynamic'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Upload, X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'

const LocationPicker = dynamic(
  () => import('@/components/LocationPicker').then((m) => m.LocationPicker),
  {
    ssr: false,
    loading: () => (
      <div
        style={{
          height: '240px',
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
  listingStep: 1 | 2 | 3
  setListingStep: (step: 1 | 2 | 3) => void
  onNextStep: () => void
  onSubmit: (e: React.FormEvent) => void
  listingSubmitting: boolean
  listingFormError: string | null
  name: string
  setName: (v: string) => void
  place: string
  setPlace: (v: string) => void
  region: string
  setRegion: (v: string) => void
  description: string
  setDescription: (v: string) => void
  priceRupees: number | ''
  setPriceRupees: (v: number | '') => void
  allowsDayVisit: boolean
  setAllowsDayVisit: (v: boolean) => void
  dayVisitPriceRupees: number | ''
  setDayVisitPriceRupees: (v: number | '') => void
  dayVisitStart: string
  setDayVisitStart: (v: string) => void
  dayVisitEnd: string
  setDayVisitEnd: (v: string) => void
  maxGuests: number
  setMaxGuests: (v: number) => void
  tagsInput: string
  setTagsInput: (v: string) => void
  hostName: string
  setHostName: (v: string) => void
  hostPhone: string
  setHostPhone: (v: string) => void
  landmarkNote: string
  setLandmarkNote: (v: string) => void
  directionsSteps: string[]
  setDirectionsSteps: (v: string[]) => void
  landmarks: LandmarkItem[]
  setLandmarks: (v: LandmarkItem[]) => void
  nearbyServices: NearbyServicesState
  setNearbyServices: (v: NearbyServicesState) => void
  availableCrops: any[]
  selectedCropIds: string[]
  setSelectedCropIds: (v: string[]) => void
  imageUrl: string
  setImageUrl: (v: string) => void
  galleryImages: string[]
  setGalleryImages: React.Dispatch<React.SetStateAction<string[]>>
  additionalImageUrl: string
  setAdditionalImageUrl: (v: string) => void
  isUploadingImages: boolean
  onMultipleFilesUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
  onAddImageUrl: () => void
  onRemoveGalleryImage: (index: number) => void
  lat: number
  lng: number
  onLocationChange: (lat: number, lng: number) => void
  published: boolean
  setPublished: (v: boolean) => void
}

const inputStyle: React.CSSProperties = {
  border: '1px solid var(--line)',
  borderRadius: '10px',
  padding: '10px 12px',
  fontSize: '13px',
  background: '#ffffff',
  color: 'var(--ink)',
  width: '100%',
}

const smallInputStyle: React.CSSProperties = {
  border: '1px solid var(--line)',
  borderRadius: '9px',
  padding: '7px 10px',
  fontSize: '12px',
  background: '#ffffff',
  color: 'var(--ink)',
  width: '100%',
}

const labelStyle: React.CSSProperties = {
  fontSize: '12px',
  fontWeight: 600,
  color: 'var(--muted)',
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
    place,
    setPlace,
    region,
    setRegion,
    description,
    setDescription,
    priceRupees,
    setPriceRupees,
    allowsDayVisit,
    setAllowsDayVisit,
    dayVisitPriceRupees,
    setDayVisitPriceRupees,
    dayVisitStart,
    setDayVisitStart,
    dayVisitEnd,
    setDayVisitEnd,
    maxGuests,
    setMaxGuests,
    tagsInput,
    setTagsInput,
    hostName,
    setHostName,
    hostPhone,
    setHostPhone,
    landmarkNote,
    setLandmarkNote,
    directionsSteps,
    setDirectionsSteps,
    landmarks,
    setLandmarks,
    nearbyServices,
    setNearbyServices,
    availableCrops,
    selectedCropIds,
    setSelectedCropIds,
    imageUrl,
    setImageUrl,
    galleryImages,
    setGalleryImages,
    additionalImageUrl,
    setAdditionalImageUrl,
    isUploadingImages,
    onMultipleFilesUpload,
    onAddImageUrl,
    onRemoveGalleryImage,
    lat,
    lng,
    onLocationChange,
    published,
    setPublished,
  } = props

  const steps: Array<{ id: 1 | 2 | 3; label: string }> = [
    { id: 1, label: t('farmModal.stepBasics') },
    { id: 2, label: t('farmModal.stepStayPhotos') },
    { id: 3, label: t('farmModal.stepLocationExtras') },
  ]

  return (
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
        padding: '16px',
        overflowY: 'auto',
      }}
    >
      <div
        style={{
          background: '#ffffff',
          border: '1px solid var(--line)',
          borderRadius: '20px',
          maxWidth: '700px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '26px 26px 24px',
          boxShadow: '0 24px 60px rgba(15, 35, 27, 0.24)',
          position: 'relative',
        }}
      >
        {/* Modal Header with built-in Regional Language Switcher */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '12px',
            marginBottom: '18px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: '1 1 240px' }}>
            <p className="section-kicker" style={{ margin: '0 0 4px' }}>
              {editingFarmId ? t('farmModal.editKicker') : t('farmModal.createKicker')} ·{' '}
              {t('farmModal.stepProgress', { current: listingStep, total: 3 })}
            </p>
            <h2 style={{ fontSize: '22px', fontWeight: 800, margin: 0, color: 'var(--ink)', letterSpacing: '-0.4px' }}>
              {editingFarmId ? t('farmModal.updateTitle', { name }) : t('farmModal.createTitle')}
            </h2>
          </div>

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
                transition: 'background 0.15s ease',
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Clean 3-Step Pill Stepper */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '8px',
            background: '#f5f8f3',
            border: '1px solid var(--line)',
            borderRadius: '14px',
            padding: '5px',
            marginBottom: '18px',
          }}
        >
          {steps.map((s) => {
            const isActive = listingStep === s.id
            const isCompleted = listingStep > s.id
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setListingStep(s.id)}
                style={{
                  padding: '9px 10px',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontWeight: isActive ? 700 : 600,
                  background: isActive ? 'var(--forest)' : isCompleted ? '#e4f0e1' : 'transparent',
                  color: isActive ? '#ffffff' : isCompleted ? 'var(--forest)' : 'var(--muted)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  transition: 'all 0.15s ease',
                  cursor: 'pointer',
                }}
              >
                {isCompleted && <Check size={13} />}
                <span>{s.label}</span>
              </button>
            )
          })}
        </div>

        {listingFormError && (
          <div
            style={{
              background: '#fdf2f2',
              border: '1px solid #f2c8c8',
              borderRadius: '12px',
              color: '#992222',
              padding: '10px 14px',
              fontSize: '12.5px',
              marginBottom: '16px',
            }}
          >
            {listingFormError}
          </div>
        )}

        <form onSubmit={onSubmit}>
          {/* STEP 1: Basics & Pricing */}
          {listingStep === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <label style={labelStyle}>
                  {t('farmModal.nameLabel')}
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('farmModal.namePlaceholder')}
                    style={inputStyle}
                  />
                </label>

                <label style={labelStyle}>
                  {t('farmModal.regionLabel')}
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    style={inputStyle}
                  >
                    {INDIAN_REGIONS.map((reg) => (
                      <option key={reg} value={reg}>
                        {t(`farmModal.regions.${reg}`)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr 0.7fr', gap: '12px' }}>
                <label style={labelStyle}>
                  {t('farmModal.placeLabel')}
                  <input
                    required
                    type="text"
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                    placeholder={t('farmModal.placePlaceholder')}
                    style={inputStyle}
                  />
                </label>

                <label style={labelStyle}>
                  {t('farmModal.priceLabel')}
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <span
                      style={{
                        position: 'absolute',
                        left: '12px',
                        color: 'var(--forest)',
                        fontWeight: 700,
                        fontSize: '13px',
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
                      style={{ ...inputStyle, paddingLeft: '26px' }}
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

              <label style={labelStyle}>
                {t('farmModal.descriptionLabel')}
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t('farmModal.descriptionPlaceholder')}
                  style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.5 }}
                />
              </label>
            </div>
          )}

          {/* STEP 2: Host, Day Visits & Photos */}
          {listingStep === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <label style={labelStyle}>
                  {t('farmModal.hostNameLabel')}
                  <input
                    required
                    type="text"
                    value={hostName}
                    onChange={(e) => setHostName(e.target.value)}
                    placeholder={t('farmModal.hostNamePlaceholder')}
                    style={inputStyle}
                  />
                </label>

                <label style={labelStyle}>
                  {t('farmModal.hostPhoneLabel')}
                  <input
                    type="tel"
                    value={hostPhone}
                    onChange={(e) => setHostPhone(e.target.value)}
                    placeholder={t('farmModal.hostPhonePlaceholder')}
                    style={inputStyle}
                  />
                </label>
              </div>

              {/* Day Visits Card */}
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
                    fontSize: '13px',
                    fontWeight: 700,
                    color: 'var(--ink)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={allowsDayVisit}
                    onChange={(e) => setAllowsDayVisit(e.target.checked)}
                    style={{ accentColor: 'var(--forest)', width: '16px', height: '16px' }}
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

              {/* Photos & Gallery Card */}
              <div
                style={{
                  border: '1px solid var(--line)',
                  borderRadius: '14px',
                  background: '#fafcfa',
                  padding: '14px 16px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--ink)' }}>
                    {t('farmModal.photosHeading', { count: galleryImages.length })}
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--muted)' }}>
                    {t('farmModal.firstPhotoNote')}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                  <div>
                    <input
                      type="file"
                      id="farm-multi-image-upload"
                      multiple
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={onMultipleFilesUpload}
                    />
                    <label
                      htmlFor="farm-multi-image-upload"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '7px',
                        border: '1.5px dashed var(--leaf)',
                        borderRadius: '10px',
                        background: '#ffffff',
                        padding: '10px 12px',
                        fontSize: '12px',
                        fontWeight: 600,
                        color: 'var(--forest)',
                        cursor: 'pointer',
                        textAlign: 'center',
                        height: '100%',
                      }}
                    >
                      <Upload size={14} />
                      {isUploadingImages ? t('farmModal.readingFiles') : t('farmModal.uploadPhotos')}
                    </label>
                  </div>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      type="url"
                      value={additionalImageUrl}
                      onChange={(e) => setAdditionalImageUrl(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          onAddImageUrl()
                        }
                      }}
                      placeholder={t('farmModal.pasteUrlPlaceholder')}
                      style={{ ...smallInputStyle, flex: 1 }}
                    />
                    <button
                      type="button"
                      onClick={onAddImageUrl}
                      style={{
                        background: 'var(--forest)',
                        color: '#ffffff',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        padding: '0 13px',
                        borderRadius: '10px',
                        border: 'none',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {t('farmModal.addPhoto')}
                    </button>
                  </div>
                </div>

                <label style={{ ...labelStyle, fontSize: '11px', marginBottom: '10px' }}>
                  {t('farmModal.coverUrlLabel')}
                  <input
                    required
                    type="url"
                    value={imageUrl}
                    onChange={(e) => {
                      const val = e.target.value
                      setImageUrl(val)
                      if (val && !galleryImages.includes(val)) {
                        setGalleryImages((prev) => [val, ...prev])
                      }
                    }}
                    placeholder="https://..."
                    style={smallInputStyle}
                  />
                </label>

                {galleryImages.length > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px',
                      padding: '10px',
                      background: '#ffffff',
                      border: '1px solid var(--line)',
                      borderRadius: '12px',
                      maxHeight: '170px',
                      overflowY: 'auto',
                    }}
                  >
                    {galleryImages.map((imgSrc, idx) => {
                      const isCover = imgSrc === imageUrl
                      return (
                        <div
                          key={idx}
                          style={{
                            position: 'relative',
                            width: '76px',
                            height: '76px',
                            borderRadius: '10px',
                            overflow: 'hidden',
                            border: isCover ? '2px solid var(--forest)' : '1px solid var(--line)',
                            background: '#f4f6f2',
                            flexShrink: 0,
                          }}
                        >
                          <img
                            src={imgSrc}
                            alt={`Farm preview ${idx + 1}`}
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
                                fontSize: '9px',
                                fontWeight: 700,
                                textAlign: 'center',
                                padding: '2px 0',
                                textTransform: 'uppercase',
                              }}
                            >
                              {t('farmModal.coverBadge')}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setImageUrl(imgSrc)}
                              title={t('farmModal.setCover')}
                              style={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                background: 'rgba(15, 35, 27, 0.72)',
                                color: '#fff',
                                fontSize: '9px',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '2px 0',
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
                              top: 4,
                              right: 4,
                              width: '18px',
                              height: '18px',
                              borderRadius: '999px',
                              background: 'rgba(192, 57, 43, 0.92)',
                              color: '#fff',
                              border: 'none',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: 0,
                            }}
                          >
                            <X size={11} />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              <label style={labelStyle}>
                {t('farmModal.tagsLabel')}
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder={t('farmModal.tagsPlaceholder')}
                  style={inputStyle}
                />
              </label>
            </div>
          )}

          {/* STEP 3: Location & Collapsible Optional Extras */}
          {listingStep === 3 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: 'var(--ink)', marginBottom: '6px' }}>
                  {t('farmModal.geolocationHeading')}
                </label>
                <div style={{ borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--line)' }}>
                  <LocationPicker lat={lat} lng={lng} onChange={onLocationChange} />
                </div>
              </div>

              <label style={labelStyle}>
                {t('farmModal.landmarkLabel')}
                <input
                  type="text"
                  value={landmarkNote}
                  onChange={(e) => setLandmarkNote(e.target.value)}
                  placeholder={t('farmModal.landmarkPlaceholder')}
                  style={inputStyle}
                />
              </label>

              {/* Collapsible Optional 1: Road Directions */}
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
                  <span>{t('farmModal.directionsHeading')}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--muted)', fontWeight: 500 }}>
                    {t('farmModal.optionalBadge')} <ChevronDown size={14} />
                  </span>
                </summary>
                <div style={{ marginTop: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setDirectionsSteps([...directionsSteps, ''])}
                      style={{
                        fontSize: '11px',
                        color: 'var(--forest)',
                        fontWeight: 700,
                        background: 'var(--mint)',
                        padding: '5px 10px',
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
              </details>

              {/* Collapsible Optional 2: Route Landmarks */}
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
                  <span>{t('farmModal.landmarksHeading')}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--muted)', fontWeight: 500 }}>
                    {t('farmModal.optionalBadge')} <ChevronDown size={14} />
                  </span>
                </summary>
                <div style={{ marginTop: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', gap: '8px' }}>
                    <p style={{ fontSize: '11px', color: 'var(--muted)', margin: 0 }}>
                      {t('farmModal.noLandmarksNote')}
                    </p>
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
                        padding: '5px 10px',
                        borderRadius: '8px',
                        whiteSpace: 'nowrap',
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
              </details>

              {/* Collapsible Optional 3: Nearby Services */}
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
                  <span>{t('farmModal.nearbyServicesHeading')}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--muted)', fontWeight: 500 }}>
                    {t('farmModal.optionalBadge')} <ChevronDown size={14} />
                  </span>
                </summary>
                <div style={{ marginTop: '10px' }}>
                  <p style={{ fontSize: '11px', color: 'var(--muted)', margin: '0 0 10px' }}>
                    {t('farmModal.nearbyServicesHint')}
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                    <div>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--ink)' }}>{t('farmModal.fuelStation')}</span>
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
                        style={{ ...smallInputStyle, marginTop: '4px' }}
                      />
                      <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                        <input
                          type="number"
                          placeholder={t('farmModal.distanceKm')}
                          value={nearbyServices.fuel?.distance_km ?? ''}
                          onChange={(e) =>
                            setNearbyServices({
                              ...nearbyServices,
                              fuel: { ...nearbyServices.fuel, distance_km: e.target.value === '' ? '' : parseFloat(e.target.value) },
                            })
                          }
                          style={{ ...smallInputStyle, width: '50%' }}
                        />
                        <input
                          type="text"
                          placeholder={t('farmModal.phoneLabel')}
                          value={nearbyServices.fuel?.phone || ''}
                          onChange={(e) =>
                            setNearbyServices({
                              ...nearbyServices,
                              fuel: { ...nearbyServices.fuel, phone: e.target.value },
                            })
                          }
                          style={{ ...smallInputStyle, width: '50%' }}
                        />
                      </div>
                    </div>

                    <div>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--ink)' }}>{t('farmModal.atmBank')}</span>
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
                        style={{ ...smallInputStyle, marginTop: '4px' }}
                      />
                      <input
                        type="number"
                        placeholder={t('farmModal.distanceKm')}
                        value={nearbyServices.atm?.distance_km ?? ''}
                        onChange={(e) =>
                          setNearbyServices({
                            ...nearbyServices,
                            atm: { ...nearbyServices.atm, distance_km: e.target.value === '' ? '' : parseFloat(e.target.value) },
                          })
                        }
                        style={{ ...smallInputStyle, marginTop: '4px' }}
                      />
                    </div>

                    <div>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--ink)' }}>{t('farmModal.pharmacy')}</span>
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
                        style={{ ...smallInputStyle, marginTop: '4px' }}
                      />
                      <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                        <input
                          type="number"
                          placeholder={t('farmModal.distanceKm')}
                          value={nearbyServices.pharmacy?.distance_km ?? ''}
                          onChange={(e) =>
                            setNearbyServices({
                              ...nearbyServices,
                              pharmacy: { ...nearbyServices.pharmacy, distance_km: e.target.value === '' ? '' : parseFloat(e.target.value) },
                            })
                          }
                          style={{ ...smallInputStyle, width: '50%' }}
                        />
                        <input
                          type="text"
                          placeholder={t('farmModal.phoneLabel')}
                          value={nearbyServices.pharmacy?.phone || ''}
                          onChange={(e) =>
                            setNearbyServices({
                              ...nearbyServices,
                              pharmacy: { ...nearbyServices.pharmacy, phone: e.target.value },
                            })
                          }
                          style={{ ...smallInputStyle, width: '50%' }}
                        />
                      </div>
                    </div>

                    <div>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--ink)' }}>{t('farmModal.hospital')}</span>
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
                        style={{ ...smallInputStyle, marginTop: '4px' }}
                      />
                      <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                        <input
                          type="number"
                          placeholder={t('farmModal.distanceKm')}
                          value={nearbyServices.hospital?.distance_km ?? ''}
                          onChange={(e) =>
                            setNearbyServices({
                              ...nearbyServices,
                              hospital: { ...nearbyServices.hospital, distance_km: e.target.value === '' ? '' : parseFloat(e.target.value) },
                            })
                          }
                          style={{ ...smallInputStyle, width: '50%' }}
                        />
                        <input
                          type="text"
                          placeholder={t('farmModal.phoneLabel')}
                          value={nearbyServices.hospital?.phone || ''}
                          onChange={(e) =>
                            setNearbyServices({
                              ...nearbyServices,
                              hospital: { ...nearbyServices.hospital, phone: e.target.value },
                            })
                          }
                          style={{ ...smallInputStyle, width: '50%' }}
                        />
                      </div>
                    </div>

                    <div>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--ink)' }}>{t('farmModal.policeStation')}</span>
                      <input
                        type="text"
                        placeholder={t('farmModal.policeName')}
                        value={nearbyServices.police?.name || ''}
                        onChange={(e) =>
                          setNearbyServices({
                            ...nearbyServices,
                            police: { ...nearbyServices.police, name: e.target.value },
                          })
                        }
                        style={{ ...smallInputStyle, marginTop: '4px' }}
                      />
                      <div style={{ display: 'flex', gap: '4px', marginTop: '4px' }}>
                        <input
                          type="number"
                          placeholder={t('farmModal.distanceKm')}
                          value={nearbyServices.police?.distance_km ?? ''}
                          onChange={(e) =>
                            setNearbyServices({
                              ...nearbyServices,
                              police: { ...nearbyServices.police, distance_km: e.target.value === '' ? '' : parseFloat(e.target.value) },
                            })
                          }
                          style={{ ...smallInputStyle, width: '50%' }}
                        />
                        <input
                          type="text"
                          placeholder={t('farmModal.phoneLabel')}
                          value={nearbyServices.police?.phone || ''}
                          onChange={(e) =>
                            setNearbyServices({
                              ...nearbyServices,
                              police: { ...nearbyServices.police, phone: e.target.value },
                            })
                          }
                          style={{ ...smallInputStyle, width: '50%' }}
                        />
                      </div>
                    </div>

                    <div>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--ink)' }}>{t('farmModal.groceryStore')}</span>
                      <input
                        type="text"
                        placeholder={t('farmModal.storeName')}
                        value={nearbyServices.grocery?.name || ''}
                        onChange={(e) =>
                          setNearbyServices({
                            ...nearbyServices,
                            grocery: { ...nearbyServices.grocery, name: e.target.value },
                          })
                        }
                        style={{ ...smallInputStyle, marginTop: '4px' }}
                      />
                      <input
                        type="number"
                        placeholder={t('farmModal.distanceKm')}
                        value={nearbyServices.grocery?.distance_km ?? ''}
                        onChange={(e) =>
                          setNearbyServices({
                            ...nearbyServices,
                            grocery: { ...nearbyServices.grocery, distance_km: e.target.value === '' ? '' : parseFloat(e.target.value) },
                          })
                        }
                        style={{ ...smallInputStyle, marginTop: '4px' }}
                      />
                    </div>
                  </div>
                </div>
              </details>

              {/* Collapsible Optional 4: Seasonal Crops */}
              {availableCrops.length > 0 && (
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
                    <span>{t('farmModal.seasonalCropsHeading')}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--muted)', fontWeight: 500 }}>
                      {selectedCropIds.length > 0 ? `${selectedCropIds.length}` : t('farmModal.optionalBadge')} <ChevronDown size={14} />
                    </span>
                  </summary>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '6px',
                      maxHeight: '140px',
                      overflowY: 'auto',
                      marginTop: '10px',
                      padding: '8px',
                      background: '#ffffff',
                      border: '1px solid var(--line)',
                      borderRadius: '10px',
                    }}
                  >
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
                            padding: '5px 10px',
                            fontSize: '11.5px',
                            fontWeight: isSelected ? 700 : 500,
                            background: isSelected ? 'var(--forest)' : '#ffffff',
                            color: isSelected ? '#ffffff' : 'var(--ink)',
                            border: '1px solid',
                            borderColor: isSelected ? 'var(--forest)' : 'var(--line)',
                            borderRadius: '999px',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          {crop.name} ({crop.region})
                        </button>
                      )
                    })}
                  </div>
                </details>
              )}

              {/* Published toggle */}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '13px',
                  fontWeight: 700,
                  color: 'var(--ink)',
                  padding: '12px 14px',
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

          {/* Footer Navigation Buttons */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
              marginTop: '22px',
              paddingTop: '16px',
              borderTop: '1px solid var(--line)',
            }}
          >
            {listingStep > 1 ? (
              <button
                type="button"
                onClick={() => setListingStep((listingStep - 1) as 1 | 2 | 3)}
                className="outline-btn"
                style={{ marginLeft: 0, borderRadius: '10px', padding: '11px 16px' }}
              >
                <ArrowLeft size={14} /> {t('farmModal.previousStep')}
              </button>
            ) : (
              <div />
            )}

            {listingStep < 3 ? (
              <button
                type="button"
                onClick={onNextStep}
                className="primary-btn"
                style={{ borderRadius: '10px', padding: '11px 20px' }}
              >
                {t('farmModal.nextStep')} <ArrowRight size={14} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={listingSubmitting}
                className="primary-btn"
                style={{ borderRadius: '10px', padding: '12px 24px', fontSize: '13px' }}
              >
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
