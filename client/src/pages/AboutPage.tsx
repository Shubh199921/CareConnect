import React from 'react';
import { 
  Activity, 
  Target, 
  Layers, 
  Cpu, 
  Compass, 
  ShieldCheck, 
  Mail, 
  ExternalLink,
  BookOpen,
  Code2,
  Database,
  Globe2
} from 'lucide-react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Alert } from '../components/common/Alert';
import { BRAND_CONFIG } from '../constants/branding';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Page Header */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <Badge variant="teal">Academic Project Documentation</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          About {BRAND_CONFIG.name}
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          {BRAND_CONFIG.tagline}
        </p>
        <p className="text-xs text-slate-500 italic">
          Project Title: "{BRAND_CONFIG.academicTitle}"
        </p>
      </div>

      {/* Mandatory Disclaimer */}
      <Alert
        type="info"
        title="Non-Diagnostic Scope Disclosure"
        message={BRAND_CONFIG.disclaimer}
      />

      {/* Problem Statement & Motivation */}
      <Card className="p-8 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Problem Statement & Motivation</h2>
            <p className="text-xs text-slate-500">The healthcare access gap in India</p>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">
          In India, patients frequently struggle to obtain reliable preliminary health guidance before an in-person medical appointment. Searching online for symptoms often leads to extreme misinformation or cyberchondria. Furthermore, patients often do not know which medical specialty to consult (e.g., whether to see a general physician, pulmonologist, or cardiologist) and lack an integrated mechanism to quickly locate nearby verified emergency rooms, specialized clinics, or 24/7 pharmacies.
        </p>
        <p className="text-sm text-slate-600 leading-relaxed">
          <strong>CareConnect</strong> bridges this gap by offering a calm, structured, and clinically reviewed assessment tool that avoids black-box guessing, elevates emergency warning signs, and directly presents nearby verified healthcare facilities with map navigation.
        </p>
      </Card>

      {/* Project Objectives */}
      <Card className="p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-700">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Core Project Objectives</h2>
            <p className="text-xs text-slate-500">Key engineering goals achieved</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <h4 className="font-semibold text-sm text-slate-900">1. Evidence-Based Triage</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Design a transparent rule-based clinical correlation matrix with explicit scoring, avoiding unverified artificial intelligence hallucinations.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <h4 className="font-semibold text-sm text-slate-900">2. Emergency Red-Flag Escalation</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Prioritize critical symptoms (acute chest pain, stroke FAST signs, severe dyspnea) with immediate automated direction to 112 / 108 emergency services.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <h4 className="font-semibold text-sm text-slate-900">3. Map-Driven Facility Discovery</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Provide open map integration with OpenStreetMap & Leaflet to discover real hospitals, clinics, pharmacies, and pathology labs without proprietary paywalls.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <h4 className="font-semibold text-sm text-slate-900">4. Patient Health Record Keeping</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Enable authenticated users to review past triage assessments, download structured PDF summaries for doctor visits, and bookmark favorite local facilities.
            </p>
          </div>
        </div>
      </Card>

      {/* Technology Stack Grid */}
      <Card className="p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-medical-50 text-medical-600">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Technology Architecture</h2>
            <p className="text-xs text-slate-500">Modern, full-stack open engineering</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-brand-700 font-bold text-sm">
              <Code2 className="w-4 h-4" />
              <span>Frontend Client</span>
            </div>
            <p className="text-xs text-slate-500">React 18, Vite, TypeScript, Tailwind CSS, Lucide Icons, React Router</p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-medical-600 font-bold text-sm">
              <Layers className="w-4 h-4" />
              <span>Backend REST API</span>
            </div>
            <p className="text-xs text-slate-500">Node.js, Express.js, TypeScript, Zod Schema Validation, JWT, Helmet</p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-purple-600 font-bold text-sm">
              <Database className="w-4 h-4" />
              <span>Persistence & ORM</span>
            </div>
            <p className="text-xs text-slate-500">PostgreSQL (Neon Managed Cloud) with Prisma ORM and Schema Migrations</p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
              <Globe2 className="w-4 h-4" />
              <span>Mapping & Geo</span>
            </div>
            <p className="text-xs text-slate-500">Leaflet.js, React-Leaflet, OpenStreetMap Tile Servers & Nominatim Geocoding</p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-rose-600 font-bold text-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>Security & Auth</span>
            </div>
            <p className="text-xs text-slate-500">Bcrypt password hashing, Role-Based Access Control, HTTP-Only Token Cookies, Rate Limiting</p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2 text-amber-600 font-bold text-sm">
              <BookOpen className="w-4 h-4" />
              <span>Testing & Quality</span>
            </div>
            <p className="text-xs text-slate-500">Vitest, React Testing Library, Supertest API testing, Supercharged TypeScript checks</p>
          </div>
        </div>
      </Card>

      {/* Future Scope */}
      <Card className="p-8 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-mint-50 text-mint-700">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Future Scope & Enhancements</h2>
            <p className="text-xs text-slate-500">Planned developments beyond v1.0</p>
          </div>
        </div>

        <ul className="space-y-2 text-xs sm:text-sm text-slate-600 list-disc list-inside">
          <li><strong>Vernacular Language Support:</strong> Full multilingual interfaces in Hindi (हिन्दी) and Marathi (मराठी) to enhance rural healthcare literacy.</li>
          <li><strong>ABHA (Ayushman Bharat Digital Mission) Integration:</strong> Connecting with India's national digital health account standards.</li>
          <li><strong>Verified Doctor Appointment Tele-bridge:</strong> Enabling direct in-app appointment requests with verified doctors.</li>
          <li><strong>Offline Offline-First PWA Mode:</strong> Enabling critical first-aid guidelines and emergency numbers without internet connectivity.</li>
        </ul>
      </Card>

      {/* Contact & Inquiries */}
      <div id="contact" className="p-6 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-bold text-base">Academic Inquiries & Feedback</h3>
          <p className="text-xs text-slate-400">For evaluation queries or demonstration feedback, contact the project team.</p>
        </div>
        <a
          href={`mailto:${BRAND_CONFIG.contact.email}`}
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-semibold transition-colors"
        >
          <Mail className="w-4 h-4" />
          {BRAND_CONFIG.contact.email}
        </a>
      </div>
    </div>
  );
};
