import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  MapPin, 
  Search, 
  Filter, 
  Navigation, 
  PhoneCall, 
  ExternalLink, 
  Clock, 
  ShieldCheck, 
  AlertCircle,
  Stethoscope,
  ChevronRight,
  ListFilter
} from 'lucide-react';
import { HealthcareFacility, Coordinates, FacilityType, Doctor } from '@careconnect/shared';
import { FacilityMap } from '../components/map/FacilityMap';
import { FacilityDetailModal } from '../components/map/FacilityDetailModal';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { MOCK_FACILITIES, MOCK_DOCTORS } from '../data/mockData';
import { api } from '../services/api';

const INDIAN_CITIES = [
  { name: 'Pune', coords: { lat: 18.5204, lng: 73.8567 } },
  { name: 'Mumbai', coords: { lat: 19.0760, lng: 72.8777 } },
  { name: 'Delhi NCR', coords: { lat: 28.6139, lng: 77.2090 } },
  { name: 'Bengaluru', coords: { lat: 12.9716, lng: 77.5946 } },
];

export const FacilityFinderPage: React.FC = () => {
  const [facilities, setFacilities] = useState<HealthcareFacility[]>(MOCK_FACILITIES);
  const [selectedFacility, setSelectedFacility] = useState<HealthcareFacility | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);

  // Geo & Map State
  const [mapCenter, setMapCenter] = useState<Coordinates>({ lat: 18.5204, lng: 73.8567 }); // Pune default
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [activeCity, setActiveCity] = useState<string>('Pune');

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [open24HoursOnly, setOpen24HoursOnly] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'facilities' | 'doctors'>('facilities');

  // Load facilities from backend API if available
  useEffect(() => {
    const fetchFacilities = async () => {
      try {
        const queryParams = new URLSearchParams();
        if (selectedType !== 'all') queryParams.append('type', selectedType);
        if (searchQuery) queryParams.append('query', searchQuery);
        if (userLocation) {
          queryParams.append('lat', String(userLocation.lat));
          queryParams.append('lng', String(userLocation.lng));
        }
        if (verifiedOnly) queryParams.append('isVerifiedOnly', 'true');
        if (open24HoursOnly) queryParams.append('isOpen24HoursOnly', 'true');

        const res = await api.get<HealthcareFacility[]>(`/facilities?${queryParams.toString()}`);
        if (res.success && res.data && res.data.length > 0) {
          setFacilities(res.data);
        } else {
          // Fallback to locally filtered mock facilities
          let filtered = [...MOCK_FACILITIES];
          if (selectedType !== 'all') filtered = filtered.filter((f) => f.type === selectedType);
          if (searchQuery) {
            const q = searchQuery.toLowerCase();
            filtered = filtered.filter(
              (f) =>
                f.name.toLowerCase().includes(q) ||
                f.address.toLowerCase().includes(q) ||
                f.city.toLowerCase().includes(q)
            );
          }
          if (verifiedOnly) filtered = filtered.filter((f) => f.isVerified);
          if (open24HoursOnly) filtered = filtered.filter((f) => f.isOpen24Hours);
          setFacilities(filtered);
        }
      } catch {
        // Safe offline fallback
        setFacilities(MOCK_FACILITIES);
      }
    };

    fetchFacilities();
  }, [selectedType, searchQuery, userLocation, verifiedOnly, open24HoursOnly]);

  // Request browser geolocation
  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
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
        setIsLocating(false);
        setActiveCity('Current Location');
      },
      (err) => {
        setIsLocating(false);
        console.warn('Geolocation permission denied or error:', err.message);
        alert('Location access was denied. You can select your city manually using the quick city options.');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleCitySelect = (city: typeof INDIAN_CITIES[0]) => {
    setActiveCity(city.name);
    setMapCenter(city.coords);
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
          <Badge variant="teal">OpenStreetMap & Database Grounded</Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Nearby Healthcare Facility & Doctor Finder
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Discover verified hospitals, trauma centers, 24/7 pharmacies, and pathology laboratories in India.
          </p>
        </div>

        {/* View Switcher Tabs (Facilities vs Doctors) */}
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
            Doctor Directory ({MOCK_DOCTORS.length})
          </button>
        </div>
      </div>

      {/* Control Bar: Search & City Shortcuts */}
      <Card className="p-4 sm:p-5 space-y-4 shadow-soft">
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by facility name, address, medical service, or PIN code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          {/* Use My Location Button */}
          <Button
            size="md"
            variant={userLocation ? 'mint' : 'outline'}
            onClick={handleRequestLocation}
            isLoading={isLocating}
            icon={<Navigation className="w-4 h-4" />}
            className="w-full sm:w-auto shrink-0"
          >
            {userLocation ? 'Location Active' : 'Use My GPS Location'}
          </Button>
        </div>

        {/* Quick Indian Cities */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
            Focus City:
          </span>
          {INDIAN_CITIES.map((city) => (
            <button
              key={city.name}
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
              <span>Verified Only</span>
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={open24HoursOnly}
                onChange={(e) => setOpen24HoursOnly(e.target.checked)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              <span>Open 24/7</span>
            </label>
          </div>
        </div>
      </Card>

      {/* ======================================================== */}
      {/* FACILITIES TAB (Interactive Map + Facility List) */}
      {/* ======================================================== */}
      {activeTab === 'facilities' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Interactive Leaflet Map */}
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

          {/* Right Column: Scrollable Facility Cards */}
          <div className="lg:col-span-5 space-y-3.5 max-h-[620px] overflow-y-auto pr-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 pb-1">
              <span>Showing {facilities.length} healthcare locations</span>
              {userLocation && <span className="text-brand-700">Sorted by distance</span>}
            </div>

            {facilities.length === 0 ? (
              <EmptyState
                icon={<Building2 className="w-8 h-8" />}
                title="No facilities found"
                description="Try broadening your search term or switching to another city."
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
                  className="p-4 space-y-3 border-slate-200/90"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <Badge variant="teal" size="sm">
                          {facility.type.replace('_', ' ').toUpperCase()}
                        </Badge>
                        {facility.isOpen24Hours && (
                          <Badge variant="green" size="sm">24/7 OPEN</Badge>
                        )}
                      </div>
                      <h3 className="font-bold text-sm text-slate-900 leading-snug">
                        {facility.name}
                      </h3>
                    </div>

                    {facility.distanceKm !== undefined && (
                      <span className="font-bold text-xs text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md border border-brand-200 shrink-0">
                        {facility.distanceKm} km
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {facility.address}
                  </p>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-400">
                      {facility.city}, {facility.state}
                    </span>
                    <span className="font-bold text-brand-700 text-xs flex items-center gap-0.5">
                      View Details <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* DOCTORS TAB */}
      {/* ======================================================== */}
      {activeTab === 'doctors' && (
        <div className="space-y-4">
          <div className="text-xs text-slate-500">
            Registered doctors verified with Medical Councils in India.
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {MOCK_DOCTORS.map((doc) => (
              <Card key={doc.id} variant="default" className="p-5 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div className="w-9 h-9 rounded-xl bg-brand-100 text-brand-800 flex items-center justify-center font-bold text-sm">
                      {doc.name.charAt(4)}
                    </div>
                    <Badge variant="blue" size="sm">
                      <ShieldCheck className="w-3 h-3 mr-0.5" /> Verified
                    </Badge>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 mt-2">{doc.name}</h3>
                  <p className="text-xs font-semibold text-brand-700">{doc.specialization}</p>
                  <p className="text-xs text-slate-500">{doc.qualifications} • {doc.experienceYears} Years Exp</p>
                  
                  <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                    <p className="line-clamp-1">Facility: <strong>{doc.associatedFacilityName}</strong></p>
                    <p className="text-slate-400 text-[11px]">Location: {doc.address}, {doc.city}</p>
                    {doc.consultationFee && (
                      <p className="font-semibold text-slate-800 pt-0.5">Consultation Fee: {doc.consultationFee}</p>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Reg: {doc.registrationNumber}</span>
                  {doc.contactNumber && (
                    <a
                      href={`tel:${doc.contactNumber}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline"
                    >
                      <PhoneCall className="w-3 h-3" /> Contact
                    </a>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <FacilityDetailModal
        facility={selectedFacility}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
      />
    </div>
  );
};
