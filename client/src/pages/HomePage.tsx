import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Stethoscope, 
  MapPin, 
  ShieldAlert, 
  BookOpen, 
  CheckCircle2, 
  ArrowRight, 
  Building2, 
  Pill, 
  Microscope, 
  ChevronDown, 
  HelpCircle, 
  PhoneCall, 
  Award, 
  Sparkles,
  Search,
  ExternalLink
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Alert } from '../components/common/Alert';
import { BRAND_CONFIG } from '../constants/branding';
import { MOCK_ARTICLES, MOCK_FACILITIES } from '../data/mockData';

export const HomePage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Is CareConnect a replacement for consulting an actual doctor?',
      a: 'Absolutely not. CareConnect is strictly a non-diagnostic digital assistance and healthcare discovery tool. It provides preliminary, evidence-grounded health information and directs users to appropriate healthcare facilities. It does not prescribe medicines or deliver medical diagnoses.'
    },
    {
      q: 'How does the symptom assessment engine work?',
      a: 'The engine uses a transparent, rule-based clinical evaluation matrix grounded in reviewed guidelines from health organizations like WHO, MoHFW, and ICMR. It evaluates symptom combinations, duration, and severity to calculate correlation scores, highlighting red flags and appropriate medical specialties.'
    },
    {
      q: 'What should I do if I am having a medical emergency?',
      a: 'If you or someone around you experiences life-threatening symptoms (such as crushing chest pain, sudden difficulty breathing, stroke symptoms, or severe uncontrolled bleeding), do not wait for online tools. Immediately call National Emergency 112 or Ambulance 108, or proceed to the nearest emergency hospital.'
    },
    {
      q: 'How are nearby healthcare facilities discovered?',
      a: 'CareConnect integrates OpenStreetMap and verified healthcare listings to locate hospitals, clinics, 24/7 pharmacies, and diagnostic laboratories in your area. You can search by city, area, or category, with clear verification badges.'
    },
    {
      q: 'Is my personal health data private and secure?',
      a: 'Yes. We practice strict data minimization. You can perform assessments without storing unnecessary personal identifiers. Health data is never sold or transmitted to unauthorized external commercial AI models.'
    }
  ];

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/70 via-white to-slate-50 pt-12 sm:pt-20 pb-16 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-100/70 border border-brand-200 text-brand-800 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-brand-700" />
                <span>Academic Project Initiative • CareConnect v1.0</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Smart Health Insights & <br className="hidden sm:inline" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-700 via-brand-600 to-medical-600">
                  Verified Facility Discovery
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed mx-auto lg:mx-0">
                A centralized digital healthcare assistance platform for preliminary symptom-based guidance, vetted health awareness, and discovery of nearby hospitals, clinics, and pharmacies across India.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link to="/checker" className="w-full sm:w-auto">
                  <Button size="lg" variant="primary" icon={<Stethoscope className="w-5 h-5" />} className="w-full sm:w-auto">
                    Check Your Symptoms
                  </Button>
                </Link>
                <Link to="/facilities" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" icon={<MapPin className="w-5 h-5" />} className="w-full sm:w-auto">
                    Find Nearby Healthcare
                  </Button>
                </Link>
              </div>

              {/* Key Trust Signals */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-200/80 text-left">
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900">100%</p>
                  <p className="text-xs text-slate-500 font-medium">Non-Diagnostic Safety</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900">112 / 108</p>
                  <p className="text-xs text-slate-500 font-medium">Emergency Integrated</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900">OSM & DB</p>
                  <p className="text-xs text-slate-500 font-medium">Verified Facilities</p>
                </div>
              </div>
            </div>

            {/* Right Card / Interactive Preview */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md">
                <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-brand-400 to-medical-400 opacity-20 blur-xl"></div>
                <Card className="relative bg-white/95 border-slate-200/90 shadow-elevated p-6 space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-700 flex items-center justify-center font-bold">
                        <Stethoscope className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-slate-900">Guided Assessment</h3>
                        <p className="text-[11px] text-slate-400">Rule-based triage engine</p>
                      </div>
                    </div>
                    <Badge variant="teal">Triage v1.0</Badge>
                  </div>

                  <div className="space-y-3">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span>Reported Symptoms</span>
                        <span className="text-brand-700">3 Selected</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <span className="px-2 py-0.5 rounded text-[11px] bg-white border border-slate-200 text-slate-700">Persistent Cough</span>
                        <span className="px-2 py-0.5 rounded text-[11px] bg-white border border-slate-200 text-slate-700">Mild Fever</span>
                        <span className="px-2 py-0.5 rounded text-[11px] bg-white border border-slate-200 text-slate-700">Sore Throat</span>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-brand-50/70 border border-brand-200/60 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-brand-900">Preliminary Assessment</span>
                        <Badge variant="blue">Routine Care</Badge>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Matches common upper respiratory presentation (e.g., Acute Bronchitis / Viral Pharyngitis). Recommend rest and fluid hydration.
                      </p>
                      <div className="text-[11px] text-brand-700 font-semibold flex items-center gap-1">
                        Recommended Specialist: General Physician / Pulmonologist
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5">
                      <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <p className="text-[11px] text-rose-800 leading-snug">
                        <strong>Red-Flag Protection:</strong> Any report of acute chest pain or severe breathlessness immediately triggers emergency 112 guidance.
                      </p>
                    </div>
                  </div>

                  <Link to="/checker" className="block pt-1">
                    <Button variant="primary" size="md" className="w-full">
                      Start Assessment Now
                    </Button>
                  </Link>
                </Card>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Emergency Quick Advisory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Alert
          type="warning"
          title="Important Medical Notice"
          message="CareConnect is built strictly for educational and healthcare discovery purposes. It does not provide medical diagnoses or prescriptions. In any life-threatening condition, call National Emergency 112 or Ambulance 108 immediately."
        />
      </div>

      {/* Feature Highlights Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <Badge variant="teal">Core Capabilities</Badge>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Comprehensive Digital Healthcare Support
          </h2>
          <p className="text-sm sm:text-base text-slate-500">
            CareConnect brings symptom evaluation, disease literature, and local healthcare discovery into one unified, patient-centric ecosystem.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card variant="interactive" className="space-y-3 p-6 group">
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center group-hover:bg-brand-700 group-hover:text-white transition-colors">
              <Stethoscope className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Symptom Checker</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Step-by-step guided questionnaire evaluating symptom combinations, duration, and severity against verified clinical patterns.
            </p>
            <Link to="/checker" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 group-hover:translate-x-1 transition-transform">
              Explore checker <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Card>

          <Card variant="interactive" className="space-y-3 p-6 group">
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center group-hover:bg-rose-600 group-hover:text-white transition-colors">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Emergency Safety</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Immediate recognition of high-risk red-flag symptoms with automated escalation to national emergency hotlines (112 / 108).
            </p>
            <Link to="/about#emergency" className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 group-hover:translate-x-1 transition-transform">
              Emergency rules <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Card>

          <Card variant="interactive" className="space-y-3 p-6 group">
            <div className="w-12 h-12 rounded-xl bg-medical-50 text-medical-600 flex items-center justify-center group-hover:bg-medical-600 group-hover:text-white transition-colors">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Facility Finder</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Locate nearby hospitals, clinics, 24/7 pharmacies, and pathology laboratories on an interactive map using OpenStreetMap.
            </p>
            <Link to="/facilities" className="inline-flex items-center gap-1 text-xs font-semibold text-medical-600 group-hover:translate-x-1 transition-transform">
              Find facilities <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Card>

          <Card variant="interactive" className="space-y-3 p-6 group">
            <div className="w-12 h-12 rounded-xl bg-mint-50 text-mint-700 flex items-center justify-center group-hover:bg-mint-600 group-hover:text-white transition-colors">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Health Awareness</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Verified disease information, preventive guidelines, seasonal health advisories, and home first aid protocols.
            </p>
            <Link to="/library" className="inline-flex items-center gap-1 text-xs font-semibold text-mint-700 group-hover:translate-x-1 transition-transform">
              Read library <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Card>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-slate-100/70 py-16 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <Badge variant="blue">Simple & Transparent</Badge>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">How CareConnect Works</h2>
            <p className="text-sm text-slate-500">
              Three simple steps from symptom observation to actionable healthcare guidance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-soft relative">
              <div className="w-8 h-8 rounded-full bg-brand-700 text-white font-extrabold text-sm flex items-center justify-center mb-4">
                1
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-2">Select Your Symptoms</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Choose affected body regions, duration, and severity. Filter through our curated clinical catalog with zero guesswork.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-soft relative">
              <div className="w-8 h-8 rounded-full bg-brand-700 text-white font-extrabold text-sm flex items-center justify-center mb-4">
                2
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-2">Automated Clinical Triage</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Our rule-based engine evaluates primary and secondary symptom weights, checking for red flags and categorizing urgency levels.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-soft relative">
              <div className="w-8 h-8 rounded-full bg-brand-700 text-white font-extrabold text-sm flex items-center justify-center mb-4">
                3
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-2">Actionable Care & Discovery</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Receive non-diagnostic condition insights, general care precautions, and discover nearby hospitals or doctors for an in-person visit.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Healthcare Discovery Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8 gap-4">
          <div>
            <Badge variant="teal">Local Infrastructure</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Find Verified Facilities in Your Area
            </h2>
            <p className="text-sm text-slate-500">
              Browse hospitals, clinics, pharmacies, and diagnostic centers with real addresses and contact info.
            </p>
          </div>
          <Link to="/facilities">
            <Button variant="outline" size="sm" icon={<MapPin className="w-4 h-4" />}>
              Open Interactive Map
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MOCK_FACILITIES.slice(0, 3).map((facility) => (
            <Card key={facility.id} variant="default" className="p-5 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="p-2 rounded-xl bg-brand-50 text-brand-700">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <Badge variant={facility.isOpen24Hours ? 'green' : 'slate'}>
                    {facility.isOpen24Hours ? 'Open 24/7' : 'Standard Hours'}
                  </Badge>
                </div>

                <div>
                  <h3 className="font-bold text-base text-slate-900 line-clamp-1">{facility.name}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1">{facility.address}</p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-1">
                  {facility.servicesAvailable?.slice(0, 3).map((service, idx) => (
                    <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                      {service}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-brand-700">{facility.city}, {facility.state}</span>
                <Link to={`/facilities?selected=${facility.id}`}>
                  <Button variant="ghost" size="sm" className="text-xs">
                    View Details
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Featured Health Awareness Articles */}
      <section className="bg-slate-50 py-12 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8 gap-4">
            <div>
              <Badge variant="green">Health Knowledge</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                Featured Health & Wellness Articles
              </h2>
              <p className="text-sm text-slate-500">
                Peer-reviewed medical awareness resources verified against MoHFW and WHO standards.
              </p>
            </div>
            <Link to="/awareness">
              <Button variant="outline" size="sm" icon={<BookOpen className="w-4 h-4" />}>
                View All Articles
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {MOCK_ARTICLES.slice(0, 2).map((article) => (
              <Card key={article.id} variant="default" className="p-6 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="teal">{article.category.toUpperCase()}</Badge>
                    <span className="text-xs text-slate-400">{article.readTimeMinutes} min read</span>
                  </div>
                  <h3 className="font-bold text-lg text-slate-900 line-clamp-2">{article.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">{article.summary}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-[11px] text-slate-500">
                    <p className="font-semibold text-slate-700">{article.author}</p>
                    <p>Verified: {article.reviewDate}</p>
                  </div>
                  <Link to={`/awareness/${article.slug}`}>
                    <Button variant="primary" size="sm">
                      Read Full Guide
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 space-y-2">
          <Badge variant="blue">Have Questions?</Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-500">
            Learn more about the platform's clinical safety boundaries and project methodology.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-slate-800 hover:text-brand-800 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180 text-brand-700' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-brand-800 to-brand-700 text-white rounded-3xl p-8 sm:p-12 shadow-elevated relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Take Charge of Your Health Guidance Today
            </h2>
            <p className="text-sm sm:text-base text-brand-100 leading-relaxed">
              Start a guided symptom triage assessment or explore verified healthcare facilities near you in minutes.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/checker">
                <Button size="lg" variant="mint" icon={<Stethoscope className="w-5 h-5" />}>
                  Start Free Assessment
                </Button>
              </Link>
              <Link to="/facilities">
                <Button size="lg" variant="outline" className="bg-transparent text-white border-white/40 hover:bg-white/10 hover:border-white">
                  Explore Healthcare Map
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
