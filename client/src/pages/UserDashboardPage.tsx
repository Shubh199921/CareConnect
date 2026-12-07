import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Stethoscope,
  Clock,
  Bookmark,
  Settings,
  FileText,
  Trash2,
  Save,
  KeyRound,
  AlertTriangle,
  MapPin,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Alert } from '../components/common/Alert';
import { EmptyState } from '../components/common/EmptyState';
import { Skeleton } from '../components/common/Skeleton';
import { AssessmentResult, HealthcareFacility } from '@careconnect/shared';
import { api } from '../services/api';

export const UserDashboardPage: React.FC = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'assessments' | 'profile' | 'saved' | 'security'>('assessments');
  const [assessments, setAssessments] = useState<AssessmentResult[]>([]);
  const [savedFacilities, setSavedFacilities] = useState<HealthcareFacility[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Profile Edit State
  const [fullName, setFullName] = useState<string>('');
  const [age, setAge] = useState<number>(28);
  const [gender, setGender] = useState<string>('prefer_not_to_say');
  const [city, setCity] = useState<string>('');
  const [bloodGroup, setBloodGroup] = useState<string>('');
  const [emergencyName, setEmergencyName] = useState<string>('');
  const [emergencyPhone, setEmergencyPhone] = useState<string>('');
  const [allergiesText, setAllergiesText] = useState<string>('');
  const [medsText, setMedsText] = useState<string>('');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState<boolean>(false);
  const [profileMessage, setProfileMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMessage, setPwMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isChangingPw, setIsChangingPw] = useState(false);

  // Sync profile form when user loads asynchronously
  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setAge(user.age || 28);
      setGender(user.gender || 'prefer_not_to_say');
      setCity(user.city || '');
      setBloodGroup(user.bloodGroup || '');
      setEmergencyName(user.emergencyContactName || '');
      setEmergencyPhone(user.emergencyContactPhone || '');
      setAllergiesText((user.allergies || []).join(', '));
      setMedsText((user.currentMedications || []).join(', '));
    }
  }, [user]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      const [histRes, savedRes] = await Promise.all([
        api.get<AssessmentResult[]>('/assessments/history'),
        api.get<HealthcareFacility[]>('/users/saved-facilities'),
      ]);
      if (histRes.success && Array.isArray(histRes.data)) setAssessments(histRes.data);
      if (savedRes.success && Array.isArray(savedRes.data)) setSavedFacilities(savedRes.data);
      setIsLoading(false);
    };
    fetchDashboardData();
  }, []);

  const profileCompletion = useMemo(() => {
    const fields = [fullName, age, city, bloodGroup, emergencyName, emergencyPhone];
    const filled = fields.filter((f) => f !== undefined && f !== null && String(f).trim() !== '').length;
    return Math.round((filled / fields.length) * 100);
  }, [fullName, age, city, bloodGroup, emergencyName, emergencyPhone]);

  const chartData = useMemo(() => {
    const counts = { emergency: 0, urgent: 0, routine: 0, self_care: 0 };
    assessments.forEach((a) => {
      if (a.urgency in counts) counts[a.urgency]++;
    });
    return [
      { name: 'Self Care', count: counts.self_care, color: '#10b981' },
      { name: 'Routine', count: counts.routine, color: '#0284c7' },
      { name: 'Urgent', count: counts.urgent, color: '#f59e0b' },
      { name: 'Emergency', count: counts.emergency, color: '#e11d48' },
    ];
  }, [assessments]);

  const handleDeleteAssessment = async (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this assessment record?')) return;
    const res = await api.delete(`/assessments/${id}`);
    if (res.success) {
      setAssessments((prev) => prev.filter((a) => a.id !== id));
    } else {
      alert(res.message || 'Unable to delete assessment record.');
    }
  };

  const handleUnsaveFacility = async (facilityId: string) => {
    const res = await api.delete(`/users/saved-facilities/${facilityId}`);
    if (res.success) {
      setSavedFacilities((prev) => prev.filter((f) => f.id !== facilityId));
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
      allergies: allergiesText ? allergiesText.split(',').map((s) => s.trim()).filter(Boolean) : [],
      currentMedications: medsText ? medsText.split(',').map((s) => s.trim()).filter(Boolean) : [],
    });

    setIsUpdatingProfile(false);
    if (res.success) {
      setProfileMessage({ type: 'success', text: 'Health profile saved to PostgreSQL successfully.' });
    } else {
      setProfileMessage({ type: 'error', text: res.message || 'Profile update failed.' });
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsChangingPw(true);
    setPwMessage(null);
    const res = await api.post('/auth/change-password', { currentPassword, newPassword });
    setIsChangingPw(false);
    if (res.success) {
      setPwMessage({ type: 'success', text: res.message || 'Password updated.' });
      setCurrentPassword('');
      setNewPassword('');
    } else {
      setPwMessage({ type: 'error', text: res.message || 'Unable to change password.' });
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('WARNING: This permanently deletes your CareConnect account, assessment history, and saved facilities. Continue?')) {
      return;
    }
    const res = await api.delete('/users/account');
    if (res.success) {
      logout();
      navigate('/');
    } else {
      alert(res.message || 'Failed to delete account.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-800 to-brand-700 text-white rounded-3xl p-6 sm:p-8 shadow-elevated flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-brand-100 text-xs font-semibold">
            <User className="w-3.5 h-3.5" />
            <span>My Health Dashboard • Profile {profileCompletion}% Complete</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome, {user?.fullName || 'Patient'}
          </h1>
          <div className="w-56 h-2 rounded-full bg-brand-950/40 overflow-hidden">
            <div className="h-full bg-mint-400 transition-all" style={{ width: `${profileCompletion}%` }} />
          </div>
        </div>

        <Link to="/checker">
          <Button size="md" variant="mint" icon={<Stethoscope className="w-4 h-4" />}>
            New Assessment
          </Button>
        </Link>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('assessments')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'assessments' ? 'bg-brand-50 text-brand-800 border border-brand-200' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Clock className="w-4 h-4" />
          Assessment History ({assessments.length})
        </button>

        <button
          onClick={() => setActiveTab('saved')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'saved' ? 'bg-brand-50 text-brand-800 border border-brand-200' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          Saved Facilities ({savedFacilities.length})
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'profile' ? 'bg-brand-50 text-brand-800 border border-brand-200' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Settings className="w-4 h-4" />
          Health Profile
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'security' ? 'bg-brand-50 text-brand-800 border border-brand-200' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          Account & Privacy
        </button>
      </div>

      {/* TAB 1: ASSESSMENTS + RECHARTS TREND */}
      {activeTab === 'assessments' && (
        <div className="space-y-6">
          {assessments.length > 0 && (
            <Card className="p-5">
              <h3 className="font-bold text-sm text-slate-900 mb-3">Your Assessment Urgency Distribution</h3>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                      {chartData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {isLoading ? (
            <Skeleton className="h-28 w-full rounded-2xl" count={3} />
          ) : assessments.length === 0 ? (
            <EmptyState
              icon={<Clock className="w-8 h-8" />}
              title="No previous assessments on record"
              description="Complete a guided symptom evaluation to track your health history and export OPD PDF reports."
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
                    <h3 className="font-bold text-sm text-slate-900 leading-snug">{item.summary}</h3>
                    <p className="text-xs text-slate-500">
                      Symptoms: <strong>{item.assessmentInputs.symptoms.map((s) => s.symptomName).join(', ')}</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => navigate('/checker/results', { state: { result: item } })}
                      className="px-3 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Open Report
                    </button>
                    <button
                      onClick={() => handleDeleteAssessment(item.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete assessment"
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

      {/* TAB 2: SAVED FACILITIES */}
      {activeTab === 'saved' && (
        <div className="space-y-4">
          {savedFacilities.length === 0 ? (
            <EmptyState
              icon={<Bookmark className="w-8 h-8" />}
              title="No bookmarked healthcare facilities"
              description="Open the Healthcare Facility Finder map, click any hospital, clinic, or pharmacy, and click 'Save Facility'."
              actionText="Find Facilities"
              onAction={() => navigate('/facilities')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedFacilities.map((fac) => (
                <Card key={fac.id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge variant="teal" size="sm">{fac.type.toUpperCase()}</Badge>
                      <h3 className="font-bold text-sm text-slate-900 mt-1">{fac.name}</h3>
                    </div>
                    <button
                      onClick={() => handleUnsaveFacility(fac.id)}
                      className="text-xs text-rose-600 hover:underline font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                  <p className="text-xs text-slate-500">{fac.address}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                    <span className="text-slate-500">{fac.phoneNumber || fac.city}</span>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${fac.coordinates.lat},${fac.coordinates.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-brand-700 hover:underline inline-flex items-center gap-1"
                    >
                      <MapPin className="w-3.5 h-3.5" /> Directions
                    </a>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PROFILE */}
      {activeTab === 'profile' && (
        <Card className="p-6 sm:p-8 space-y-6 max-w-3xl">
          <div className="pb-4 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">Personal Health & Emergency Profile</h2>
            <p className="text-xs text-slate-500">Saved allergies and medications automatically pre-fill your symptom assessments.</p>
          </div>

          {profileMessage && (
            <Alert type={profileMessage.type === 'success' ? 'success' : 'error'} message={profileMessage.text} />
          )}

          <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Age</label>
                <input type="number" min="0" max="120" value={age} onChange={(e) => setAge(parseInt(e.target.value) || 0)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Gender</label>
                <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white">
                  <option value="prefer_not_to_say">Prefer not to say</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Blood Group</label>
                <input type="text" placeholder="e.g. B+, O+" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">City</label>
                <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Emergency Contact Name</label>
                <input type="text" value={emergencyName} onChange={(e) => setEmergencyName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs" />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Emergency Contact Phone</label>
                <input type="tel" value={emergencyPhone} onChange={(e) => setEmergencyPhone(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Known Allergies (comma-separated)</label>
                <input type="text" placeholder="e.g. Penicillin" value={allergiesText} onChange={(e) => setAllergiesText(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Current Medications (comma-separated)</label>
                <input type="text" placeholder="e.g. Metformin" value={medsText} onChange={(e) => setMedsText(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs" />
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

      {/* TAB 4: ACCOUNT SECURITY & DELETE ACCOUNT */}
      {activeTab === 'security' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-6 space-y-4">
            <h3 className="font-bold text-base text-slate-900">Change Password</h3>
            {pwMessage && <Alert type={pwMessage.type === 'success' ? 'success' : 'error'} message={pwMessage.text} />}
            <form onSubmit={handlePasswordChange} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Current Password</label>
                <input type="password" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">New Password (min 8 chars)</label>
                <input type="password" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200" />
              </div>
              <Button type="submit" variant="primary" isLoading={isChangingPw}>
                Update Password
              </Button>
            </form>
          </Card>

          <Card className="p-6 space-y-4 border-rose-200 bg-rose-50/30">
            <div className="flex items-center gap-2 text-rose-700 font-bold text-base">
              <AlertTriangle className="w-5 h-5" />
              <h3>Delete Account & Health Data</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Per CareConnect’s data minimization and privacy policy, you may permanently delete your account, profile, saved facilities, and all stored symptom assessment records at any time.
            </p>
            <Button variant="danger" size="sm" onClick={handleDeleteAccount}>
              Permanently Delete My Account
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
};
