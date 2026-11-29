import React, { useRef, useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Download, 
  MapPin, 
  Stethoscope, 
  HeartHandshake, 
  PhoneCall, 
  RotateCcw, 
  Bookmark, 
  FileText,
  Clock,
  Building2,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Alert } from '../components/common/Alert';
import { AssessmentResult } from '@careconnect/shared';
import { BRAND_CONFIG } from '../constants/branding';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const AssessmentResultPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const reportRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  // Retrieve result from router state
  const result: AssessmentResult | undefined = (location.state as any)?.result;

  if (!result) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">No Assessment Found</h2>
        <p className="text-sm text-slate-500">Please start an evaluation to generate a clinical assessment report.</p>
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
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`CareConnect_Report_${result.id}.pdf`);
    } catch (err) {
      console.error('Error exporting PDF report:', err);
      alert('Unable to generate PDF report automatically. Please use your browser Print feature.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleSaveAssessment = () => {
    setIsSaved(true);
    alert('Assessment report saved to your health history.');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Assessment ID: {result.id}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Preliminary Clinical Assessment Report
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
            Download PDF Report
          </Button>
          <Button
            size="sm"
            variant={isSaved ? 'mint' : 'outline'}
            onClick={handleSaveAssessment}
            icon={<Bookmark className="w-4 h-4" />}
          >
            {isSaved ? 'Saved to Health Records' : 'Save Assessment'}
          </Button>
          <Link to="/checker">
            <Button size="sm" variant="ghost" icon={<RotateCcw className="w-4 h-4" />}>
              New Assessment
            </Button>
          </Link>
        </div>
      </div>

      {/* Emergency Alert Banner (If High-Risk Warning Sign Triggered) */}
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
                Do not attempt self-care or wait for symptoms to subside. Immediately contact emergency services or proceed to the nearest hospital emergency room.
              </p>
            </div>
          }
        />
      )}

      {/* Printable Report Canvas */}
      <div ref={reportRef} className="space-y-6 bg-white p-6 sm:p-10 rounded-2xl border border-slate-200 shadow-soft">
        
        {/* Report Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-700 text-white flex items-center justify-center font-bold">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-slate-900">{BRAND_CONFIG.name} Health Assessment</h2>
              <p className="text-xs text-slate-500">Evaluated: {new Date(result.timestamp).toLocaleString('en-IN')}</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Triage Urgency</span>
            <Badge urgency={result.urgency} size="md">
              {result.urgency.toUpperCase().replace('_', ' ')}
            </Badge>
          </div>
        </div>

        {/* 1. Assessment Summary */}
        <div className="p-4 rounded-xl bg-brand-50/70 border border-brand-200/80 space-y-1">
          <h3 className="font-bold text-xs uppercase tracking-wider text-brand-900">Clinical Evaluation Summary</h3>
          <p className="text-sm text-slate-700 leading-relaxed font-medium">
            {result.summary}
          </p>
        </div>

        {/* 2. User-Submitted Symptoms */}
        <div className="space-y-2">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">
            Reported Symptoms & Parameters
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {result.assessmentInputs.symptoms.map((s) => (
              <div key={s.symptomId} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                <span className="font-semibold text-slate-800">{s.symptomName}</span>
                <span className="text-slate-500 text-[11px]">
                  {s.severity} • {s.durationDays}d • {s.progression}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Possible Health Explanations & Condition Matches */}
        <div className="space-y-3 pt-2">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">
            Possible Health Explanations to Discuss with a Doctor
          </h3>

          {result.possibleConditions.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-50 text-slate-600 text-xs leading-relaxed">
              No single condition met the clinical correlation threshold based on the input combination. A general in-person consultation is advised.
            </div>
          ) : (
            <div className="space-y-3">
              {result.possibleConditions.map((cond) => (
                <div key={cond.diseaseId} className="p-4 rounded-xl border border-slate-200/80 hover:border-brand-300 transition-colors space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-slate-900">{cond.diseaseName}</h4>
                    <span className="text-xs font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-md border border-brand-200">
                      Correlation Match: {cond.matchScore}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{cond.overview}</p>
                  
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 border-t border-slate-100">
                    <span>Recommended Discipline: <strong className="text-slate-700">{cond.recommendedSpecialist}</strong></span>
                    <Link to={`/library/${cond.diseaseId}`} className="text-brand-700 hover:underline flex items-center gap-1 font-semibold">
                      View full condition guide <ChevronRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 4. General Precautions & Care Advice */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h4 className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-mint-600" />
              General Self-Care & Hydration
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

          <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200/80 space-y-2">
            <h4 className="font-bold text-xs text-amber-900 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Warning Signs to Monitor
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

        {/* 5. Recommended Healthcare Specialties & Facility Discovery */}
        <div className="p-5 rounded-xl bg-slate-900 text-white space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Next Recommended Action</span>
              <h4 className="font-bold text-base text-white">Consult an In-Person Medical Specialist</h4>
              <p className="text-xs text-slate-300 mt-0.5">
                Specialists to consider: <strong>{result.recommendedSpecialists.join(', ')}</strong>
              </p>
            </div>

            <Link to="/facilities">
              <Button size="sm" variant="mint" icon={<MapPin className="w-4 h-4" />}>
                Find Nearby Facilities
              </Button>
            </Link>
          </div>
        </div>

        {/* 6. Medical Disclaimer Footer */}
        <div className="pt-4 border-t border-slate-200 text-[11px] text-slate-400 leading-relaxed space-y-1">
          <p>
            <strong className="text-slate-600">Disclaimer:</strong> {result.disclaimer}
          </p>
          <p>
            CareConnect does not provide prescriptions, dosage calculations, or definitive clinical diagnoses. For medical emergencies, call 112 / 108 immediately.
          </p>
        </div>
      </div>
    </div>
  );
};
