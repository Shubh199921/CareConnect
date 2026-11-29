import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Building2 } from 'lucide-react';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';

export const FacilitiesPlaceholderPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6">
      <Badge variant="blue">Phase 5 Feature</Badge>
      <div className="w-16 h-16 rounded-3xl bg-medical-50 text-medical-600 flex items-center justify-center mx-auto shadow-sm">
        <MapPin className="w-8 h-8" />
      </div>
      <h1 className="text-3xl font-extrabold text-slate-900">
        Healthcare Facility Discovery & Interactive Map
      </h1>
      <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
        The full Leaflet & OpenStreetMap interactive facility finder with category filtering, distance sorting, and real-time Indian healthcare POIs will be active in Phase 5.
      </p>
      <div className="flex justify-center gap-3 pt-4">
        <Link to="/about">
          <Button variant="outline">Learn About The Architecture</Button>
        </Link>
        <Link to="/">
          <Button variant="primary">Return Home</Button>
        </Link>
      </div>
    </div>
  );
};
