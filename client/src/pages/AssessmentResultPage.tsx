import React, { useRef, useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Download,
  MapPin,
  Stethoscope,
  RotateCcw,
  Bookmark,
  ChevronRight,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { Alert } from '../components/common/Alert';
import { AssessmentResult } from '@careconnect/shared';
import { BRAND_CONFIG } from '../constants/branding';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const AssessmentResultPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const reportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState<boolean>(isAuthenticated);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const result: AssessmentResult | undefined = (location.state as any)?.result;

  if (!result) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">No Assessment Found</h2>
        <p className="text-sm text-slate-500">Please complete the symptom questionnaire to generate a clinical triage report.</p>
        <Link to="/checker">
          <Button variant="primary">Start Symptom Assessment</Button>
        </Link>
      </div>
    );
  }

  const handleDownloadPDF = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);

    try {
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgHeight = (canvas.height * pageWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, pageWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pageWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`CareConnect_OPD_Report_${result.id.slice(0, 12)}.pdf`);
    } catch (err) {
      console.error('Error exporting PDF report:', err);
      window.print();
    } finally {
      setIsExporting(false);
    }
  };

  const handleSaveAssessment = async () => {
    if (!isAuthenticated) {
      if (window.confirm('Please sign in to save this assessment permanently to your health dashboard. Go to Sign In?')) {
        navigate('/login');
      }
      return;
    }
    setIsSaving(true);
    const res = await api.post(`/assessments/${result.id}/claim`, {});
    setIsSaving(false);
    if (res.success) {
      setIsSaved(true);
    } else {
      alert(res.message || 'Unable to save assessment.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Report Reference: {result.id}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Preliminary Clinical Triage Report
          </h1>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            size="sm"
            variant="outline"
            onClick={handleDownloadPDF}
            isLoading={isExporting}
            icon={<Download className="w-4 h-4" />}
          >
            Download OPD PDF
          </Button>
          <Button
            size="sm"
            variant={isSaved ? 'mint' : 'outline'}
            onClick={handleSaveAssessment}
            isLoading={isSaving}
            icon={<Bookmark className="w-4 h-4" />}
          >
            {isSaved ? 'Saved in Health Records' : 'Save to Account'}
          </Button>
          <Link to="/checker">
            <Button size="sm" variant="ghost" icon={<RotateCcw className="w-4 h-4" />}>
              New Assessment
            </Button>
          </Link>
        </div>
      </div>

      {/* Emergency Alert */}
      {result.isEmergency && (
        <Alert
          type="emergency"
          title="URGENT MEDICAL ESCALATION: EMERGENCY CARE REQUIRED"
          message={
            <div>
              <p className="font-semibold mb-2">
                {result.emergencyReason || 'Critical red-flag symptoms detected.'}
              </p>
              <p className="text-xs text-rose-100">
                Do not delay with home remedies. Immediately call National Emergency 112 / Ambulance 108 or go to the nearest emergency hospital.
              </p>
            </div>
          }
        />
      )}

      {/* Printable Report */}
      <div ref={reportRef} className="space-y-6 bg-white p-6 sm:p-10 rounded-2xl border border-slate-200 shadow-soft">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-700 text-white flex items-center justify-center font-bold">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-slate-900">{BRAND_CONFIG.name} Pre-Consultation Summary</h2>
              <p className="text-xs text-slate-500">
                Evaluated: {new Date(result.timestamp).toLocaleString('en-IN')} • Age: {result.assessmentInputs.age}y
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Triage Urgency</span>
            <Badge urgency={result.urgency} size="md">
              {result.urgency.toUpperCase().replace('_', ' ')}
            </Badge>
          </div>
        </div>

        {/* Summary */}
        <div className="p-4 rounded-xl bg-brand-50/70 border border-brand-200/80 space-y-1">
          <h3 className="font-bold text-xs uppercase tracking-wider text-brand-900">Clinical Evaluation Summary</h3>
          <p className="text-sm text-slate-700 leading-relaxed font-medium">{result.summary}</p>
        </div>

        {/* Active Safety Warnings (Medication / Comorbidity / Allergy / NTEP) */}
        {result.safetyWarnings && result.safetyWarnings.length > 0 && (
          <div className="space-y-2.5">
            <h3 className="font-bold text-xs uppercase tracking-wider text-rose-600">
              Active Clinical & Medication Safety Alerts
            </h3>
            {result.safetyWarnings.map((warn, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-xl border text-xs space-y-1 ${
                  warn.severity === 'critical'
                    ? 'bg-rose-50 border-rose-300 text-rose-900'
                    : 'bg-amber-50 border-amber-300 text-amber-900'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    {warn.title}
                  </span>
                  <span className="text-[10px] font-semibold opacity-80">{warn.source}</span>
                </div>
                <p className="leading-relaxed">{warn.message}</p>
              </div>
            ))}
          </div>
        )}

        {/* User-Submitted Symptoms */}
        <div className="space-y-2">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">
            Reported Symptoms & Parameters
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {result.assessmentInputs.symptoms.map((s) => (
              <div key={s.symptomId} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-800">{s.symptomName}</span>
                <span className="text-slate-500 text-[11px] shrink-0">
                  {s.severity} • {s.durationDays}d • {s.progression}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Possible Health Conditions (Only shown when NOT emergency) */}
        {!result.isEmergency && (
          <div className="space-y-3 pt-2">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">
              Documented Condition Patterns to Discuss with Your Doctor (Non-Diagnostic)
            </h3>

            {result.possibleConditions.length === 0 ? (
              <div className="p-4 rounded-xl bg-slate-50 text-slate-600 text-xs leading-relaxed">
                Your symptoms did not strongly match a single pattern in our matrix. An in-person examination by a General Physician is recommended.
              </div>
            ) : (
              <div className="space-y-3">
                {result.possibleConditions.map((cond) => (
                  <div key={cond.diseaseId} className="p-4 rounded-xl border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-sm text-slate-900">{cond.diseaseName}</h4>
                      <span className="text-xs font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md border border-brand-200 shrink-0">
                        Rule Match: {cond.matchScore}%
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{cond.overview}</p>
                    <p className="text-[11px] text-slate-500">
                      Matched indicators: <strong>{cond.matchedSymptoms.join(', ')}</strong>
                    </p>
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 border-t border-slate-100">
                      <span>Recommended Specialist: <strong className="text-slate-700">{cond.recommendedSpecialist}</strong></span>
                      <Link to={`/library/${cond.diseaseId}`} className="text-brand-700 hover:underline flex items-center gap-1 font-semibold">
                        View official condition guide <ChevronRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Precautions & Warning Signs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {!result.isEmergency && result.generalPrecautions.length > 0 && (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <h4 className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-mint-600" />
                General Supportive Precautions
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {result.generalPrecautions.map((p, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-mint-600 font-bold">•</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className={`p-4 rounded-xl bg-amber-50/80 border border-amber-200/80 space-y-2 ${result.isEmergency ? 'sm:col-span-2' : ''}`}>
            <h4 className="font-bold text-xs text-amber-900 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Warning Signs Requiring Urgent Evaluation
            </h4>
            <ul className="space-y-1.5 text-xs text-amber-800">
              {result.warningSignsToMonitor.map((w, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="text-amber-600 font-bold">•</span>
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Next Action Banner */}
        <div className="p-5 rounded-xl bg-slate-900 text-white space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Next Recommended Step</span>
              <h4 className="font-bold text-base text-white">Find Nearby Verified Healthcare</h4>
              <p className="text-xs text-slate-300 mt-0.5">
                Recommended Specialists: <strong>{result.recommendedSpecialists.join(', ')}</strong>
              </p>
            </div>

            <Link to="/facilities">
              <Button size="sm" variant="mint" icon={<MapPin className="w-4 h-4" />}>
                Open Live Facility Map
              </Button>
            </Link>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 text-[11px] text-slate-400 leading-relaxed space-y-1">
          <p><strong className="text-slate-600">Disclaimer:</strong> {result.disclaimer}</p>
        </div>
      </div>
    </div>
  );
};
