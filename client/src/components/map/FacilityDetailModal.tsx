import React from 'react';
import { 
  Building2, 
  MapPin, 
  PhoneCall, 
  Clock, 
  ShieldCheck, 
  ExternalLink, 
  Stethoscope, 
  CheckCircle2, 
  Share2,
  AlertCircle
} from 'lucide-react';
import { HealthcareFacility, Doctor } from '@careconnect/shared';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { MOCK_DOCTORS } from '../../data/mockData';

export interface FacilityDetailModalProps {
  facility: HealthcareFacility | null;
  isOpen: boolean;
  onClose: () => void;
}

export const FacilityDetailModal: React.FC<FacilityDetailModalProps> = ({
  facility,
  isOpen,
  onClose,
}) => {
  if (!facility) return null;

  // Filter associated doctors
  const doctors = MOCK_DOCTORS.filter(
    (d) => d.associatedFacilityId === facility.id || d.associatedFacilityName === facility.name
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="xl" title={facility.name}>
      <div className="space-y-6">
        {/* Verification & Category Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Badge variant="teal">{facility.type.replace('_', ' ').toUpperCase()}</Badge>
            {facility.isVerified ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-mint-700 bg-mint-50 px-2 py-0.5 rounded-md border border-mint-200">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Facility Listing
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                <AlertCircle className="w-3.5 h-3.5" />
                Unverified Community Data
              </span>
            )}
          </div>

          <span className="text-[11px] text-slate-400">
            Source: {facility.source} {facility.lastVerifiedDate ? `• Verified ${facility.lastVerifiedDate}` : ''}
          </span>
        </div>

        {/* Contact and Address */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-brand-700" />
              Full Location Address
            </h4>
            <p className="text-slate-600 leading-relaxed">{facility.address}</p>
            <p className="text-slate-500 text-[11px]">
              {facility.city}, {facility.state} - {facility.pincode}
            </p>
            {facility.distanceKm !== undefined && (
              <p className="font-bold text-brand-700 text-xs pt-1">
                Distance: {facility.distanceKm} km from your search location
              </p>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-brand-700" />
              Operating Hours & Emergency Contact
            </h4>
            <p className="text-slate-600">
              Hours: <strong>{facility.isOpen24Hours ? 'Open 24 Hours / 7 Days' : facility.openingHours}</strong>
            </p>
            
            {facility.emergencyNumber && (
              <div className="pt-1">
                <a
                  href={`tel:${facility.emergencyNumber}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition-colors"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  Emergency ER Desk: {facility.emergencyNumber}
                </a>
              </div>
            )}

            {facility.phoneNumber && (
              <p className="text-slate-600 text-[11px]">
                Reception / General Desk: <a href={`tel:${facility.phoneNumber}`} className="text-brand-700 font-semibold hover:underline">{facility.phoneNumber}</a>
              </p>
            )}
          </div>
        </div>

        {/* Available Services */}
        {facility.servicesAvailable && facility.servicesAvailable.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">
              Verified Medical Units & Available Services
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {facility.servicesAvailable.map((service, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                >
                  <CheckCircle2 className="w-3 h-3 text-mint-600" />
                  {service}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Associated Doctors */}
        {doctors.length > 0 && (
          <div className="space-y-3 pt-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">
              Associated Medical Specialists ({doctors.length})
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {doctors.map((doc) => (
                <div key={doc.id} className="p-3 rounded-xl border border-slate-200 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{doc.name}</span>
                    <Badge variant="blue" size="sm">Verified Doctor</Badge>
                  </div>
                  <p className="text-brand-700 font-medium text-[11px]">{doc.specialization}</p>
                  <p className="text-slate-500 text-[11px]">{doc.qualifications} • {doc.experienceYears}y exp</p>
                  {doc.consultationFee && (
                    <p className="text-slate-600 text-[11px] font-semibold">Fee: {doc.consultationFee}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>

          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${facility.coordinates.lat},${facility.coordinates.lng}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button size="sm" variant="primary" icon={<ExternalLink className="w-4 h-4" />}>
              Open Driving Directions
            </Button>
          </a>
        </div>
      </div>
    </Modal>
  );
};
