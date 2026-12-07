import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, ExternalLink, ShieldCheck } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { Skeleton } from '../components/common/Skeleton';
import { HealthArticle } from '@careconnect/shared';
import { api } from '../services/api';

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [article, setArticle] = useState<HealthArticle | null>(null);
  const [related, setRelated] = useState<HealthArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadArticle = async () => {
      setIsLoading(true);
      const [detailRes, listRes] = await Promise.all([
        api.get<HealthArticle>(`/articles/${slug}`),
        api.get<HealthArticle[]>('/articles'),
      ]);
      if (detailRes.success && detailRes.data) {
        setArticle(detailRes.data);
      }
      if (listRes.success && Array.isArray(listRes.data)) {
        setRelated(listRes.data.filter((a) => a.slug !== slug).slice(0, 2));
      }
      setIsLoading(false);
    };
    loadArticle();
  }, [slug]);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Article Not Found</h2>
        <p className="text-sm text-slate-500">The healthcare article you requested could not be found.</p>
        <Link to="/awareness">
          <Button variant="primary">Return to Health Awareness</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Health Awareness
      </button>

      <Card className="p-6 sm:p-10 space-y-6">
        <div className="space-y-3 pb-6 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="teal">{article.category.replace('_', ' ').toUpperCase()}</Badge>
            <span className="flex items-center gap-1 text-xs text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              {article.readTimeMinutes} min read
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight leading-snug">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 text-xs text-slate-500">
            <div>
              <p className="font-semibold text-slate-800">{article.author}</p>
              <p className="text-[11px] text-slate-400">Published on {article.publishedAt}</p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-mint-50 border border-mint-200/80 text-mint-800 text-xs font-medium">
              <ShieldCheck className="w-4 h-4 text-mint-600" />
              <span>{article.reviewedBy || 'Official Guideline Referenced'} ({article.reviewDate})</span>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border-l-4 border-brand-600 text-slate-700 text-sm leading-relaxed italic">
          "{article.summary}"
        </div>

        <div className="prose prose-slate max-w-none text-slate-700 text-sm sm:text-base leading-relaxed space-y-4 whitespace-pre-line">
          {article.content}
        </div>

        <div className="pt-6 border-t border-slate-200/80 space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Official Public-Health Source Portals
          </h4>
          <ul className="space-y-1.5 text-xs text-brand-700">
            {article.sourceReferences.map((ref, i) => (
              <li key={i} className="flex items-center gap-1.5">
                <ExternalLink className="w-3 h-3 text-slate-400" />
                {ref.startsWith('http') ? (
                  <a href={ref} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    {ref}
                  </a>
                ) : (
                  <span>{ref}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <Alert
        type="info"
        title="Educational Health Disclaimer"
        message="This article is strictly for public health education and never substitutes for evaluation by a registered medical practitioner."
      />

      {related.length > 0 && (
        <div className="space-y-4 pt-4">
          <h3 className="text-lg font-bold text-slate-900">Related Health Advisories</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {related.map((rel) => (
              <Card key={rel.id} variant="default" className="p-5 flex flex-col justify-between">
                <div>
                  <Badge variant="teal" size="sm">{rel.category.toUpperCase()}</Badge>
                  <h4 className="font-bold text-sm text-slate-900 mt-2 line-clamp-1">{rel.title}</h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{rel.summary}</p>
                </div>
                <Link to={`/awareness/${rel.slug}`} className="mt-4 text-xs font-bold text-brand-700 hover:underline">
                  Read Guide →
                </Link>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
