import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, UserCheck, BookOpen, ExternalLink, ShieldCheck, Share2 } from 'lucide-react';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Alert } from '../components/common/Alert';
import { MOCK_ARTICLES } from '../data/mockData';

export const ArticleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const article = MOCK_ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Article Not Found</h2>
        <p className="text-sm text-slate-500">The healthcare article you are looking for does not exist or has been archived.</p>
        <Link to="/awareness">
          <Button variant="primary">Return to Health Library</Button>
        </Link>
      </div>
    );
  }

  const relatedArticles = MOCK_ARTICLES.filter((a) => a.id !== article.id).slice(0, 2);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back button */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Health Awareness
        </button>
      </div>

      {/* Main Article Container */}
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
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-800 flex items-center justify-center font-bold">
                {article.author.charAt(0)}
              </div>
              <div>
                <p className="font-semibold text-slate-800">{article.author}</p>
                <p className="text-[11px] text-slate-400">Published on {article.publishedAt}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-mint-50 border border-mint-200/80 text-mint-800 text-xs font-medium">
              <ShieldCheck className="w-4 h-4 text-mint-600" />
              <span>Clinically Reviewed: {article.reviewDate}</span>
            </div>
          </div>
        </div>

        {/* Article Summary Box */}
        <div className="p-4 rounded-xl bg-slate-50 border-l-4 border-brand-600 text-slate-700 text-sm leading-relaxed italic">
          "{article.summary}"
        </div>

        {/* Article Body Content */}
        <div className="prose prose-slate max-w-none text-slate-700 text-sm sm:text-base leading-relaxed space-y-4 whitespace-pre-line">
          {article.content}
        </div>

        {/* Verified References */}
        <div className="pt-6 border-t border-slate-200/80 space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Official Guidelines & Reference Authorities
          </h4>
          <ul className="space-y-1 text-xs text-brand-700">
            {article.sourceReferences.map((ref, i) => (
              <li key={i} className="flex items-center gap-1.5">
                <ExternalLink className="w-3 h-3 text-slate-400" />
                <span>{ref}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      {/* Advisory Alert */}
      <Alert
        type="info"
        title="Educational Health Disclaimer"
        message="This article is published exclusively for general health education. It should never be used as a substitute for individual clinical advice, diagnosis, or treatment by a licensed physician."
      />

      {/* Related Articles */}
      <div className="space-y-4 pt-4">
        <h3 className="text-lg font-bold text-slate-900">Related Articles</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {relatedArticles.map((rel) => (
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
    </div>
  );
};
