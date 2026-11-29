import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';

export const AdminPlaceholderPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6">
      <Badge variant="amber">Phase 6 Feature</Badge>
      <div className="w-16 h-16 rounded-3xl bg-purple-50 text-purple-700 flex items-center justify-center mx-auto shadow-sm">
        <ShieldCheck className="w-8 h-8" />
      </div>
      <h1 className="text-3xl font-extrabold text-slate-900">
        Administrator Control Panel
      </h1>
      <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
        Disease curation, facility verification, doctor directory management, rule versioning, and moderation will be active in Phase 6.
      </p>
      <div className="flex justify-center gap-3 pt-4">
        <Link to="/">
          <Button variant="primary">Return Home</Button>
        </Link>
      </div>
    </div>
  );
};
