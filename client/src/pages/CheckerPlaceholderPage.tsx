import React from 'react';
import { Link } from 'react-router-dom';
import { Stethoscope, Sparkles, ArrowRight } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';

export const CheckerPlaceholderPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6">
      <Badge variant="teal">Phase 4 Feature</Badge>
      <div className="w-16 h-16 rounded-3xl bg-brand-50 text-brand-700 flex items-center justify-center mx-auto shadow-sm">
        <Stethoscope className="w-8 h-8" />
      </div>
      <h1 className="text-3xl font-extrabold text-slate-900">
        Clinical Symptom Assessment Module
      </h1>
      <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
        The multi-step guided questionnaire, red-flag emergency screening engine, and transparent rule-based condition correlation matrix will be active in Phase 4.
      </p>
      <div className="flex justify-center gap-3 pt-4">
        <Link to="/library">
          <Button variant="outline">Browse Disease Library</Button>
        </Link>
        <Link to="/facilities">
          <Button variant="primary">Explore Nearby Facilities</Button>
        </Link>
      </div>
    </div>
  );
};
