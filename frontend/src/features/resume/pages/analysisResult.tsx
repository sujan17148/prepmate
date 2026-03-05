import type { ResumeAnalysis } from '@/api/resume';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScoreRing } from '@/features/components/scoreRing';
import { APP_QUERY_KEYS, RESUME_ANALYSIS_STORAGE_KEY } from '@/lib/queryKeys';
import { queryClient } from '@/services/queryClient';
import { getScoreBadgeClassName } from '@/utility/scoreBadgeClass';
import { BarChart, CheckCircle, Star } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const getScoreBadgeText = (overallMatch: number): string => {
  switch (true) {
    case overallMatch <= 2.5:
      return 'Very Low Match';
    case overallMatch <= 5:
      return 'Moderate Match';
    case overallMatch <= 7.5:
      return 'Strong Match';
    case overallMatch <= 10:
      return 'Excellent Match';
    default:
      return 'Unknown Match';
  }
};

export default function ResumeAnalysisResult() {
  const navigate = useNavigate();
  const queryData = queryClient.getQueryData<ResumeAnalysis>(APP_QUERY_KEYS.resume.analysisResult);

  const localData = localStorage.getItem(RESUME_ANALYSIS_STORAGE_KEY);

  const analysis: ResumeAnalysis | null = queryData ?? (localData ? JSON.parse(localData) : null);

  if (!analysis) {
    return (
      <div className="py-5 text-center space-y-2">
        <p className="text-muted-foreground">No analysis data found. Please run analysis again.</p>
        <Button onClick={() => navigate('/resume/analysis')}>Back to Analysis</Button>
      </div>
    );
  }

  const scoreArray = [
    {
      title: 'Relevance',
      value: analysis.scores?.atsScore ?? 0,
      icon: <CheckCircle className="w-5 h-5 text-blue-500" />,
    },
    {
      title: 'Competitiveness',
      value: analysis.scores?.competitiveScore ?? 0,
      icon: <BarChart className="w-5 h-5 text-green-500" />,
    },
    {
      title: 'Shortlist Readiness',
      value: analysis.scores?.shortlistProbablity ?? 0,
      icon: <Star className="w-5 h-5 text-yellow-500" />,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto py-5 space-y-5 px-4">
      <section>
        <h1 className="text-2xl font-display font-bold">Resume Analysis Result</h1>
        <p className="text-muted-foreground mt-1">
          Overview of how your resume matches the job description and suggested improvements.
        </p>
      </section>

      <div className="rounded-xl border bg-card p-8 shadow-card flex flex-col items-center">
        <p className="text-sm text-muted-foreground mb-3">Overall Score</p>

        <div className="relative flex items-center justify-center">
          <ScoreRing score={analysis.overallMatch} strokeWidth={7} />
          <span className="absolute text-3xl font-bold">{analysis.overallMatch}</span>
        </div>

        <p className="text-xs text-muted-foreground mt-2">out of 10</p>
        <Badge className={`mt-3 border-0 ${getScoreBadgeClassName(analysis.overallMatch)}`}>
          {analysis.overallMatch ? getScoreBadgeText(analysis.overallMatch) : 'Unknown'}
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {scoreArray.map((score) => {
          const percentage = (score.value / 10) * 100;
          return (
            <div key={score.title} className="rounded-xl border bg-card p-5 shadow-card space-y-4">
              <div className="flex items-center gap-2">
                {score.icon}
                <span className="text-sm font-medium">{score.title}</span>
                <span className="ml-auto text-sm font-bold">{score.value}/10</span>
              </div>

              <div className="w-full bg-muted h-2 rounded-full">
                <div className="h-2 rounded-full bg-primary" style={{ width: `${percentage}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="keywords-section grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-card shadow-card border rounded-xl p-4 space-y-2">
          <h3 className="font-semibold text-lg">Matching Keywords</h3>
          <div className="flex flex-wrap gap-2">
            {analysis.matchingKeywords.map((kw) => (
              <Badge
                key={kw.keyword}
                variant={
                  kw.strength === 'strong'
                    ? 'default'
                    : kw.strength === 'partial'
                      ? 'secondary'
                      : 'destructive'
                }
              >
                {kw.keyword}
              </Badge>
            ))}
          </div>
        </div>

        <div className="bg-card shadow-card border rounded-xl p-4 space-y-2">
          <h3 className="font-semibold text-lg">Missing Keywords</h3>
          <div className="flex flex-wrap gap-2">
            {analysis.missingKeywords.map((kw) => (
              <Badge
                key={kw.keyword}
                variant={kw.priority === 'required' ? 'destructive' : 'secondary'}
              >
                {kw.keyword}
              </Badge>
            ))}
          </div>
        </div>
      </div>
      <div className="bg-card shadow-card border rounded-xl p-4">
        <h2 className="font-semibold text-lg">Actionable Insights</h2>
        <p className="text-sm pb-2">
          Review feedback and suggestions based on your resume analysis
        </p>
        <Tabs defaultValue="feedback" className="w-full">
          <TabsList className="w-full grid grid-cols-2 ">
            <TabsTrigger value="feedback">Feedback</TabsTrigger>
            <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
          </TabsList>

          <TabsContent value="feedback">
            <ul className="list-disc pl-5 space-y-2">
              {analysis.feedback.map((f, idx) => (
                <li key={idx}>{f}</li>
              ))}
            </ul>
          </TabsContent>

          <TabsContent value="suggestions">
            <ul className="list-disc pl-5 space-y-2">
              {analysis.nextSteps.map((s, idx) => (
                <li key={idx}>{s}</li>
              ))}
            </ul>
          </TabsContent>
        </Tabs>
      </div>

      <div className="bg-card shadow-card border rounded-xl p-3">
        <h2 className="font-semibold text-lg">Resume Improvements</h2>
        <p className="text-sm border-b pb-2">See original text and suggested improvements</p>
        <Accordion type="single" collapsible className="w-full">
          {analysis.enhancements.map((e, idx) => (
            <AccordionItem key={idx} value={`enhancement-${idx}`} className="truncate">
              <AccordionTrigger>
                {idx + 1}. {e.original.slice(0, 60)}...
              </AccordionTrigger>
              <AccordionContent className="space-y-1">
                <p>
                  <strong>Original:</strong> {e.original}
                </p>
                <p>
                  <strong>Suggested:</strong> {e.replacement}
                </p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </div>
  );
}
