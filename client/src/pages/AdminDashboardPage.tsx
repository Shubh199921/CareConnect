import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  Building2,
  BookOpen,
  Activity,
  CheckCircle2,
  Plus,
  Lock,
  Trash2,
  MessageSquare,
  FileText,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { Skeleton } from '../components/common/Skeleton';
import { HealthcareFacility, DiseaseInfo, FeedbackReportItem } from '@careconnect/shared';
import { api } from '../services/api';

interface AdminStats {
  totalUsers: number;
  totalAssessments: number;
  totalFacilities: number;
  verifiedFacilities: number;
  totalDiseases: number;
  totalDoctors: number;
  totalArticles: number;
  pendingFeedback: number;
  urgencyBreakdown: { urgency: string; count: number }[];
}

export const AdminDashboardPage: React.FC = () => {
  const { user, isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'facilities' | 'diseases' | 'doctors' | 'users' | 'feedback' | 'audit'>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [facilities, setFacilities] = useState<HealthcareFacility[]>([]);
  const [diseases, setDiseases] = useState<DiseaseInfo[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackReportItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Add Facility Modal
  const [isAddFacilityOpen, setIsAddFacilityOpen] = useState(false);
  const [newFacName, setNewFacName] = useState('');
  const [newFacType, setNewFacType] = useState<'hospital' | 'clinic' | 'pharmacy' | 'diagnostic_center'>('hospital');
  const [newFacAddress, setNewFacAddress] = useState('');
  const [newFacCity, setNewFacCity] = useState('Pune');
  const [newFacState, setNewFacState] = useState('Maharashtra');
  const [newFacPincode, setNewFacPincode] = useState('');
  const [newFacLat, setNewFacLat] = useState('18.5204');
  const [newFacLng, setNewFacLng] = useState('73.8567');
  const [newFacPhone, setNewFacPhone] = useState('');
  const [newFacEmergency, setNewFacEmergency] = useState('');
  const [newFacServices, setNewFacServices] = useState('');

  // Add Doctor Modal
  const [isAddDoctorOpen, setIsAddDoctorOpen] = useState(false);
  const [docName, setDocName] = useState('');
  const [docSpec, setDocSpec] = useState('');
  const [docQual, setDocQual] = useState('');
  const [docExp, setDocExp] = useState('5');
  const [docFacility, setDocFacility] = useState('');
  const [docCity, setDocCity] = useState('');
  const [docReg, setDocReg] = useState('');

  const loadAdminData = async () => {
    setIsLoading(true);
    const [statsRes, facRes, disRes, usersRes, fbRes, auditRes] = await Promise.all([
      api.get<AdminStats>('/admin/stats'),
      api.get<HealthcareFacility[]>('/facilities?includeOsm=false'),
      api.get<DiseaseInfo[]>('/diseases'),
      api.get<any[]>('/admin/users'),
      api.get<FeedbackReportItem[]>('/admin/feedback'),
      api.get<any[]>('/admin/audit-logs'),
    ]);
    if (statsRes.success && statsRes.data) setStats(statsRes.data);
    if (facRes.success && Array.isArray(facRes.data)) setFacilities(facRes.data);
    if (disRes.success && Array.isArray(disRes.data)) setDiseases(disRes.data);
    if (usersRes.success && Array.isArray(usersRes.data)) setUsersList(usersRes.data);
    if (fbRes.success && Array.isArray(fbRes.data)) setFeedbackList(fbRes.data);
    if (auditRes.success && Array.isArray(auditRes.data)) setAuditLogs(auditRes.data);
    setIsLoading(false);
  };

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin]);

  const handleVerifyFacility = async (id: string) => {
    const res = await api.patch(`/admin/facilities/${id}/verify`);
    if (res.success) {
      await loadAdminData();
    }
  };

  const handleDeleteFacility = async (id: string) => {
    if (!window.confirm('Remove this facility listing from the database?')) return;
    const res = await api.delete(`/admin/facilities/${id}`);
    if (res.success) {
      await loadAdminData();
    }
  };

  const handleToggleUser = async (id: string) => {
    const res = await api.patch(`/admin/users/${id}/toggle-status`);
    if (res.success) {
      await loadAdminData();
    } else {
      alert(res.message || 'Action failed');
    }
  };

  const handleResolveFeedback = async (id: string) => {
    const res = await api.patch(`/admin/feedback/${id}`, {
      status: 'RESOLVED',
      resolution: 'Verified & processed by Admin',
    });
    if (res.success) {
      await loadAdminData();
    }
  };

  const handleAddFacilitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.post('/admin/facilities', {
      name: newFacName,
      type: newFacType,
      address: newFacAddress,
      city: newFacCity,
      state: newFacState,
      pincode: newFacPincode,
      latitude: parseFloat(newFacLat) || 18.5204,
      longitude: parseFloat(newFacLng) || 73.8567,
      phoneNumber: newFacPhone || undefined,
      emergencyNumber: newFacEmergency || undefined,
      isOpen24Hours: newFacType === 'hospital',
      servicesAvailable: newFacServices ? newFacServices.split(',').map((s) => s.trim()).filter(Boolean) : [],
    });

    if (res.success) {
      setIsAddFacilityOpen(false);
      setNewFacName('');
      setNewFacAddress('');
      await loadAdminData();
    } else {
      alert(res.message || 'Failed to add facility');
    }
  };

  const handleAddDoctorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await api.post('/admin/doctors', {
      name: docName,
      specialization: docSpec,
      qualifications: docQual,
      experienceYears: parseInt(docExp) || 5,
      associatedFacilityName: docFacility,
      city: docCity,
      address: `${docFacility}, ${docCity}`,
      registrationNumber: docReg,
      verificationSource: 'NMC IMR Verified by Admin',
    });
    if (res.success) {
      setIsAddDoctorOpen(false);
      setDocName('');
      setDocReg('');
      await loadAdminData();
    } else {
      alert(res.message || 'Failed to add doctor');
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-purple-50 text-purple-700 flex items-center justify-center mx-auto shadow-sm">
          <Lock className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <Badge variant="amber">Restricted Access (RBAC Protected)</Badge>
          <h1 className="text-2xl font-bold text-slate-900">Administrator Authentication Required</h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            Access to the Admin Control Panel requires an authenticated account with the <code>ADMIN</code> role.
          </p>
        </div>
        <Link to="/login">
          <Button variant="primary" icon={<ShieldCheck className="w-4 h-4" />}>
            Go to Sign In
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="amber">Admin Governance</Badge>
            <span className="text-xs text-slate-400">Authenticated: {user?.email}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            System Administration & Clinical Moderation
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="primary" onClick={() => setIsAddFacilityOpen(true)} icon={<Plus className="w-4 h-4" />}>
            Add Verified Facility
          </Button>
          <Button size="sm" variant="outline" onClick={() => setIsAddDoctorOpen(true)} icon={<Plus className="w-4 h-4" />}>
            Add NMC Doctor
          </Button>
        </div>
      </div>

      {/* Live PostgreSQL KPIs */}
      {isLoading || !stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Skeleton className="h-24 w-full rounded-2xl" count={4} />
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase">Registered Users</span>
              <Users className="w-4 h-4 text-brand-700" />
            </div>
            <p className="text-2xl font-black text-slate-900">{stats.totalUsers}</p>
            <p className="text-[11px] text-mint-600 font-medium">Live PostgreSQL Count</p>
          </Card>

          <Card className="p-4 space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase">Triage Sessions</span>
              <Activity className="w-4 h-4 text-medical-600" />
            </div>
            <p className="text-2xl font-black text-slate-900">{stats.totalAssessments}</p>
            <p className="text-[11px] text-brand-700 font-medium">Completed Assessments</p>
          </Card>

          <Card className="p-4 space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase">DB Facilities</span>
              <Building2 className="w-4 h-4 text-purple-600" />
            </div>
            <p className="text-2xl font-black text-slate-900">{stats.totalFacilities}</p>
            <p className="text-[11px] text-mint-600 font-medium">{stats.verifiedFacilities} Admin Verified</p>
          </Card>

          <Card className="p-4 space-y-1">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase">Govt Diseases & Reports</span>
              <BookOpen className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-2xl font-black text-slate-900">{stats.totalDiseases}</p>
            <p className="text-[11px] text-amber-700 font-medium">{stats.pendingFeedback} Pending Feedback</p>
          </Card>
        </div>
      )}

      {/* Subtabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'overview', label: 'Analytics Overview' },
          { id: 'facilities', label: `Facilities (${facilities.length})` },
          { id: 'diseases', label: `Disease Matrix (${diseases.length})` },
          { id: 'users', label: `Users (${usersList.length})` },
          { id: 'feedback', label: `Reports (${feedbackList.length})` },
          { id: 'audit', label: `Audit Logs (${auditLogs.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === tab.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW + RECHARTS */}
      {activeTab === 'overview' && stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 space-y-4">
            <h3 className="font-bold text-base text-slate-900">Aggregated Assessment Urgency Analytics</h3>
            {stats.urgencyBreakdown.length === 0 ? (
              <p className="text-xs text-slate-500">No assessment sessions logged yet.</p>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.urgencyBreakdown}>
                    <XAxis dataKey="urgency" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                      {stats.urgencyBreakdown.map((entry, idx) => (
                        <Cell
                          key={idx}
                          fill={
                            entry.urgency === 'emergency'
                              ? '#e11d48'
                              : entry.urgency === 'urgent'
                              ? '#f59e0b'
                              : entry.urgency === 'routine'
                              ? '#0284c7'
                              : '#10b981'
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <Card className="p-6 space-y-3 text-xs text-slate-600">
            <h3 className="font-bold text-base text-slate-900">Clinical Governance & Safety Status</h3>
            <p>• Emergency hotlines configured for India: <strong>112</strong> (National), <strong>108</strong> (Ambulance), <strong>104</strong> (Health Helpline).</p>
            <p>• Medical catalog contains <strong>{stats.totalDiseases}</strong> conditions and <strong>{stats.totalArticles}</strong> advisories citing MoHFW, NCVBDC, NCDC, NTEP, ICMR, and WHO.</p>
            <p>• Live OpenStreetMap Overpass API discovery active for all Indian cities and PIN codes.</p>
            <p>• All administrative mutations are recorded in the PostgreSQL <code>AuditLog</code> table.</p>
          </Card>
        </div>
      )}

      {/* FACILITIES */}
      {activeTab === 'facilities' && (
        <Card className="p-6 space-y-4">
          <h3 className="font-bold text-base text-slate-900">Database Healthcare Facility Moderation</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3">Facility Name</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">City</th>
                  <th className="p-3">Source</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {facilities.map((fac) => (
                  <tr key={fac.id}>
                    <td className="p-3 font-bold text-slate-900">{fac.name}</td>
                    <td className="p-3 uppercase text-[11px]">{fac.type}</td>
                    <td className="p-3">{fac.city}</td>
                    <td className="p-3 text-[11px] text-slate-500">{fac.source}</td>
                    <td className="p-3">
                      {fac.isVerified ? <Badge variant="green" size="sm">Verified</Badge> : <Badge variant="amber" size="sm">Unverified</Badge>}
                    </td>
                    <td className="p-3 text-right space-x-2">
                      {!fac.isVerified && (
                        <button onClick={() => handleVerifyFacility(fac.id)} className="px-2.5 py-1 bg-brand-700 text-white rounded font-bold text-[11px]">
                          Verify
                        </button>
                      )}
                      <button onClick={() => handleDeleteFacility(fac.id)} className="p-1 text-rose-600 hover:bg-rose-50 rounded">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* DISEASES */}
      {activeTab === 'diseases' && (
        <Card className="p-6 space-y-4">
          <h3 className="font-bold text-base text-slate-900">Official Clinical Condition Matrix ({diseases.length})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {diseases.map((dis) => (
              <div key={dis.id} className="p-4 rounded-xl border border-slate-200 text-xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-bold text-sm text-slate-900">{dis.name}</h4>
                  <Badge variant="teal">{dis.category}</Badge>
                </div>
                <p className="text-slate-600 line-clamp-2">{dis.overview}</p>
                <div className="text-[11px] text-slate-400 flex justify-between pt-2 border-t border-slate-100">
                  <span>{dis.consultSpecialist}</span>
                  <span>{dis.reviewedBy}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* USERS */}
      {activeTab === 'users' && (
        <Card className="p-6 space-y-4">
          <h3 className="font-bold text-base text-slate-900">User Accounts</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Assessments</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usersList.map((u) => (
                  <tr key={u.id}>
                    <td className="p-3 font-bold text-slate-900">{u.fullName}</td>
                    <td className="p-3 text-slate-600">{u.email}</td>
                    <td className="p-3"><Badge variant="slate" size="sm">{u.role}</Badge></td>
                    <td className="p-3">{u.assessmentCount}</td>
                    <td className="p-3">
                      <Badge variant={u.isActive ? 'green' : 'rose'} size="sm">{u.isActive ? 'Active' : 'Disabled'}</Badge>
                    </td>
                    <td className="p-3 text-right">
                      {u.id !== user?.id && (
                        <button onClick={() => handleToggleUser(u.id)} className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded text-[11px] font-bold">
                          {u.isActive ? 'Disable' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* FEEDBACK REPORTS */}
      {activeTab === 'feedback' && (
        <Card className="p-6 space-y-4">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-brand-700" /> User Feedback & Facility Correction Queue
          </h3>
          {feedbackList.length === 0 ? (
            <p className="text-xs text-slate-500">No feedback or correction reports submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {feedbackList.map((fb) => (
                <div key={fb.id} className="p-4 rounded-xl border border-slate-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant={fb.status === 'RESOLVED' ? 'green' : 'amber'} size="sm">{fb.status}</Badge>
                      <span className="font-bold text-slate-900">{fb.subject}</span>
                    </div>
                    <p className="text-slate-600">{fb.message}</p>
                  </div>
                  {fb.status !== 'RESOLVED' && (
                    <Button size="sm" variant="primary" onClick={() => handleResolveFeedback(fb.id)}>
                      Mark Resolved
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* AUDIT LOGS */}
      {activeTab === 'audit' && (
        <Card className="p-6 space-y-4">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-brand-700" /> Immutable Administrative Audit Log
          </h3>
          <div className="space-y-2 text-xs">
            {auditLogs.length === 0 ? (
              <p className="text-slate-500">No admin actions recorded yet.</p>
            ) : (
              auditLogs.map((log) => (
                <div key={log.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-800">{log.action}</span> on <strong>{log.entity}</strong>
                    {log.entityId && <span className="text-slate-400 ml-1">({log.entityId})</span>}
                  </div>
                  <span className="text-[11px] text-slate-400">{new Date(log.createdAt).toLocaleString('en-IN')}</span>
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      {/* ADD FACILITY MODAL */}
      <Modal isOpen={isAddFacilityOpen} onClose={() => setIsAddFacilityOpen(false)} title="Add Verified Healthcare Facility">
        <form onSubmit={handleAddFacilitySubmit} className="space-y-3 text-xs">
          <input type="text" required placeholder="Official Facility Name" value={newFacName} onChange={(e) => setNewFacName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <div className="grid grid-cols-2 gap-3">
            <select value={newFacType} onChange={(e) => setNewFacType(e.target.value as any)} className="px-3 py-2 rounded-xl border border-slate-200 bg-white">
              <option value="hospital">Hospital</option>
              <option value="clinic">Clinic</option>
              <option value="pharmacy">Pharmacy</option>
              <option value="diagnostic_center">Diagnostic Lab</option>
            </select>
            <input type="text" required placeholder="PIN Code (6 digits)" minLength={6} value={newFacPincode} onChange={(e) => setNewFacPincode(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <input type="text" required placeholder="Street Address" value={newFacAddress} onChange={(e) => setNewFacAddress(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <div className="grid grid-cols-2 gap-3">
            <input type="text" required placeholder="City" value={newFacCity} onChange={(e) => setNewFacCity(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200" />
            <input type="text" required placeholder="State" value={newFacState} onChange={(e) => setNewFacState(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="text" required placeholder="Latitude (e.g. 18.5204)" value={newFacLat} onChange={(e) => setNewFacLat(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200" />
            <input type="text" required placeholder="Longitude (e.g. 73.8567)" value={newFacLng} onChange={(e) => setNewFacLng(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="text" placeholder="Phone Number" value={newFacPhone} onChange={(e) => setNewFacPhone(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200" />
            <input type="text" placeholder="Emergency Phone" value={newFacEmergency} onChange={(e) => setNewFacEmergency(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <input type="text" placeholder="Services (comma-separated)" value={newFacServices} onChange={(e) => setNewFacServices(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <div className="flex justify-end gap-2 pt-2">
            <Button size="sm" variant="outline" type="button" onClick={() => setIsAddFacilityOpen(false)}>Cancel</Button>
            <Button size="sm" variant="primary" type="submit">Save & Verify Facility</Button>
          </div>
        </form>
      </Modal>

      {/* ADD DOCTOR MODAL */}
      <Modal isOpen={isAddDoctorOpen} onClose={() => setIsAddDoctorOpen(false)} title="Add NMC-Verified Doctor">
        <form onSubmit={handleAddDoctorSubmit} className="space-y-3 text-xs">
          <input type="text" required placeholder="Doctor Full Name (with Dr.)" value={docName} onChange={(e) => setDocName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <input type="text" required placeholder="Specialization (e.g. General Medicine)" value={docSpec} onChange={(e) => setDocSpec(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <input type="text" required placeholder="Qualifications (e.g. MBBS, MD)" value={docQual} onChange={(e) => setDocQual(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <div className="grid grid-cols-2 gap-3">
            <input type="text" required placeholder="NMC / State Council Reg No." value={docReg} onChange={(e) => setDocReg(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200" />
            <input type="number" required placeholder="Years Experience" value={docExp} onChange={(e) => setDocExp(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200" />
          </div>
          <input type="text" required placeholder="Associated Hospital / Clinic" value={docFacility} onChange={(e) => setDocFacility(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <input type="text" required placeholder="City" value={docCity} onChange={(e) => setDocCity(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
          <div className="flex justify-end gap-2 pt-2">
            <Button size="sm" variant="outline" type="button" onClick={() => setIsAddDoctorOpen(false)}>Cancel</Button>
            <Button size="sm" variant="primary" type="submit">Add Verified Doctor</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
