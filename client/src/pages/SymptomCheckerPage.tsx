import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Stethoscope, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Search, 
  Plus, 
  Trash2, 
  Info,
  HeartPulse,
  Clock,
  Sparkles
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Alert } from '../components/common/Alert';
import { SYMPTOM_CATALOG, BODY_AREAS } from '../data/symptomCatalog';
import { UserSymptomInput, AssessmentRequest, AssessmentResult } from '@careconnect/shared';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export const SymptomCheckerPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1: Demographics & Medical History
  const [age, setAge] = useState<number>(user?.age || 28);
  const [gender, setGender] = useState<'male' | 'female' | 'other' | 'prefer_not_to_say'>('prefer_not_to_say');
  const [selectedConditions, setSelectedConditions] = useState<string[]>([]);
  const [allergiesText, setAllergiesText] = useState<string>('');
  const [medicationsText, setMedicationsText] = useState<string>('');

  // Step 2: Symptom Selection
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBodyArea, setSelectedBodyArea] = useState<string>('all');
  const [selectedSymptoms, setSelectedSymptoms] = useState<UserSymptomInput[]>([]);

  // Step 3: Additional Notes
  const [additionalNotes, setAdditionalNotes] = useState<string>('');

  const commonConditions = [
    'Diabetes (Type 1 or 2)',
    'Hypertension (High BP)',
    'Asthma / COPD',
    'Heart Disease',
    'Kidney Disease',
    'Thyroid Disorder',
    'None of the above'
  ];

  const handleConditionToggle = (cond: string) => {
    if (cond === 'None of the above') {
      setSelectedConditions(['None of the above']);
      return;
    }
    const filtered = selectedConditions.filter((c) => c !== 'None of the above');
    if (filtered.includes(cond)) {
      setSelectedConditions(filtered.filter((c) => c !== cond));
    } else {
      setSelectedConditions([...filtered, cond]);
    }
  };

  const handleSymptomToggle = (symptomId: string, symptomName: string) => {
    const existing = selectedSymptoms.find((s) => s.symptomId === symptomId);
    if (existing) {
      setSelectedSymptoms(selectedSymptoms.filter((s) => s.symptomId !== symptomId));
    } else {
      const newInput: UserSymptomInput = {
        symptomId,
        symptomName,
        severity: 'moderate',
        durationDays: 2,
        progression: 'stable',
      };
      setSelectedSymptoms([...selectedSymptoms, newInput]);
    }
  };

  const updateSymptomField = (symptomId: string, field: keyof UserSymptomInput, value: any) => {
    setSelectedSymptoms((prev) =>
      prev.map((s) => (s.symptomId === symptomId ? { ...s, [field]: value } : s))
    );
  };

  const filteredCatalog = SYMPTOM_CATALOG.filter((s) => {
    const matchesArea = selectedBodyArea === 'all' || s.bodyArea === selectedBodyArea;
    const matchesQuery =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesArea && matchesQuery;
  });

  const handleNext = () => {
    setError(null);
    if (currentStep === 1) {
      if (!age || age < 0 || age > 120) {
        setError('Please enter a valid age between 0 and 120.');
        return;
      }
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (selectedSymptoms.length === 0) {
        setError('Please select at least one symptom to proceed.');
        return;
      }
      setCurrentStep(3);
    } else if (currentStep === 3) {
      setCurrentStep(4);
    }
  };

  const handleBack = () => {
    setError(null);
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setError(null);
    setIsSubmitting(true);

    const payload: AssessmentRequest = {
      age,
      gender,
      symptoms: selectedSymptoms,
      preExistingConditions: selectedConditions,
      allergies: allergiesText ? allergiesText.split(',').map((a) => a.trim()) : [],
      currentMedications: medicationsText ? medicationsText.split(',').map((m) => m.trim()) : [],
      additionalNotes,
    };

    try {
      const res = await api.post<AssessmentResult>('/assessments/submit', payload);
      setIsSubmitting(false);

      if (res.success && res.data) {
        // Navigate to result view passing the result object
        navigate('/checker/results', { state: { result: res.data } });
      } else {
        setError(res.message || 'Unable to complete clinical evaluation. Please try again.');
      }
    } catch (err: any) {
      setIsSubmitting(false);
      setError(err.message || 'Network error connecting to assessment engine.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <Badge variant="teal">CareConnect Guided Triage</Badge>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Symptom Assessment Questionnaire
        </h1>
        <p className="text-sm text-slate-500 max-w-xl mx-auto">
          Answer a few structured questions to receive transparent preliminary clinical insights and verified facility guidance.
        </p>
      </div>

      {/* Stepper Bar */}
      <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-2xl mx-auto">
        {[
          { step: 1, label: 'Profile' },
          { step: 2, label: 'Symptoms' },
          { step: 3, label: 'Severity' },
          { step: 4, label: 'Review' },
        ].map((item) => (
          <div key={item.step} className="text-center">
            <div
              className={`h-2 rounded-full mb-2 transition-all ${
                currentStep >= item.step ? 'bg-brand-700' : 'bg-slate-200'
              }`}
            />
            <span
              className={`text-[11px] font-bold ${
                currentStep === item.step
                  ? 'text-brand-800'
                  : currentStep > item.step
                  ? 'text-slate-700'
                  : 'text-slate-400'
              }`}
            >
              Step {item.step}: {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Always-visible Non-Diagnostic Advisory */}
      <Alert
        type="info"
        message="This symptom evaluation is not a diagnosis. If experiencing severe chest pain, sudden difficulty breathing, or stroke symptoms, please call 112 immediately."
      />

      {error && (
        <Alert type="error" title="Action Required" message={error} />
      )}

      {/* ======================================================== */}
      {/* STEP 1: Demographics & Medical History */}
      {/* ======================================================== */}
      {currentStep === 1 && (
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="pb-4 border-b border-slate-100">
            <h2 className="text-xl font-bold text-slate-900">Step 1: Patient Profile & Health Context</h2>
            <p className="text-xs text-slate-500">Age and pre-existing conditions help determine vulnerability and triage urgency.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="age-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Age (in years) *
              </label>
              <input
                id="age-input"
                type="number"
                min="0"
                max="120"
                value={age}
                onChange={(e) => setAge(parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Biological Sex / Gender (Optional)
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 bg-white"
              >
                <option value="prefer_not_to_say">Prefer not to say</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Known Pre-existing Medical Conditions (Select all that apply)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {commonConditions.map((cond) => {
                const isSelected = selectedConditions.includes(cond);
                return (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => handleConditionToggle(cond)}
                    className={`p-3 rounded-xl border text-left text-xs font-medium flex items-center justify-between transition-all ${
                      isSelected
                        ? 'bg-brand-50 border-brand-500 text-brand-900 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{cond}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-brand-700" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Known Drug / Food Allergies (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Penicillin, Peanuts, Sulfa"
                value={allergiesText}
                onChange={(e) => setAllergiesText(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Current Daily Medications (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Metformin, Amlodipine"
                value={medicationsText}
                onChange={(e) => setMedicationsText(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <Button variant="primary" onClick={handleNext} icon={<ArrowRight className="w-4 h-4" />}>
              Proceed to Symptom Selection
            </Button>
          </div>
        </Card>
      )}

      {/* ======================================================== */}
      {/* STEP 2: Symptom Selection & Body Filter */}
      {/* ======================================================== */}
      {currentStep === 2 && (
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Step 2: What symptoms are you experiencing?</h2>
              <p className="text-xs text-slate-500">Filter by body region or search directly. Selected: {selectedSymptoms.length}</p>
            </div>
            {selectedSymptoms.length > 0 && (
              <Badge variant="teal">{selectedSymptoms.length} Selected</Badge>
            )}
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search symptom by name (e.g. cough, fever, chest pain, rash)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          {/* Body Area Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {BODY_AREAS.map((area) => (
              <button
                key={area.id}
                type="button"
                onClick={() => setSelectedBodyArea(area.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedBodyArea === area.id
                    ? 'bg-brand-700 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {area.label}
              </button>
            ))}
          </div>

          {/* Selected Symptoms Pills Bar */}
          {selectedSymptoms.length > 0 && (
            <div className="p-3 rounded-xl bg-brand-50/70 border border-brand-200/60 space-y-1.5">
              <span className="text-[11px] font-bold text-brand-900 uppercase tracking-wider block">
                Selected Symptoms ({selectedSymptoms.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {selectedSymptoms.map((s) => (
                  <span
                    key={s.symptomId}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-brand-300 text-brand-900 text-xs font-semibold shadow-2xs"
                  >
                    <span>{s.symptomName}</span>
                    <button
                      type="button"
                      onClick={() => handleSymptomToggle(s.symptomId, s.symptomName)}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Symptom Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[360px] overflow-y-auto pr-1">
            {filteredCatalog.map((symptom) => {
              const isSelected = selectedSymptoms.some((s) => s.symptomId === symptom.id);
              return (
                <div
                  key={symptom.id}
                  onClick={() => handleSymptomToggle(symptom.id, symptom.name)}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-brand-50 border-brand-500 shadow-xs ring-1 ring-brand-500'
                      : symptom.isRedFlag
                      ? 'bg-rose-50/40 border-rose-200 hover:bg-rose-50'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-xs text-slate-900">{symptom.name}</h4>
                      {symptom.isRedFlag ? (
                        <span className="px-1.5 py-0.5 rounded text-[10px] bg-rose-600 text-white font-bold shrink-0">
                          Red Flag
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">
                          {symptom.bodyArea}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{symptom.description}</p>
                  </div>
                  <div className="pt-2 text-right">
                    <span
                      className={`text-[11px] font-bold ${
                        isSelected ? 'text-brand-700' : 'text-slate-400'
                      }`}
                    >
                      {isSelected ? '✓ Selected' : '+ Select'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 flex items-center justify-between border-t border-slate-100">
            <Button variant="outline" onClick={handleBack} icon={<ArrowLeft className="w-4 h-4" />}>
              Back
            </Button>
            <Button variant="primary" onClick={handleNext} icon={<ArrowRight className="w-4 h-4" />}>
              Specify Severity & Duration ({selectedSymptoms.length})
            </Button>
          </div>
        </Card>
      )}

      {/* ======================================================== */}
      {/* STEP 3: Severity, Duration & Progression */}
      {/* ======================================================== */}
      {currentStep === 3 && (
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="pb-4 border-b border-slate-100">
            <h2 className="text-xl font-bold text-slate-900">Step 3: Symptom Duration & Progression</h2>
            <p className="text-xs text-slate-500">Provide details for each reported symptom to fine-tune clinical accuracy.</p>
          </div>

          <div className="space-y-4">
            {selectedSymptoms.map((symptom, idx) => (
              <div key={symptom.symptomId} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-brand-700 text-white text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <h3 className="font-bold text-sm text-slate-900">{symptom.symptomName}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSymptomToggle(symptom.symptomId, symptom.symptomName)}
                    className="text-xs text-rose-600 hover:underline flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Severity */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Severity
                    </label>
                    <select
                      value={symptom.severity}
                      onChange={(e) => updateSymptomField(symptom.symptomId, 'severity', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                    >
                      <option value="mild">Mild (Noticeable but does not restrict normal activity)</option>
                      <option value="moderate">Moderate (Interferes with work or daily routines)</option>
                      <option value="severe">Severe (Incapacitating or deeply distressing)</option>
                    </select>
                  </div>

                  {/* Duration in Days */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Duration (Days)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="180"
                      value={symptom.durationDays}
                      onChange={(e) => updateSymptomField(symptom.symptomId, 'durationDays', parseInt(e.target.value) || 1)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                    />
                  </div>

                  {/* Progression */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      Progression Trend
                    </label>
                    <select
                      value={symptom.progression}
                      onChange={(e) => updateSymptomField(symptom.symptomId, 'progression', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                    >
                      <option value="improving">Improving over time</option>
                      <option value="stable">Stable / Unchanged</option>
                      <option value="worsening">Actively worsening</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Additional Observations or Triggers (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Cough worsens after lying flat, or fever spikes every evening..."
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="pt-4 flex items-center justify-between border-t border-slate-100">
            <Button variant="outline" onClick={handleBack} icon={<ArrowLeft className="w-4 h-4" />}>
              Back
            </Button>
            <Button variant="primary" onClick={handleNext} icon={<ArrowRight className="w-4 h-4" />}>
              Review Assessment Summary
            </Button>
          </div>
        </Card>
      )}

      {/* ======================================================== */}
      {/* STEP 4: Review & Final Submission */}
      {/* ======================================================== */}
      {currentStep === 4 && (
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="pb-4 border-b border-slate-100">
            <h2 className="text-xl font-bold text-slate-900">Step 4: Review Your Health Submission</h2>
            <p className="text-xs text-slate-500">Confirm all details before running the clinical assessment engine.</p>
          </div>

          <div className="space-y-4 text-xs">
            {/* Demographics Review */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="font-bold text-slate-900">Patient Demographics & History:</span>
              <p className="text-slate-600">
                Age: <strong>{age} years</strong> | Gender: <strong>{gender}</strong>
              </p>
              <p className="text-slate-600">
                Pre-existing: <strong>{selectedConditions.length > 0 ? selectedConditions.join(', ') : 'None specified'}</strong>
              </p>
            </div>

            {/* Symptoms Review */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <span className="font-bold text-slate-900">Symptoms to Evaluate ({selectedSymptoms.length}):</span>
              <ul className="space-y-1.5">
                {selectedSymptoms.map((s) => (
                  <li key={s.symptomId} className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200">
                    <span className="font-semibold text-slate-800">{s.symptomName}</span>
                    <span className="text-slate-500">
                      Severity: <strong>{s.severity}</strong> | {s.durationDays} days | Trend: {s.progression}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Final Legal Consent */}
          <div className="p-4 rounded-xl bg-brand-50/70 border border-brand-200 text-xs text-brand-900 leading-relaxed">
            By clicking <strong>"Generate Clinical Assessment"</strong>, you acknowledge that CareConnect provides preliminary educational insights and triage recommendations. It is not an automated medical diagnostic tool and does not provide prescription medications.
          </div>

          <div className="pt-4 flex items-center justify-between border-t border-slate-100">
            <Button variant="outline" onClick={handleBack} icon={<ArrowLeft className="w-4 h-4" />}>
              Back to Edit
            </Button>
            <Button
              variant="mint"
              onClick={handleSubmit}
              isLoading={isSubmitting}
              icon={<HeartPulse className="w-5 h-5" />}
            >
              Generate Clinical Assessment
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
