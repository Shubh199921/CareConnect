import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldAlert,
  Stethoscope,
  MapPin,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  HeartHandshake,
  UserCheck,
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { Skeleton } from '../components/common/Skeleton';
import { DiseaseInfo } from '@careconnect/shared';
import { api } from '../services/api';

export const DiseaseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [disease, setDisease] = useState<DiseaseInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDisease = async () => {
      setIsLoading(true);
      const res = await api.get<DiseaseInfo>(`/diseases/${id}`);
      if (res.success && res.data) {
        setDisease(res.data);
      }
      setIsLoading(false);
    };
    loadDisease();
  }, [id]);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <Skeleton className="h-12 w-1/2" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (!disease) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Condition Not Found</h2>
        <p className="text-sm text-slate-500">The requested medical condition does not exist in our library.</p>
        <Link to="/library">
          <Button variant="primary">Return to Disease Library</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Disease Library
      </button>

      <Card className="p-6 sm:p-8 space-y-6">
        <div className="space-y-3 pb-6 border-b border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="teal">{disease.category}</Badge>
            <span className="text-xs text-slate-400">
              Last Verified: {disease.lastReviewedDate}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {disease.name}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            {disease.overview}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-500">
            <span className="flex items-center gap-1.5 font-semibold text-brand-800">
              <Stethoscope className="w-4 h-4 text-brand-600" />
              Consult: {disease.consultSpecialist}
            </span>
            <span className="flex items-center gap-1.5 text-slate-500">
              <UserCheck className="w-4 h-4 text-mint-600" />
              {disease.reviewedBy}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/checker">
            <Button size="sm" variant="primary" icon={<Stethoscope className="w-4 h-4" />}>
              Check Symptoms Now
            </Button>
          </Link>
          <Link to="/facilities">
            <Button size="sm" variant="outline" icon={<MapPin className="w-4 h-4" />}>
              Find Nearby Healthcare
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-700" />
              Associated Symptoms
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              {disease.commonSymptoms.map((s, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-brand-700 font-bold">•</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Etiology & Causes
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              {disease.causes.map((c, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-amber-600 font-bold">•</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              Risk Factors
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              {disease.riskFactors.map((rf, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-rose-500 font-bold">•</span>
                  <span>{rf}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-mint-600" />
              Prevention & Hygiene
            </h3>
            <ul className="space-y-2 text-xs text-slate-600">
              {disease.prevention.map((p, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-mint-600 font-bold">•</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200/80 space-y-2">
          <h3 className="font-bold text-sm text-rose-900 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            Warning Signs Requiring Urgent Medical Attention
          </h3>
          <ul className="space-y-1.5 text-xs text-rose-800">
            {disease.warningSigns.map((ws, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="font-bold">⚠️</span>
                <span>{ws}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3 pt-2">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-brand-700" />
            General Care & Supportive Measures
          </h3>
          <ul className="space-y-2 text-xs text-slate-600">
            {disease.generalCare.map((gc, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-mint-600 shrink-0 mt-0.5" />
                <span>{gc}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-6 border-t border-slate-200/80 space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Official Government & Global Health References
          </h4>
          <div className="flex flex-wrap gap-3">
            {disease.references.map((ref, idx) => (
              <a
                key={idx}
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors"
              >
                <span>{ref.sourceName}</span>
                <ExternalLink className="w-3 h-3 text-slate-400" />
              </a>
            ))}
          </div>
        </div>
      </Card>

      <Alert
        type="warning"
        title="Non-Prescription Notice"
        message="CareConnect never generates drug prescriptions or dosages. Consult a registered medical practitioner for testing and prescription treatment."
      />
    </div>
  );
};
