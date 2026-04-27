import { getLastResumeAnalysis } from '@/api/resume';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RoleSummaryCard } from '@/features/components/role-summary-card';
import { ScoreRing } from '@/features/components/scoreRing';
import { CenteredLoader, ErrorState } from '@/features/interview/components/interviewStates';
import { APP_QUERY_KEYS } from '@/lib/queryKeys';
import { getScoreBadgeMatch } from '@/utility/getScoreBadgeText';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ResumeAnalysisResult() {
  const navigate = useNavigate();

  const {
    data: analysis,
    isLoading: analysisLoading,
    error: analysisError,
  } = useQuery({
    queryKey: APP_QUERY_KEYS.resume.analysisResult,
    queryFn: getLastResumeAnalysis,
    staleTime: 5 * 60 * 1000,
  });

  if (analysisLoading) return <CenteredLoader title="Loading Analysis..." />;
  if (analysisError) return <ErrorState error={analysisError} />;

  if (!analysis) {
    return (
      <div className="py-5 text-center space-y-2">
        <p className="text-muted-foreground">No analysis data found. Please run analysis again.</p>
        <Button onClick={() => navigate('/resume/analysis')}>Back to Analysis</Button>
      </div>
    );
  }

  const totalKeywords = analysis.matchingKeywords.length + analysis.missingKeywords.length;
  const matchingRatio = totalKeywords ? analysis.matchingKeywords.length / totalKeywords : 0;

  return (
    <div className="max-w-5xl mx-auto py-5 space-y-5 px-4">
      <section>
        <h1 className="text-2xl font-display font-bold">Resume Analysis Result</h1>
        <p className="text-muted-foreground mt-1">
          Overview of how your resume matches the job description and suggested improvements.
        </p>
      </section>

      <RoleSummaryCard
        primaryRole={analysis.primaryRole}
        yearsOfExperience={analysis.totalExperienceYears}
      />

      <Card>
        <CardHeader>
          <ScoreRing
            score={analysis.overallMatch}
            scoreText={getScoreBadgeMatch(analysis.overallMatch)}
            className="shadow-none border-none"
          />
        </CardHeader>
        <CardContent>
          <h3 className="font-bold text-lg mb-3">Keyword Analysis</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 relative">
            <div className="space-y-2">
              <h3 className="font-semibold">Matching Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.matchingKeywords.length > 0 ? (
                  analysis.matchingKeywords.map((kw) => (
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
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">
                    {matchingRatio === 0
                      ? 'No matching keywords found. You may need to update your resume or skills to align better with this job.'
                      : 'Some skills match, consider updating your resume to highlight them more.'}
                  </span>
                )}
              </div>
            </div>

            <div className="hidden md:block h-12 w-px bg-border absolute top-1/2 left-1/2 -translate-1/2" />

            <div className="space-y-2 pl-5">
              <h3 className="font-semibold text-lg">Missing Keywords</h3>

              <div className="flex flex-wrap gap-2">
                {analysis.missingKeywords.length > 0 ? (
                  analysis.missingKeywords.map((kw) => (
                    <Badge
                      key={kw.keyword}
                      variant={kw.priority === 'required' ? 'destructive' : 'secondary'}
                    >
                      {kw.keyword}
                    </Badge>
                  ))
                ) : (
                  <span className="text-sm text-muted-foreground">
                    {matchingRatio === 1
                      ? 'Perfect! You have all the key skills required for this role.'
                      : 'No missing keywords detected, but double-check the JD in case some skills were implicit.'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Actionable Insights</CardTitle>
          <CardDescription>
            Review feedback and suggestions based on your resume analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="feedback" className="w-full">
            <TabsList className="w-full grid grid-cols-2 ">
              <TabsTrigger value="feedback">Feedback</TabsTrigger>
              <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
            </TabsList>

            <TabsContent value="feedback">
              <ul className="list-disc pl-5 space-y-2">
                {analysis.feedback.map((f, idx) => (
                  <li key={idx} className='max-w-2xl'>{f}</li>
                ))}
              </ul>
            </TabsContent>

            <TabsContent value="suggestions">
              <ul className="list-disc pl-5 space-y-2">
                {analysis.nextSteps.map((s, idx) => (
                  <li key={idx} className='max-w-2xl'>{s}</li>
                ))}
              </ul>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      <div className="cta flex justify-end items-center gap-2">
        <Button variant="outline" onClick={() => navigate('/dashboard')}>
          <ChevronLeft /> Dashboard{' '}
        </Button>
        <Button onClick={() => navigate('/resume/analysis')}>
          <FileText /> Analyse Another
        </Button>
      </div>
    </div>
  );
}
