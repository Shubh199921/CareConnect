import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search, Filter, Clock, UserCheck, ExternalLink, Sparkles } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/common/EmptyState';
import { MOCK_ARTICLES } from '../data/mockData';

export const AwarenessPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Topics' },
    { id: 'seasonal', label: 'Seasonal Diseases' },
    { id: 'infectious', label: 'Infectious Diseases' },
    { id: 'general', label: 'General Health' },
    { id: 'preventive', label: 'Preventive Care' },
    { id: 'first_aid', label: 'First Aid Protocols' },
  ];

  const filteredArticles = MOCK_ARTICLES.filter((article) => {
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    const matchesSearch =
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <Badge variant="green">Evidence-Based Education</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Health Awareness & Wellness Library
        </h1>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          Curated medical insights, preventive guidelines, seasonal hygiene alerts, and emergency first aid procedures verified against official Indian health advisories.
        </p>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-soft space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search articles by title, symptoms, or preventive advice..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
            />
          </div>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs font-semibold text-slate-400 hover:text-slate-600 px-2"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-brand-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      {filteredArticles.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-8 h-8" />}
          title="No articles match your search"
          description="Try modifying your keyword search or selecting another category filter."
          actionText="Reset Filters"
          onAction={() => {
            setSearchQuery('');
            setSelectedCategory('all');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <Card key={article.id} variant="default" className="p-6 flex flex-col justify-between hover:shadow-elevated transition-shadow">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="teal">{article.category.replace('_', ' ').toUpperCase()}</Badge>
                  <span className="flex items-center gap-1 text-[11px] text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    {article.readTimeMinutes} min
                  </span>
                </div>

                <h3 className="font-bold text-base text-slate-900 line-clamp-2 leading-snug">
                  {article.title}
                </h3>

                <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">
                  {article.summary}
                </p>

                {/* Author & Review Badge */}
                <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-600">
                  <UserCheck className="w-3.5 h-3.5 text-mint-600 shrink-0" />
                  <span className="truncate">Reviewed by: {article.reviewedBy || article.author}</span>
                </div>
              </div>

              <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">{article.publishedAt}</span>
                <Link
                  to={`/awareness/${article.slug}`}
                  className="text-xs font-bold text-brand-700 hover:text-brand-900 transition-colors"
                >
                  Read Article →
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
