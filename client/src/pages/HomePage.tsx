import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Stethoscope,
  MapPin,
  ShieldAlert,
  BookOpen,
  ArrowRight,
  Building2,
  ChevronDown,
  Sparkles,
  Pill,
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Alert } from '../components/common/Alert';
import { Skeleton } from '../components/common/Skeleton';
import { useLanguage } from '../context/LanguageContext';
import { HealthArticle, HealthcareFacility } from '@careconnect/shared';
import { api } from '../services/api';

export const HomePage: React.FC = () => {
  const { t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [articles, setArticles] = useState<HealthArticle[]>([]);
  const [facilities, setFacilities] = useState<HealthcareFacility[]>([]);
  const [isLoadingContent, setIsLoadingContent] = useState(true);

  useEffect(() => {
    const fetchLivePreview = async () => {
      try {
        const [artRes, facRes] = await Promise.all([
          api.get<HealthArticle[]>('/articles'),
          api.get<HealthcareFacility[]>('/facilities?lat=18.5204&lng=73.8567&radiusKm=6'),
        ]);
        if (artRes.success && Array.isArray(artRes.data)) {
          setArticles(artRes.data.slice(0, 2));
        }
        if (facRes.success && Array.isArray(facRes.data)) {
          setFacilities(facRes.data.slice(0, 3));
        }
      } finally {
        setIsLoadingContent(false);
      }
    };
    fetchLivePreview();
  }, []);

  const faqs = [
    {
      q: 'Why use CareConnect instead of a general AI chatbot like ChatGPT?',
      a: 'General AI chatbots are probabilistic text generators that can hallucinate drug dosages, give inconsistent urgency advice, and send sensitive health data to external servers. CareConnect uses a deterministic, auditable clinical rule matrix grounded in Government of India (MoHFW, NCVBDC, NCDC, NTEP, ICMR) & WHO guidelines, enforces hard-coded 112/108 red-flag emergency overrides, checks active medication/allergy risks (such as NSAID bleeding warnings in dengue), and links directly to live OpenStreetMap hospitals and pharmacies.'
    },
    {
      q: 'Where does CareConnect source its disease and medicine information?',
      a: 'Every disease profile, symptom rule, prevention advisory, first-aid guide, and essential medicine card references official public-health authorities including the Ministry of Health & Family Welfare (MoHFW India), NCDC, NCVBDC, NTEP, ICMR, NDMA, Jan Aushadhi / NLEM, and the World Health Organization (WHO).'
    },
    {
      q: 'Is CareConnect a medical diagnosis tool?',
      a: 'No. CareConnect is strictly a preliminary, non-diagnostic triage and healthcare discovery platform. It never prescribes medications or replaces consultation with a licensed physician.'
    },
    {
      q: 'How does the Nearby Healthcare Finder get real hospitals across India?',
      a: 'It combines Admin-verified database listings with live OpenStreetMap Overpass API and Nominatim geocoding. Enter any city, locality, or PIN code in India (or share GPS permission) to discover real nearby hospitals, clinics, pharmacies, and diagnostic centres.'
    },
    {
      q: 'Can users report incorrect hospital hours or submit corrections?',
      a: 'Yes. Every facility detail view and the Care & Medicines hub includes a "Report Info / Correction" workflow that routes directly to the Admin moderation queue.'
    }
  ];

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/70 via-white to-slate-50 pt-12 sm:pt-20 pb-16 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-100/70 border border-brand-200 text-brand-800 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-brand-700" />
                <span>{t('hero.badge')}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                {t('hero.title1')} <br className="hidden sm:inline" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-700 via-brand-600 to-medical-600">
                  {t('hero.title2')}
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed mx-auto lg:mx-0">
                {t('hero.subtitle')}
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link to="/checker" className="w-full sm:w-auto">
                  <Button size="lg" variant="primary" icon={<Stethoscope className="w-5 h-5" />} className="w-full sm:w-auto">
                    {t('cta.checkSymptoms')}
                  </Button>
                </Link>
                <Link to="/facilities" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" icon={<MapPin className="w-5 h-5" />} className="w-full sm:w-auto">
                    {t('cta.findHealthcare')}
                  </Button>
                </Link>
              </div>

              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-200/80 text-left">
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900">22+ / 38+</p>
                  <p className="text-xs text-slate-500 font-medium">Govt-Cited Conditions & Symptoms</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900">112 / 108</p>
                  <p className="text-xs text-slate-500 font-medium">Deterministic Red-Flag Triage</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900">All India</p>
                  <p className="text-xs text-slate-500 font-medium">Live OpenStreetMap Discovery</p>
                </div>
              </div>
            </div>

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
                        <h3 className="font-bold text-sm text-slate-900">Clinical Safety Architecture</h3>
                        <p className="text-[11px] text-slate-400">Auditable Rule Matrix v2.0</p>
                      </div>
                    </div>
                    <Badge variant="teal">MoHFW / WHO</Badge>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <span className="font-bold text-slate-800 block">1. Weighted Symptom & Follow-up Matrix</span>
                      <p className="text-slate-500">Evaluates symptom severity, progression, duration (e.g., cough ≥ 14d NTEP TB screening), and anatomical triggers.</p>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 space-y-1">
                      <span className="font-bold text-amber-900 block">2. Active Drug & Comorbidity Cross-Checks</span>
                      <p className="text-amber-800">Flags high-risk interactions automatically (e.g., NSAID bleeding risk in suspected Dengue, Asthma & Diabetes alerts).</p>
                    </div>
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      <p className="text-[11px] text-rose-800 leading-snug">
                        <strong>Zero-Delay Emergency Override:</strong> Chest pain, FAST stroke signs, acute breathlessness, or bleeding trigger immediate 112/108 escalation.
                      </p>
                    </div>
                  </div>

                  <Link to="/checker" className="block pt-1">
                    <Button variant="primary" size="md" className="w-full">
                      {t('cta.checkSymptoms')}
                    </Button>
                  </Link>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Alert
          type="warning"
          title="Mandatory Medical Disclaimer"
          message="CareConnect provides preliminary, non-diagnostic health guidance referenced from MoHFW, NCDC, NCVBDC, ICMR, and WHO public-health portals. It never replaces a doctor. Dial 112 or 108 in emergencies."
        />
      </div>

      {/* Feature Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <Badge variant="teal">Core Capabilities</Badge>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Built for Indian Healthcare Accessibility
          </h2>
          <p className="text-sm sm:text-base text-slate-500">
            Multilingual (English, Hindi, Marathi), deterministic triage, essential medicine safety, and live OpenStreetMap facility discovery.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card variant="interactive" className="space-y-3 p-6 group">
            <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center group-hover:bg-brand-700 group-hover:text-white transition-colors">
              <Stethoscope className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Symptom Triage</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              4-step guided intake with dynamic clinical follow-ups, comorbidity checks, and downloadable OPD PDF reports.
            </p>
            <Link to="/checker" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700">
              Start assessment <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Card>

          <Card variant="interactive" className="space-y-3 p-6 group">
            <div className="w-12 h-12 rounded-xl bg-medical-50 text-medical-600 flex items-center justify-center group-hover:bg-medical-600 group-hover:text-white transition-colors">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900">All-India Map Finder</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Search any city or PIN code via Nominatim + Overpass API to discover live hospitals, clinics, and 24/7 pharmacies.
            </p>
            <Link to="/facilities" className="inline-flex items-center gap-1 text-xs font-semibold text-medical-600">
              Open live map <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Card>

          <Card variant="interactive" className="space-y-3 p-6 group">
            <div className="w-12 h-12 rounded-xl bg-mint-50 text-mint-700 flex items-center justify-center group-hover:bg-mint-600 group-hover:text-white transition-colors">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Govt-Cited Library</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              22+ disease guides and public-health advisories directly citing MoHFW, NCVBDC, NCDC, NTEP, ICMR, and WHO.
            </p>
            <Link to="/library" className="inline-flex items-center gap-1 text-xs font-semibold text-mint-700">
              Explore conditions <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Card>

          <Card variant="interactive" className="space-y-3 p-6 group">
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center group-hover:bg-rose-600 group-hover:text-white transition-colors">
              <Pill className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-slate-900">Medicines & First Aid</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              NLEM / Jan Aushadhi medicine safety sheets plus NDMA & WHO emergency protocols for CPR, snakebite, burns, and heatstroke.
            </p>
            <Link to="/care" className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
              View protocols <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Card>
        </div>
      </section>

      {/* Live Facilities Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8 gap-4">
          <div>
            <Badge variant="teal">Live OpenStreetMap Data</Badge>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Real Healthcare Facilities Near Default Region
            </h2>
            <p className="text-sm text-slate-500">
              Fetched dynamically from OpenStreetMap Overpass API and Admin-verified listings.
            </p>
          </div>
          <Link to="/facilities">
            <Button variant="outline" size="sm" icon={<MapPin className="w-4 h-4" />}>
              Search Your City / PIN
            </Button>
          </Link>
        </div>

        {isLoadingContent ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-48 w-full rounded-2xl" count={3} />
          </div>
        ) : facilities.length === 0 ? (
          <Card className="p-6 text-center text-xs text-slate-500">
            Open the <Link to="/facilities" className="text-brand-700 font-bold hover:underline">Interactive Facility Finder</Link> to search live hospitals and clinics in any Indian city.
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {facilities.map((facility) => (
              <Card key={facility.id} variant="default" className="p-5 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="p-2 rounded-xl bg-brand-50 text-brand-700">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <Badge variant={facility.isVerified ? 'green' : 'slate'}>
                      {facility.isVerified ? 'Admin Verified' : facility.source}
                    </Badge>
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 line-clamp-1">{facility.name}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1">{facility.address}</p>
                  </div>
                </div>
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-brand-700">{facility.city}</span>
                  <Link to="/facilities">
                    <Button variant="ghost" size="sm" className="text-xs">
                      View on Map →
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Live Featured Articles */}
      <section className="bg-slate-50 py-12 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8 gap-4">
            <div>
              <Badge variant="green">Official Health Advisories</Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                Featured Public Health Guides
              </h2>
            </div>
            <Link to="/awareness">
              <Button variant="outline" size="sm" icon={<BookOpen className="w-4 h-4" />}>
                All Awareness Articles
              </Button>
            </Link>
          </div>

          {isLoadingContent ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Skeleton className="h-48 w-full rounded-2xl" count={2} />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {articles.map((article) => (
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
                      <p>Reviewed: {article.reviewDate}</p>
                    </div>
                    <Link to={`/awareness/${article.slug}`}>
                      <Button variant="primary" size="sm">
                        Read Guide
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FAQs */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10 space-y-2">
          <Badge variant="blue">Project Defense & FAQ</Badge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div key={index} className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden">
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-slate-800 hover:text-brand-800"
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
    </div>
  );
};
