import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  User, 
  Stethoscope, 
  Clock, 
  Bookmark, 
  Settings, 
  FileText, 
  Trash2, 
  Download, 
  Building2, 
  ShieldCheck, 
  ArrowRight,
  Plus,
  AlertTriangle,
  PhoneCall,
  Save
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Alert } from '../components/common/Alert';
import { EmptyState } from '../components/common/EmptyState';
import { AssessmentResult } from '@careconnect/shared';
import { api } from '../services/api';

export const UserDashboardPage: React.FC = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'assessments' | 'profile' | 'saved'>('assessments');
  const [assessments, setAssessments] = useState<AssessmentResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Profile Edit State
  const [fullName, setFullName] = useState<string>(user?.fullName || '');
  const [age, setAge] = useState<number>(user?.age || 28);
  const [gender, setGender] = useState<string>(user?.gender || 'prefer_not_to_say');
  const [city, setCity] = useState<string>(user?.city || 'Pune');
  const [bloodGroup, setBloodGroup] = useState<string>(user?.bloodGroup || 'B+');
  const [emergencyName, setEmergencyName] = useState<string>(user?.emergencyContactName || '');
  const [emergencyPhone, setEmergencyPhone] = useState<string>(user?.emergencyContactPhone || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState<boolean>(false);
  const [profileMessage, setProfileMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get<AssessmentResult[]>('/assessments/history');
        if (res.success && res.data) {
          setAssessments(res.data);
        }
      } catch (err) {
        console.warn('Unable to load assessment history:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const handleDeleteAssessment = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this assessment record?')) return;
    try {
      const res = await api.delete(`/assessments/${id}`);
      if (res.success) {
        setAssessments((prev) => prev.filter((a) => a.id !== id));
      }
    } catch (err) {
      alert('Unable to delete assessment record.');
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    setProfileMessage(null);

    const res = await updateProfile({
      fullName,
      age,
      gender: gender as any,
      city,
      bloodGroup,
      emergencyContactName: emergencyName,
      emergencyContactPhone: emergencyPhone,
    });

    setIsUpdatingProfile(false);
    if (res.success) {
      setProfileMessage({ type: 'success', text: 'Health profile updated successfully.' });
    } else {
      setProfileMessage({ type: 'error', text: res.message || 'Profile update failed.' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-800 to-brand-700 text-white rounded-3xl p-6 sm:p-8 shadow-elevated flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-brand-100 text-xs font-semibold backdrop-blur-xs mb-1">
            <User className="w-3.5 h-3.5" />
            <span>My Health Dashboard</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {user?.fullName || 'Patient'}
          </h1>
          <p className="text-xs sm:text-sm text-brand-100 max-w-xl leading-relaxed">
            Manage your symptom assessment history, maintain your emergency health profile, and access nearby healthcare facilities.
          </p>
        </div>

        <Link to="/checker">
          <Button size="md" variant="mint" icon={<Stethoscope className="w-4 h-4" />}>
            New Assessment
          </Button>
        </Link>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('assessments')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'assessments'
              ? 'bg-brand-50 text-brand-800 border border-brand-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Clock className="w-4 h-4" />
          Assessment Records ({assessments.length})
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'profile'
              ? 'bg-brand-50 text-brand-800 border border-brand-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Settings className="w-4 h-4" />
          Personal Health Profile
        </button>

        <button
          onClick={() => setActiveTab('saved')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'saved'
              ? 'bg-brand-50 text-brand-800 border border-brand-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          Saved Facilities
        </button>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: Assessment Records */}
      {/* ======================================================== */}
      {activeTab === 'assessments' && (
        <div className="space-y-4">
          {assessments.length === 0 ? (
            <EmptyState
              icon={<Clock className="w-8 h-8" />}
              title="No previous assessments on record"
              description="You have not submitted any symptom assessments yet. Complete a guided triage evaluation to view and export reports."
              actionText="Start Assessment"
              onAction={() => navigate('/checker')}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {assessments.map((item) => (
                <Card key={item.id} variant="default" className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge urgency={item.urgency}>{item.urgency.toUpperCase()}</Badge>
                      <span className="text-xs text-slate-400">
                        {new Date(item.timestamp).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 leading-snug">
                      {item.summary}
                    </h3>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pt-1">
                      <span>Symptoms: <strong>{item.assessmentInputs.symptoms.map((s) => s.symptomName).join(', ')}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => navigate('/checker/results', { state: { result: item } })}
                      className="px-3 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      View Full Report
                    </button>
                    <button
                      onClick={() => handleDeleteAssessment(item.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: Personal Health Profile Form */}
      {/* ======================================================== */}
      {activeTab === 'profile' && (
        <Card className="p-6 sm:p-8 space-y-6 max-w-3xl">
          <div className="pb-4 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">Personal Health & Emergency Information</h2>
            <p className="text-xs text-slate-500">
              Information saved here automatically pre-populates your clinical assessment questionnaires.
            </p>
          </div>

          {profileMessage && (
            <Alert
              type={profileMessage.type === 'success' ? 'success' : 'error'}
              message={profileMessage.text}
            />
          )}

          <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Legal Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Age</label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={age}
                  onChange={(e) => setAge(parseInt(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Biological Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white focus:ring-1 focus:ring-brand-500"
                >
                  <option value="prefer_not_to_say">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Blood Group</label>
                <input
                  type="text"
                  placeholder="e.g. B+, O-, AB+"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Residential City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Emergency Contact Person</label>
                <input
                  type="text"
                  placeholder="e.g. Spouse, Parent, Sibling"
                  value={emergencyName}
                  onChange={(e) => setEmergencyName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-brand-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Emergency Contact Phone Number</label>
                <input
                  type="tel"
                  placeholder="+91 9876543210"
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-brand-500"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <Button type="submit" variant="primary" isLoading={isUpdatingProfile} icon={<Save className="w-4 h-4" />}>
                Save Profile Changes
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* ======================================================== */}
      {/* TAB 3: Saved Healthcare Facilities */}
      {/* ======================================================== */}
      {activeTab === 'saved' && (
        <div className="space-y-4">
          <EmptyState
            icon={<Bookmark className="w-8 h-8" />}
            title="No bookmarked healthcare facilities"
            description="Use the Healthcare Facility Finder map to discover and bookmark nearby emergency rooms, clinics, and pharmacies."
            actionText="Find Facilities"
            onAction={() => navigate('/facilities')}
          />
        </div>
      )}
    </div>
  );
};
