import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Pill,
  ShieldAlert,
  Search,
  ExternalLink,
  CheckCircle2,
  XCircle,
  MessageSquare,
  PhoneCall,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Alert } from '../components/common/Alert';
import { Button } from '../components/common/Button';
import { Skeleton } from '../components/common/Skeleton';
import { MedicineInfo, FirstAidProtocol } from '@careconnect/shared';
import { api } from '../services/api';

export const CareAndMedicinesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<'medicines' | 'firstaid' | 'feedback'>(
    initialTab === 'firstaid' || initialTab === 'feedback' ? initialTab : 'medicines'
  );

  const [medicines, setMedicines] = useState<MedicineInfo[]>([]);
  const [firstAid, setFirstAid] = useState<FirstAidProtocol[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [medSearch, setMedSearch] = useState('');

  // Feedback form
  const [fbType, setFbType] = useState<'content_correction' | 'facility_correction' | 'bug_report' | 'general'>('content_correction');
  const [fbSubject, setFbSubject] = useState('');
  const [fbMessage, setFbMessage] = useState('');
  const [fbSubmitting, setFbSubmitting] = useState(false);
  const [fbResult, setFbResult] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const [medRes, faRes] = await Promise.all([
        api.get<MedicineInfo[]>('/care/medicines'),
        api.get<FirstAidProtocol[]>('/care/first-aid'),
      ]);
      if (medRes.success && Array.isArray(medRes.data)) setMedicines(medRes.data);
      if (faRes.success && Array.isArray(faRes.data)) setFirstAid(faRes.data);
      setIsLoading(false);
    };
    loadData();
  }, []);

  const filteredMedicines = medicines.filter((m) => {
    const q = medSearch.toLowerCase();
    return (
      !q ||
      m.genericName.toLowerCase().includes(q) ||
      m.activeIngredient.toLowerCase().includes(q) ||
      m.generalPurpose.toLowerCase().includes(q) ||
      m.relatedConditions.some((c) => c.toLowerCase().includes(q))
    );
  });

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFbSubmitting(true);
    setFbResult(null);
    const res = await api.post('/feedback', {
      type: fbType,
      subject: fbSubject,
      message: fbMessage,
    });
    setFbSubmitting(false);
    if (res.success) {
      setFbResult({ type: 'success', text: res.message || 'Feedback submitted successfully.' });
      setFbSubject('');
      setFbMessage('');
    } else {
      setFbResult({ type: 'error', text: res.message || 'Failed to submit feedback.' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <Badge variant="teal">NLEM India • Jan Aushadhi • NDMA • WHO</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Essential Medicines & Emergency First-Aid Reference
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          Verified non-prescriptive drug safety sheets and official emergency first-aid protocols.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap justify-center gap-2">
        <button
          onClick={() => setActiveTab('medicines')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'medicines' ? 'bg-brand-700 text-white shadow' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Pill className="w-4 h-4" /> Essential Medicines ({medicines.length})
        </button>
        <button
          onClick={() => setActiveTab('firstaid')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'firstaid' ? 'bg-rose-600 text-white shadow' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <ShieldAlert className="w-4 h-4" /> First-Aid Protocols ({firstAid.length})
        </button>
        <button
          onClick={() => setActiveTab('feedback')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'feedback' ? 'bg-slate-900 text-white shadow' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          <MessageSquare className="w-4 h-4" /> Report Correction / Feedback
        </button>
      </div>

      {/* TAB 1: MEDICINES */}
      {activeTab === 'medicines' && (
        <div className="space-y-6">
          <Alert
            type="warning"
            title="Educational Medicine Information Only — Never Self-Prescribe"
            message="CareConnect does not prescribe medications or calculate dosages. Always verify Schedule H / H1 medicines with a licensed doctor or registered pharmacist."
          />

          <div className="relative max-w-xl mx-auto">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search generic medicine, active ingredient, or condition (e.g. Paracetamol, ORS, Metformin)..."
              value={medSearch}
              onChange={(e) => setMedSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Skeleton className="h-64 w-full rounded-2xl" count={4} />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredMedicines.map((med) => (
                <Card key={med.id} className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge variant="teal" size="sm">{med.category}</Badge>
                      <h3 className="font-bold text-lg text-slate-900 mt-1">{med.genericName}</h3>
                      <p className="text-xs text-slate-500">Active Ingredient: <strong>{med.activeIngredient}</strong></p>
                    </div>
                    <Badge
                      variant={med.prescriptionStatus.includes('OTC') ? 'green' : 'amber'}
                      size="sm"
                    >
                      {med.prescriptionStatus.includes('OTC') ? 'OTC' : 'Schedule H/H1 Rx'}
                    </Badge>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">{med.generalPurpose}</p>

                  <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 space-y-1">
                    <span className="text-[11px] font-bold text-amber-900 uppercase">Key Precautions</span>
                    <ul className="space-y-1 text-xs text-amber-900">
                      {med.commonPrecautions.map((p, i) => (
                        <li key={i}>• {p}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-slate-600">
                    <div>
                      <span className="font-bold text-slate-700 block">Possible Side Effects:</span>
                      <span>{med.possibleSideEffects.join('; ')}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700 block">Storage:</span>
                      <span>{med.storageInfo}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Reviewed: {med.lastReviewedDate}</span>
                    <a
                      href={med.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-brand-700 font-semibold hover:underline"
                    >
                      {med.sourceName} <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FIRST AID PROTOCOLS */}
      {activeTab === 'firstaid' && (
        <div className="space-y-6">
          <Alert
            type="emergency"
            title="For Active Life-Threatening Emergencies"
            message="Dial 112 (National Emergency) or 108 (Ambulance) immediately while initiating safe first-aid steps below."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {firstAid.map((fa) => (
              <Card key={fa.id} className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge variant={fa.urgencyLevel === 'critical' ? 'rose' : 'amber'} size="sm">
                      {fa.category}
                    </Badge>
                    <h3 className="font-bold text-lg text-slate-900 mt-1">{fa.title}</h3>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{fa.summary}</p>

                <div className="p-4 rounded-xl bg-mint-50/70 border border-mint-200/80 space-y-2">
                  <h4 className="font-bold text-xs text-mint-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-mint-600" /> DO These Immediate Steps
                  </h4>
                  <ol className="space-y-1.5 text-xs text-slate-700 list-decimal list-inside">
                    {fa.doSteps.map((step, i) => (
                      <li key={i} className="leading-relaxed">{step}</li>
                    ))}
                  </ol>
                </div>

                <div className="p-4 rounded-xl bg-rose-50/80 border border-rose-200/80 space-y-2">
                  <h4 className="font-bold text-xs text-rose-900 flex items-center gap-1.5">
                    <XCircle className="w-4 h-4 text-rose-600" /> DO NOT Do These
                  </h4>
                  <ul className="space-y-1 text-xs text-rose-800">
                    {fa.dontSteps.map((step, i) => (
                      <li key={i}>• {step}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-xl bg-slate-900 text-white text-xs flex items-center justify-between gap-2">
                  <span>{fa.whenToCallEmergency}</span>
                  <a href="tel:112" className="px-2.5 py-1 rounded bg-rose-600 font-bold shrink-0 inline-flex items-center gap-1">
                    <PhoneCall className="w-3 h-3" /> 112
                  </a>
                </div>

                <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1">
                  <span>Reviewed: {fa.lastReviewedDate}</span>
                  <a href={fa.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:underline inline-flex items-center gap-1">
                    {fa.sourceName} <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: FEEDBACK / CORRECTION REPORT */}
      {activeTab === 'feedback' && (
        <Card className="p-6 sm:p-8 max-w-2xl mx-auto space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Report Data Correction or Platform Feedback</h2>
            <p className="text-xs text-slate-500 mt-1">
              Help keep CareConnect accurate. All reports are reviewed in the Administrator Control Panel.
            </p>
          </div>

          {fbResult && (
            <Alert type={fbResult.type === 'success' ? 'success' : 'error'} message={fbResult.text} />
          )}

          <form onSubmit={handleFeedbackSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Report Category</label>
              <select
                value={fbType}
                onChange={(e) => setFbType(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
              >
                <option value="content_correction">Medical / Disease Content Correction</option>
                <option value="facility_correction">Incorrect Hospital / Pharmacy Info</option>
                <option value="bug_report">Technical Bug Report</option>
                <option value="general">General Feedback</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Subject</label>
              <input
                type="text"
                required
                minLength={3}
                placeholder="Brief summary of the correction or feedback"
                value={fbSubject}
                onChange={(e) => setFbSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Detailed Description</label>
              <textarea
                rows={4}
                required
                minLength={10}
                placeholder="Provide specific details, official reference links, or facility corrections..."
                value={fbMessage}
                onChange={(e) => setFbMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <Button type="submit" variant="primary" isLoading={fbSubmitting} className="w-full">
              Submit Report to Moderators
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
};
