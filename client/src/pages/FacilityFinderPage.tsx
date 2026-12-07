import React, { useState, useEffect, useCallback } from 'react';
import {
  Building2,
  Search,
  Navigation,
  PhoneCall,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  AlertCircle,
  MapPin,
} from 'lucide-react';
import { HealthcareFacility, Coordinates, Doctor } from '@careconnect/shared';
import { FacilityMap } from '../components/map/FacilityMap';
import { FacilityDetailModal } from '../components/map/FacilityDetailModal';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';

const INDIAN_CITIES = [
  { name: 'Pune', coords: { lat: 18.5204, lng: 73.8567 } },
  { name: 'Mumbai', coords: { lat: 19.076, lng: 72.8777 } },
  { name: 'Delhi', coords: { lat: 28.6139, lng: 77.209 } },
  { name: 'Bengaluru', coords: { lat: 12.9716, lng: 77.5946 } },
  { name: 'Hyderabad', coords: { lat: 17.385, lng: 78.4867 } },
  { name: 'Nagpur', coords: { lat: 21.1458, lng: 79.0882 } },
];

export const FacilityFinderPage: React.FC = () => {
  const { t } = useLanguage();
  const [facilities, setFacilities] = useState<HealthcareFacility[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [isLoadingFacilities, setIsLoadingFacilities] = useState<boolean>(true);
  const [isLoadingDoctors, setIsLoadingDoctors] = useState<boolean>(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [selectedFacility, setSelectedFacility] = useState<HealthcareFacility | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);

  // Geo & Map State
  const [mapCenter, setMapCenter] = useState<Coordinates>({ lat: 18.5204, lng: 73.8567 });
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [activeCity, setActiveCity] = useState<string>('Pune');

  // Search & Filter Inputs
  const [locationInput, setLocationInput] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [open24HoursOnly, setOpen24HoursOnly] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'facilities' | 'doctors'>('facilities');

  const loadFacilities = useCallback(
    async (center: Coordinates, locText?: string) => {
      setIsLoadingFacilities(true);
      setFetchError(null);

      try {
        const params = new URLSearchParams();
        if (selectedType !== 'all') params.append('type', selectedType);
        if (searchQuery.trim()) params.append('query', searchQuery.trim());
        if (locText && locText.trim()) {
          params.append('locationQuery', locText.trim());
        } else {
          params.append('lat', String(center.lat));
          params.append('lng', String(center.lng));
        }
        params.append('radiusKm', '8');
        if (verifiedOnly) params.append('isVerifiedOnly', 'true');
        if (open24HoursOnly) params.append('isOpen24HoursOnly', 'true');

        const res = await api.get<HealthcareFacility[]>(`/facilities?${params.toString()}`);
        if (res.success && Array.isArray(res.data)) {
          setFacilities(res.data);
          if (res.meta?.center) {
            setMapCenter(res.meta.center);
            if (res.meta.resolvedCity) setActiveCity(res.meta.resolvedCity);
          }
        } else {
          setFetchError(res.message || 'Failed to fetch live facilities.');
        }
      } catch (err: any) {
        setFetchError(err.message || 'Network error loading live facilities.');
      } finally {
        setIsLoadingFacilities(false);
      }
    },
    [selectedType, searchQuery, verifiedOnly, open24HoursOnly]
  );

  useEffect(() => {
    loadFacilities(mapCenter);
  }, [selectedType, verifiedOnly, open24HoursOnly]);

  const loadDoctors = useCallback(
    async (center: Coordinates, cityLabel: string) => {
      setIsLoadingDoctors(true);
      try {
        const params = new URLSearchParams();
        params.append('lat', String(center.lat));
        params.append('lng', String(center.lng));
        if (cityLabel && cityLabel !== 'Current Location') params.append('city', cityLabel);
        if (searchQuery.trim()) params.append('query', searchQuery.trim());

        const res = await api.get<Doctor[]>(`/facilities/doctors?${params.toString()}`);
        if (res.success && Array.isArray(res.data)) {
          setDoctors(res.data);
        }
      } finally {
        setIsLoadingDoctors(false);
      }
    },
    [searchQuery]
  );

  useEffect(() => {
    if (activeTab === 'doctors') {
      loadDoctors(mapCenter, activeCity);
    }
  }, [activeTab, mapCenter, activeCity]);

  const handleLocationSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationInput.trim()) {
      loadFacilities(mapCenter);
      return;
    }
    loadFacilities(mapCenter, locationInput.trim());
  };

  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser. Please search by city or PIN code.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: Coordinates = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserLocation(coords);
        setMapCenter(coords);
        setActiveCity('Current Location');
        setLocationInput('');
        setIsLocating(false);
        loadFacilities(coords);
      },
      () => {
        setIsLocating(false);
        alert('Location permission was denied. Enter any Indian city, area, or PIN code manually above.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleCitySelect = (city: typeof INDIAN_CITIES[0]) => {
    setActiveCity(city.name);
    setLocationInput('');
    setMapCenter(city.coords);
    loadFacilities(city.coords);
  };

  const handleOpenDetail = (facility: HealthcareFacility) => {
    setSelectedFacility(facility);
    setIsDetailModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Badge variant="teal">Live OpenStreetMap Overpass + Verified Database</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            {t('facilities.title')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Search any city, locality, or PIN code across India for live hospitals, clinics, pharmacies, and diagnostic centres.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center bg-slate-200/80 p-1 rounded-xl shrink-0">
          <button
            onClick={() => setActiveTab('facilities')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'facilities' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Medical Facilities ({facilities.length})
          </button>
          <button
            onClick={() => setActiveTab('doctors')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'doctors' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Doctors & Clinics
          </button>
        </div>
      </div>

      {/* Search & Controls */}
      <Card className="p-4 sm:p-5 space-y-4 shadow-soft">
        <form onSubmit={handleLocationSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <MapPin className="w-4 h-4 text-brand-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="City, Area or PIN Code (e.g. Andheri Mumbai, 411001, Jaipur)..."
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter by hospital/pharmacy name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="md:col-span-3 flex gap-2">
            <Button type="submit" variant="primary" size="md" className="flex-1">
              {t('facilities.searchCity')}
            </Button>
            <Button
              type="button"
              size="md"
              variant={userLocation ? 'mint' : 'outline'}
              onClick={handleRequestLocation}
              isLoading={isLocating}
              title={t('facilities.gps')}
              icon={<Navigation className="w-4 h-4" />}
            >
              GPS
            </Button>
          </div>
        </form>

        {/* Quick Indian Cities */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
            Quick Cities:
          </span>
          {INDIAN_CITIES.map((city) => (
            <button
              key={city.name}
              type="button"
              onClick={() => handleCitySelect(city)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                activeCity === city.name
                  ? 'bg-brand-700 text-white font-bold shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {city.name}
            </button>
          ))}
        </div>

        {/* Category & Filter Toggles */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All Types' },
              { id: 'hospital', label: 'Hospitals' },
              { id: 'clinic', label: 'Clinics' },
              { id: 'pharmacy', label: 'Pharmacies' },
              { id: 'diagnostic_center', label: 'Diagnostic Labs' },
            ].map((type) => (
              <button
                key={type.id}
                type="button"
                onClick={() => setSelectedType(type.id)}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  selectedType === type.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-600">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span>Admin Verified Only</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={open24HoursOnly}
                onChange={(e) => setOpen24HoursOnly(e.target.checked)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span>Reported 24/7</span>
            </label>
          </div>
        </div>
      </Card>

      {fetchError && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{fetchError}</span>
        </div>
      )}

      {/* FACILITIES TAB */}
      {activeTab === 'facilities' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 h-[450px] lg:h-[620px] sticky top-24">
            <FacilityMap
              facilities={facilities}
              selectedFacility={selectedFacility}
              onSelectFacility={handleOpenDetail}
              center={mapCenter}
              userLocation={userLocation}
              zoom={13}
            />
          </div>

          <div className="lg:col-span-5 space-y-3.5 max-h-[620px] overflow-y-auto pr-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 pb-1">
              <span>
                {isLoadingFacilities
                  ? 'Querying OpenStreetMap & database...'
                  : `Showing ${facilities.length} real facilities near ${activeCity}`}
              </span>
              <span className="text-brand-700">Sorted by distance</span>
            </div>

            {isLoadingFacilities ? (
              <div className="space-y-3">
                <Skeleton className="h-28 w-full rounded-2xl" count={4} />
              </div>
            ) : facilities.length === 0 ? (
              <EmptyState
                icon={<Building2 className="w-8 h-8" />}
                title="No facilities found for these filters"
                description="Try unchecking 'Admin Verified Only' to view live OpenStreetMap listings, or broaden your city search."
                actionText="Reset Filters"
                onAction={() => {
                  setSearchQuery('');
                  setSelectedType('all');
                  setVerifiedOnly(false);
                  setOpen24HoursOnly(false);
                }}
              />
            ) : (
              facilities.map((facility) => (
                <Card
                  key={facility.id}
                  variant="interactive"
                  onClick={() => handleOpenDetail(facility)}
                  className="p-4 space-y-2.5 border-slate-200/90"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 mb-1">
                        <Badge variant="teal" size="sm">
                          {facility.type.replace('_', ' ').toUpperCase()}
                        </Badge>
                        {facility.isVerified ? (
                          <Badge variant="green" size="sm">Verified</Badge>
                        ) : (
                          <Badge variant="slate" size="sm">OSM Public</Badge>
                        )}
                        {facility.isOpen24Hours && <Badge variant="blue" size="sm">24/7</Badge>}
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 leading-snug">{facility.name}</h3>
                    </div>

                    {facility.distanceKm !== undefined && (
                      <span className="font-bold text-xs text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md border border-brand-200 shrink-0">
                        {facility.distanceKm} km
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{facility.address}</p>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-400">
                      {facility.phoneNumber ? facility.phoneNumber : `Source: ${facility.source}`}
                    </span>
                    <span className="font-bold text-brand-700 text-xs flex items-center gap-0.5">
                      Details <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* DOCTORS & CLINICS TAB */}
      {activeTab === 'doctors' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 rounded-xl bg-medical-50 border border-medical-200 text-xs text-medical-900">
            <span>
              Listings include Admin-verified practitioners and live OpenStreetMap clinic entries near <strong>{activeCity}</strong>. Verify any Indian doctor’s license officially on the National Medical Commission (NMC) register.
            </span>
            <a
              href="https://www.nmc.org.in/information-desk/indian-medical-register/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-medical-700 hover:underline shrink-0"
            >
              Verify on NMC India <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {isLoadingDoctors ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Skeleton className="h-44 w-full rounded-2xl" count={3} />
            </div>
          ) : doctors.length === 0 ? (
            <EmptyState
              icon={<Building2 className="w-8 h-8" />}
              title="No doctors or clinics found in this view"
              description="Try searching a major city above or ask an Administrator to add verified local practitioners."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {doctors.map((doc) => (
                <Card key={doc.id} variant="default" className="p-5 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-9 h-9 rounded-xl bg-brand-100 text-brand-800 flex items-center justify-center font-bold text-sm shrink-0">
                        {doc.name.charAt(0)}
                      </div>
                      {doc.isVerified ? (
                        <Badge variant="green" size="sm">
                          <ShieldCheck className="w-3 h-3 mr-0.5" /> Verified
                        </Badge>
                      ) : (
                        <Badge variant="slate" size="sm">OSM Clinic</Badge>
                      )}
                    </div>

                    <h3 className="font-bold text-base text-slate-900 mt-2">{doc.name}</h3>
                    <p className="text-xs font-semibold text-brand-700">{doc.specialization}</p>
                    <p className="text-xs text-slate-500">
                      {doc.qualifications}
                      {doc.experienceYears > 0 ? ` • ${doc.experienceYears}y exp` : ''}
                    </p>

                    <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                      <p className="line-clamp-1">
                        Facility: <strong>{doc.associatedFacilityName}</strong>
                      </p>
                      <p className="text-slate-400 text-[11px] line-clamp-2">{doc.address}</p>
                      {doc.consultationFee && (
                        <p className="font-semibold text-slate-800 pt-0.5">Fee: {doc.consultationFee}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 truncate max-w-[160px]">
                      {doc.registrationNumber ? `Reg: ${doc.registrationNumber}` : doc.verificationSource}
                    </span>
                    {doc.contactNumber && (
                      <a
                        href={`tel:${doc.contactNumber}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
                      >
                        <PhoneCall className="w-3 h-3" /> Call
                      </a>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      <FacilityDetailModal
        facility={selectedFacility}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
      />
    </div>
  );
};
