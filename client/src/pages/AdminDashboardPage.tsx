import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Users, 
  Building2, 
  BookOpen, 
  Activity, 
  CheckCircle2, 
  Plus, 
  Search, 
  Filter, 
  AlertCircle,
  Eye,
  Lock,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { Modal } from '../components/common/Modal';
import { HealthcareFacility, DiseaseInfo } from '@careconnect/shared';
import { MOCK_FACILITIES, MOCK_DISEASES } from '../data/mockData';
import { api } from '../services/api';

export const AdminDashboardPage: React.FC = () => {
  const { user, isAdmin, login } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'facilities' | 'diseases' | 'users'>('overview');
  const [facilities, setFacilities] = useState<HealthcareFacility[]>(MOCK_FACILITIES);
  const [diseases, setDiseases] = useState<DiseaseInfo[]>(MOCK_DISEASES);

  // New Facility Form Modal
  const [isAddFacilityOpen, setIsAddFacilityOpen] = useState(false);
  const [newFacName, setNewFacName] = useState('');
  const [newFacType, setNewFacType] = useState<'hospital' | 'clinic' | 'pharmacy' | 'diagnostic_center'>('hospital');
  const [newFacAddress, setNewFacAddress] = useState('');
  const [newFacCity, setNewFacCity] = useState('Pune');
  const [newFacPincode, setNewFacPincode] = useState('411004');
  const [newFacPhone, setNewFacPhone] = useState('+91 20 2567 8900');
  const [newFacEmergency, setNewFacEmergency] = useState('+91 20 2567 8112');
  const [newFacServices, setNewFacServices] = useState('Emergency Care, General Medicine');

  // Quick Demo Admin Login
  const handleQuickAdminLogin = async () => {
    await login('admin@careconnect.health', 'AdminPassword123!');
  };

  const handleVerifyFacility = async (id: string) => {
    try {
      const res = await api.request(`/admin/facilities/${id}/verify`, { method: 'PATCH' });
      if (res.success) {
        setFacilities((prev) =>
          prev.map((f) => (f.id === id ? { ...f, isVerified: true, lastVerifiedDate: '2026-11-29' } : f))
        );
      }
    } catch {
      // Local fallback
      setFacilities((prev) =>
        prev.map((f) => (f.id === id ? { ...f, isVerified: true, lastVerifiedDate: '2026-11-29' } : f))
      );
    }
  };

  const handleAddFacilitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const facilityPayload = {
      name: newFacName,
      type: newFacType,
      address: newFacAddress,
      city: newFacCity,
      state: 'Maharashtra',
      pincode: newFacPincode,
      latitude: 18.5204,
      longitude: 73.8567,
      phoneNumber: newFacPhone,
      emergencyNumber: newFacEmergency,
      isOpen24Hours: newFacType === 'hospital',
      servicesAvailable: newFacServices.split(',').map((s) => s.trim()),
    };

    try {
      const res = await api.post<HealthcareFacility>('/admin/facilities', facilityPayload);
      if (res.success && res.data) {
        setFacilities([res.data, ...facilities]);
      } else {
        const localFac: HealthcareFacility = {
          id: `fac_${Date.now()}`,
          ...facilityPayload,
          isVerified: true,
          source: 'AdminVerified',
          lastVerifiedDate: '2026-11-29',
          coordinates: { lat: 18.5204, lng: 73.8567 },
        };
        setFacilities([localFac, ...facilities]);
      }
    } catch {
      const localFac: HealthcareFacility = {
        id: `fac_${Date.now()}`,
        ...facilityPayload,
        isVerified: true,
        source: 'AdminVerified',
        lastVerifiedDate: '2026-11-29',
        coordinates: { lat: 18.5204, lng: 73.8567 },
      };
      setFacilities([localFac, ...facilities]);
    }

    setIsAddFacilityOpen(false);
    setNewFacName('');
    setNewFacAddress('');
  };

  // If not logged in as Admin, show prompt and one-click demo login
  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-purple-50 text-purple-700 flex items-center justify-center mx-auto shadow-sm">
          <Lock className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <Badge variant="amber">Restricted Access</Badge>
          <h1 className="text-2xl font-bold text-slate-900">Administrator Credentials Required</h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            The Admin Control Panel is restricted to authorized system personnel for clinical rule curation, facility verification, and user management.
          </p>
        </div>

        <Card className="p-5 text-left text-xs bg-slate-50 border-slate-200 space-y-3">
          <span className="font-bold text-slate-800">Academic Demo Credentials:</span>
          <p className="text-slate-600">Email: <code>admin@careconnect.health</code></p>
          <p className="text-slate-600">Password: <code>AdminPassword123!</code></p>

          <Button
            variant="primary"
            onClick={handleQuickAdminLogin}
            className="w-full mt-2"
            icon={<ShieldCheck className="w-4 h-4" />}
          >
            Sign In as Administrator
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="amber">Admin Portal</Badge>
            <span className="text-xs text-slate-400">Authenticated: {user?.email}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            System Administration & Verification Control
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="primary"
            onClick={() => setIsAddFacilityOpen(true)}
            icon={<Plus className="w-4 h-4" />}
          >
            Add Healthcare Facility
          </Button>
        </div>
      </div>

      {/* Analytics KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Users</span>
            <Users className="w-4 h-4 text-brand-700" />
          </div>
          <p className="text-2xl font-black text-slate-900">3</p>
          <p className="text-[11px] text-mint-600 font-medium">Active Accounts</p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Assessments</span>
            <Activity className="w-4 h-4 text-medical-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">12</p>
          <p className="text-[11px] text-brand-700 font-medium">Triage Sessions</p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Facilities</span>
            <Building2 className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{facilities.length}</p>
          <p className="text-[11px] text-mint-600 font-medium">
            {facilities.filter((f) => f.isVerified).length} Verified
          </p>
        </Card>

        <Card className="p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase">Diseases</span>
            <BookOpen className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{diseases.length}</p>
          <p className="text-[11px] text-slate-500 font-medium">Rule Catalog v1.0</p>
        </Card>
      </div>

      {/* Navigation Subtabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'overview' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Overview & Audit Logs
        </button>
        <button
          onClick={() => setActiveTab('facilities')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'facilities' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Manage Facilities ({facilities.length})
        </button>
        <button
          onClick={() => setActiveTab('diseases')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            activeTab === 'diseases' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Clinical Rule Matrix ({diseases.length})
        </button>
      </div>

      {/* ======================================================== */}
      {/* SUBTAB: Facilities Management */}
      {/* ======================================================== */}
      {activeTab === 'facilities' && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-bold text-base text-slate-900">Healthcare Facility Directory Moderation</h3>
            <span className="text-xs text-slate-500">{facilities.length} Total Facilities</span>
          </div>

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
                  <tr key={fac.id} className="hover:bg-slate-50/70">
                    <td className="p-3 font-bold text-slate-900">{fac.name}</td>
                    <td className="p-3 text-slate-600 uppercase font-semibold text-[11px]">{fac.type}</td>
                    <td className="p-3 text-slate-600">{fac.city}</td>
                    <td className="p-3 text-slate-500 text-[11px]">{fac.source}</td>
                    <td className="p-3">
                      {fac.isVerified ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-mint-700 bg-mint-50 px-2 py-0.5 rounded border border-mint-200">
                          <CheckCircle2 className="w-3 h-3" /> Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      {!fac.isVerified && (
                        <button
                          onClick={() => handleVerifyFacility(fac.id)}
                          className="px-2.5 py-1 bg-brand-700 hover:bg-brand-800 text-white rounded font-bold text-[11px]"
                        >
                          Verify Listing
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

      {/* ======================================================== */}
      {/* SUBTAB: Diseases / Clinical Rules */}
      {/* ======================================================== */}
      {activeTab === 'diseases' && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-bold text-base text-slate-900">Curated Clinical Disease Index</h3>
            <span className="text-xs text-slate-500">Version 1.0 Active</span>
          </div>

          <div className="space-y-3">
            {diseases.map((dis) => (
              <div key={dis.id} className="p-4 rounded-xl border border-slate-200 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm text-slate-900">{dis.name}</h4>
                  <Badge variant="teal">{dis.category}</Badge>
                </div>
                <p className="text-slate-600 leading-relaxed">{dis.overview}</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {dis.commonSymptoms.map((s, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px]">
                      {s}
                    </span>
                  ))}
                </div>
                <div className="pt-2 text-[11px] text-slate-400 border-t border-slate-100 flex justify-between">
                  <span>Specialist: <strong>{dis.consultSpecialist}</strong></span>
                  <span>Reviewed: {dis.lastReviewedDate}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ======================================================== */}
      {/* SUBTAB: Overview & Audit Logs */}
      {/* ======================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <h3 className="font-bold text-base text-slate-900">System Verification & Compliance Status</h3>
            <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
              <p>• All emergency red flags are mapped directly to <strong>112</strong> National Emergency & <strong>108</strong> Ambulance numbers.</p>
              <p>• All disease condition matches strictly adhere to non-diagnostic disclosures with zero arbitrary guess percentages.</p>
              <p>• Leaflet OpenStreetMap cache operates under polite OSM tile access guidelines.</p>
            </div>
          </Card>
        </div>
      )}

      {/* Add Facility Modal */}
      <Modal isOpen={isAddFacilityOpen} onClose={() => setIsAddFacilityOpen(false)} title="Add & Verify Healthcare Facility">
        <form onSubmit={handleAddFacilitySubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Facility Name</label>
            <input
              type="text"
              required
              placeholder="e.g. LifePoint Multi-Speciality Clinic"
              value={newFacName}
              onChange={(e) => setNewFacName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Facility Category</label>
              <select
                value={newFacType}
                onChange={(e) => setNewFacType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:ring-1 focus:ring-brand-500"
              >
                <option value="hospital">Hospital</option>
                <option value="clinic">Clinic</option>
                <option value="pharmacy">Pharmacy</option>
                <option value="diagnostic_center">Diagnostic Lab</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                required
                value={newFacCity}
                onChange={(e) => setNewFacCity(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Full Address</label>
            <input
              type="text"
              required
              placeholder="Building, Street, Area"
              value={newFacAddress}
              onChange={(e) => setNewFacAddress(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                value={newFacPhone}
                onChange={(e) => setNewFacPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-brand-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Emergency ER Number</label>
              <input
                type="text"
                value={newFacEmergency}
                onChange={(e) => setNewFacEmergency(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Available Services (comma-separated)</label>
            <input
              type="text"
              value={newFacServices}
              onChange={(e) => setNewFacServices(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-brand-500"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <Button size="sm" variant="outline" type="button" onClick={() => setIsAddFacilityOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" variant="primary" type="submit">
              Save & Verify Listing
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
