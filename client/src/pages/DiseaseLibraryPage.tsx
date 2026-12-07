import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search, ShieldAlert, ArrowRight } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Skeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { DiseaseInfo } from '@careconnect/shared';
import { api } from '../services/api';

export const DiseaseLibraryPage: React.FC = () => {
  const [diseases, setDiseases] = useState<DiseaseInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    const loadDiseases = async () => {
      setIsLoading(true);
      const res = await api.get<DiseaseInfo[]>('/diseases');
      if (res.success && Array.isArray(res.data)) {
        setDiseases(res.data);
      }
      setIsLoading(false);
    };
    loadDiseases();
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(diseases.map((d) => d.category)));
    return ['all', ...unique];
  }, [diseases]);

  const filteredDiseases = useMemo(() => {
    return diseases.filter((d) => {
      const matchesCat = selectedCategory === 'all' || d.category === selectedCategory;
      const q = search.toLowerCase();
      const matchesQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.overview.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.commonSymptoms.some((s) => s.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [diseases, selectedCategory, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <Badge variant="blue">MoHFW • NCVBDC • NCDC • NTEP • ICMR • WHO Referenced</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Disease & Condition Knowledge Base
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          {diseases.length} verified medical condition profiles citing official Government of India and WHO health portals.
        </p>
      </div>

      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-soft space-y-4">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search conditions by disease name, symptom, or category (e.g. Dengue, TB, Typhoid, Jaundice)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-brand-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {cat === 'all' ? `All Conditions (${diseases.length})` : cat}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64 w-full rounded-2xl" count={6} />
        </div>
      ) : filteredDiseases.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-8 h-8" />}
          title="No health conditions found"
          description="Try searching with a broader symptom term or reset the category filter."
          actionText="Clear Search"
          onAction={() => {
            setSearch('');
            setSelectedCategory('all');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredDiseases.map((disease) => (
            <Card key={disease.id} variant="default" className="p-6 flex flex-col justify-between hover:border-brand-300 transition-all">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Badge variant="teal">{disease.category}</Badge>
                    <h3 className="text-xl font-bold text-slate-900 mt-1">{disease.name}</h3>
                  </div>
                  <span className="text-[11px] font-medium text-slate-400 shrink-0">
                    Reviewed: {disease.lastReviewedDate}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {disease.overview}
                </p>

                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Associated Clinical Symptoms
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {disease.commonSymptoms.slice(0, 5).map((symptom, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium">
                        {symptom}
                      </span>
                    ))}
                  </div>
                </div>

                {disease.warningSigns[0] && (
                  <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/70 flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-[11px] text-amber-900 leading-snug">
                      <strong>Warning Sign:</strong> {disease.warningSigns[0]}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="text-[11px] text-brand-700 font-semibold truncate">
                  {disease.consultSpecialist}
                </div>
                <Link
                  to={`/library/${disease.id}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:text-brand-900 shrink-0"
                >
                  Full Condition Guide <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
