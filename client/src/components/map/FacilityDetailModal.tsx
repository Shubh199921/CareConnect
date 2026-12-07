import React, { useState } from 'react';
import {
  MapPin,
  PhoneCall,
  Clock,
  ShieldCheck,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Bookmark,
  Flag,
} from 'lucide-react';
import { HealthcareFacility } from '@careconnect/shared';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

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
  const { isAuthenticated } = useAuth();
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportText, setReportText] = useState('');
  const [reportSubmitted, setReportSubmitted] = useState(false);

  if (!facility) return null;

  const handleBookmark = async () => {
    if (!isAuthenticated) {
      alert('Please sign in to bookmark healthcare facilities to your dashboard.');
      return;
    }
    setIsSaving(true);
    const res = await api.post('/users/saved-facilities', facility);
    setIsSaving(false);
    if (res.success) {
      setIsSaved(true);
    } else {
      alert(res.message || 'Unable to save facility.');
    }
  };

  const handleSubmitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reportText.trim().length < 10) {
      alert('Please enter at least 10 characters explaining what needs correction.');
      return;
    }
    const res = await api.post('/feedback', {
      type: 'facility_correction',
      subject: `Correction for ${facility.name}`,
      message: reportText,
      targetEntityId: facility.id,
    });
    if (res.success) {
      setReportSubmitted(true);
      setReportText('');
    } else {
      alert(res.message || 'Unable to submit correction report.');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="xl" title={facility.name}>
      <div className="space-y-5">
        {/* Verification & Category Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Badge variant="teal">{facility.type.replace('_', ' ').toUpperCase()}</Badge>
            {facility.isVerified ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-mint-700 bg-mint-50 px-2 py-0.5 rounded-md border border-mint-200">
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin Verified Listing
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                <AlertCircle className="w-3.5 h-3.5" />
                OpenStreetMap Public Data (Unverified)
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
              Address & Coordinates
            </h4>
            <p className="text-slate-600 leading-relaxed">{facility.address}</p>
            <p className="text-slate-500 text-[11px]">
              {facility.city}, {facility.state} {facility.pincode ? `- ${facility.pincode}` : ''}
            </p>
            <p className="text-[10px] text-slate-400">
              GPS: {facility.coordinates.lat.toFixed(4)}, {facility.coordinates.lng.toFixed(4)}
            </p>
            {facility.distanceKm !== undefined && (
              <p className="font-bold text-brand-700 text-xs pt-1">
                Distance: {facility.distanceKm} km from search point
              </p>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-brand-700" />
              Hours & Contact Details
            </h4>
            <p className="text-slate-600">
              Hours:{' '}
              <strong>
                {facility.isOpen24Hours
                  ? 'Reported 24/7'
                  : facility.openingHours || 'Not reported in public dataset (verify by phone)'}
              </strong>
            </p>

            {facility.emergencyNumber && (
              <div className="pt-1">
                <a
                  href={`tel:${facility.emergencyNumber}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition-colors"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  Emergency: {facility.emergencyNumber}
                </a>
              </div>
            )}

            {facility.phoneNumber ? (
              <p className="text-slate-600 text-[11px]">
                Phone:{' '}
                <a href={`tel:${facility.phoneNumber}`} className="text-brand-700 font-semibold hover:underline">
                  {facility.phoneNumber}
                </a>
              </p>
            ) : (
              <p className="text-slate-400 text-[11px]">Phone number not listed in public OpenStreetMap tags.</p>
            )}

            {facility.website && (
              <a
                href={facility.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-brand-700 font-semibold hover:underline text-[11px]"
              >
                Official Website <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        {/* Available Services */}
        {facility.servicesAvailable && facility.servicesAvailable.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">
              Reported Services & Units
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

        {/* Report Incorrect Information Inline Box */}
        {showReportForm && (
          <form onSubmit={handleSubmitCorrection} className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2 text-xs">
            <h4 className="font-bold text-amber-900">Report Incorrect Facility Details</h4>
            {reportSubmitted ? (
              <p className="text-mint-700 font-semibold">Thank you! Your correction has been queued for Admin review.</p>
            ) : (
              <>
                <textarea
                  rows={2}
                  required
                  placeholder="Describe the incorrect phone number, closed status, or wrong address..."
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white text-xs focus:outline-none"
                />
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="outline" type="button" onClick={() => setShowReportForm(false)}>
                    Cancel
                  </Button>
                  <Button size="sm" variant="primary" type="submit">
                    Submit Correction
                  </Button>
                </div>
              </>
            )}
          </form>
        )}

        {/* Action Buttons */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Button
              variant={isSaved ? 'mint' : 'outline'}
              size="sm"
              isLoading={isSaving}
              onClick={handleBookmark}
              icon={<Bookmark className="w-3.5 h-3.5" />}
            >
              {isSaved ? 'Bookmarked' : 'Save Facility'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowReportForm(!showReportForm)}
              icon={<Flag className="w-3.5 h-3.5" />}
            >
              Report Info
            </Button>
          </div>

          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${facility.coordinates.lat},${facility.coordinates.lng}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button size="sm" variant="primary" icon={<ExternalLink className="w-4 h-4" />}>
              Get Directions
            </Button>
          </a>
        </div>
      </div>
    </Modal>
  );
};
