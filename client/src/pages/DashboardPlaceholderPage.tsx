import React from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard } from 'lucide-react';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';

export const DashboardPlaceholderPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6">
      <Badge variant="green">Phase 6 Feature</Badge>
      <div className="w-16 h-16 rounded-3xl bg-mint-50 text-mint-700 flex items-center justify-center mx-auto shadow-sm">
        <LayoutDashboard className="w-8 h-8" />
      </div>
      <h1 className="text-3xl font-extrabold text-slate-900">
        User Health Dashboard (My Health)
      </h1>
      <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
        Personal assessment history tracking, downloadable clinical PDF reports, saved healthcare facilities, and profile management will be active in Phase 6.
      </p>
      <div className="flex justify-center gap-3 pt-4">
        <Link to="/">
          <Button variant="primary">Return Home</Button>
        </Link>
      </div>
    </div>
  );
};
