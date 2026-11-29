import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ShieldAlert, PhoneCall, ExternalLink, Heart } from 'lucide-react';
import { BRAND_CONFIG } from '../../constants/branding';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm border-t border-slate-800">
      {/* Upper Footer: Emergency Banner */}
      <div className="bg-slate-950 border-b border-slate-800/80 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm">Emergency Medical Situations</h4>
              <p className="text-xs text-slate-400">If you or someone around you experiences life-threatening symptoms, call national emergency numbers immediately.</p>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <a
              href={`tel:${BRAND_CONFIG.emergency.national}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              National Emergency: {BRAND_CONFIG.emergency.national}
            </a>
            <a
              href={`tel:${BRAND_CONFIG.emergency.ambulance}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              Ambulance: {BRAND_CONFIG.emergency.ambulance}
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white">
                <Activity className="w-4 h-4" />
              </div>
              <span className="text-white font-bold text-lg">{BRAND_CONFIG.name}</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              {BRAND_CONFIG.subtitle}
            </p>
            <div className="pt-2 text-xs text-slate-500">
              <p className="font-semibold text-slate-400 mb-1">Academic Research & Development Project</p>
              <p className="italic">"{BRAND_CONFIG.academicTitle}"</p>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-4">Platform Services</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/checker" className="hover:text-white transition-colors">
                  Symptom Assessment
                </Link>
              </li>
              <li>
                <Link to="/facilities" className="hover:text-white transition-colors">
                  Nearby Hospitals & Clinics
                </Link>
              </li>
              <li>
                <Link to="/library" className="hover:text-white transition-colors">
                  Disease Knowledge Base
                </Link>
              </li>
              <li>
                <Link to="/awareness" className="hover:text-white transition-colors">
                  Health Awareness Hub
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">
                  Project Methodology
                </Link>
              </li>
            </ul>
          </div>

          {/* Medical Sources */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-4">Recognized Authorities</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <a
                  href={BRAND_CONFIG.links.mohfw}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  MoHFW India <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a
                  href={BRAND_CONFIG.links.who}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  World Health Org (WHO) <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a
                  href={BRAND_CONFIG.links.icmr}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  ICMR India <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
              <li>
                <a
                  href="https://ncdc.mohfw.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  NCDC India <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              </li>
            </ul>
          </div>

          {/* Legal & Safety */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-4">Safety & Privacy</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/about#disclaimer" className="hover:text-white transition-colors">
                  Non-Diagnostic Disclaimer
                </Link>
              </li>
              <li>
                <Link to="/about#privacy" className="hover:text-white transition-colors">
                  Data Retention & Privacy
                </Link>
              </li>
              <li>
                <Link to="/about#verification" className="hover:text-white transition-colors">
                  Data Verification Standards
                </Link>
              </li>
              <li>
                <Link to="/about#contact" className="hover:text-white transition-colors">
                  Academic Inquiries
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Medical Disclaimer Banner */}
        <div className="mt-10 pt-6 border-t border-slate-800/80 bg-slate-950/60 rounded-xl p-4 border border-slate-800">
          <p className="text-[11px] leading-relaxed text-slate-400">
            <strong className="text-slate-300">Mandatory Medical Advisory:</strong> {BRAND_CONFIG.disclaimer}
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {BRAND_CONFIG.name}. Built for Academic Project Demonstration.</p>
          <p className="flex items-center gap-1 text-[11px]">
            Designed with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for Healthcare Discovery in India
          </p>
        </div>
      </div>
    </footer>
  );
};
