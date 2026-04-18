import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, BarChart3, MessageSquare, Star, TrendingUp, Clock } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import Spinner from '@/components/ui/Spinner';
import presentationApi from '@/services/api/presentationApi';
import aiReportApi from '@/services/api/aiReportApi';
import { AIReportStatusBadge } from '@/components/shared/StatusBadge';
import type { Presentation } from '@/types/presentation.types';
import type { AIReport as AIReportType } from '@/types/presentation.types';

const ScoreBar: React.FC<{ label: string; score: number; max: number }> = ({ label, score, max }) => {
  const pct = Math.min(100, Math.round((score / max) * 100));
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm">
        <span className="font-medium text-dark">{label}</span>
        <span className="text-muted">{score}/{max}</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-brand transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

const AnalysisResultPage: React.FC = () => {
  const { presentationId } = useParams<{ presentationId: string }>();
  const id = Number(presentationId);

  const { data: presData, isLoading: presLoading } = useQuery({
    queryKey: ['presentation', id],
    queryFn: () => presentationApi.getPresentationById(id),
  });

  const { data: reportData, isLoading: reportLoading } = useQuery({
    queryKey: ['ai-report', id],
    queryFn: () => aiReportApi.getReportByPresentation(id),
  });

  const { data: analysisData, isLoading: analysisLoading } = useQuery({
    queryKey: ['analysis-results', id],
    queryFn: () => presentationApi.getAnalysisResults(id),
  });

  const presentation = presData?.data?.data as Presentation | undefined;
  const report = reportData?.data?.data as AIReportType | undefined;
  const analysis = analysisData?.data?.data as Record<string, unknown> | undefined;

  if (presLoading || reportLoading) {
    return <div className="flex justify-center py-20"><Spinner size="lg" label="Loading analysis..." /></div>;
  }

  return (
    <div className="space-y-6 page-enter">
      <div className="flex items-center gap-3">
        <Link to={`/student/presentations/${id}`} className="p-2 rounded-lg hover:bg-gray-100 text-muted">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-dark">Analysis Results</h1>
          <p className="text-sm text-muted">{presentation?.title}</p>
        </div>
      </div>

      {!report && !analysisLoading && (
        <div className="text-center py-16 text-muted">
          <BarChart3 size={36} className="mx-auto mb-3 opacity-40" />
          <p className="text-base font-medium">Analysis not available yet</p>
          <p className="text-sm mt-1">The AI report hasn't been generated yet.</p>
        </div>
      )}

      {report && (
        <>
          {/* Overall Score */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="sm:col-span-1 flex flex-col items-center justify-center py-8">
              <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Overall Score</p>
              <div className="text-6xl font-bold text-brand leading-none">
                {report.overallScore ?? '—'}
              </div>
              <p className="text-sm text-muted mt-2">out of 100</p>
            </Card>

            <Card className="sm:col-span-2">
              <CardHeader>
                <CardTitle>Report Status</CardTitle>
                <AIReportStatusBadge status={report.status} />
              </CardHeader>
              {report.feedback && (
                <div>
                  <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">AI Feedback</p>
                  <p className="text-sm text-dark leading-relaxed">{report.feedback}</p>
                </div>
              )}
            </Card>
          </div>

          {/* Criteria Scores */}
          {report.criteriaScores && report.criteriaScores.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Criteria Breakdown</CardTitle>
              </CardHeader>
              <div className="space-y-4">
                {report.criteriaScores.map((cr) => (
                  <ScoreBar
                    key={cr.criteriaId}
                    label={cr.criteriaName}
                    score={cr.score}
                    max={cr.maxScore}
                  />
                ))}
              </div>
            </Card>
          )}
        </>
      )}

      {/* Raw Analysis Data */}
      {analysis && (
        <Card>
          <CardHeader>
            <CardTitle>Detailed Analysis</CardTitle>
          </CardHeader>
          <pre className="text-xs text-muted bg-gray-50 rounded-lg p-4 overflow-auto max-h-96 scrollbar-thin">
            {JSON.stringify(analysis, null, 2)}
          </pre>
        </Card>
      )}
    </div>
  );
};

export default AnalysisResultPage;
