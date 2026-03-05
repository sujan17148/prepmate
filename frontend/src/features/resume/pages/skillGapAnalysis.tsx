import { analyseResumeSkillGap, type ResumeSkillGapAnalysisPayload } from '@/api/resume';
import { fetchUserResumes } from '@/api/schedule';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Modal from '@/components/ui/modal';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { ResumeCardSkeleton } from '@/features/components/resume-skeleton';
import { APP_QUERY_KEYS, RESUME_ANALYSIS_STORAGE_KEY } from '@/lib/queryKeys';
import { cn } from '@/lib/utils';
import { queryClient } from '@/services/queryClient';
import { extractError } from '@/utility/extractError';
import { useMutation, useQuery } from '@tanstack/react-query';
import { FileText, Loader2, Upload } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface ResumeSkillGapAnalysisFormData {
  resumeId: string;
  resume: File | null;
  jobDescription: string;
}

const defaultFormData: ResumeSkillGapAnalysisFormData = {
  resumeId: '',
  resume: null,
  jobDescription: '',
};

export default function SkillGapAnalysis() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ResumeSkillGapAnalysisFormData>(defaultFormData);
  const [formError, setFormError] = useState<string | null>(null);
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);

  const {
    data: resumeData,
    isLoading: resumeLoading,
    error: resumeError,
  } = useQuery({
    queryKey: APP_QUERY_KEYS.resume.list,
    queryFn: fetchUserResumes,
  });
  const analyzeSkillGapMutation = useMutation({
    mutationFn: (payload: ResumeSkillGapAnalysisPayload) => analyseResumeSkillGap(payload),
    onMutate: () => {
      setIsAnalysisModalOpen(true);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(APP_QUERY_KEYS.resume.analysisResult, data);
      localStorage.setItem(RESUME_ANALYSIS_STORAGE_KEY, JSON.stringify(data));
      navigate('/resume/analysis-result');
    },
    onError: (err) => {
      setFormError(extractError(err));
    },
  });
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !files[0]) return;
    setFormData((prev) => ({ ...prev, resume: files[0] }));
  };
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.jobDescription.trim()) {
      setFormError('Job description is required');
      return;
    }

    if (!formData.resumeId && !formData.resume) {
      setFormError('Please select an existing resume or upload a new one');
      return;
    }
    const payload: ResumeSkillGapAnalysisPayload = {
      jobDescription: formData.jobDescription,
    };

    if (formData.resumeId) {
      payload.resumeId = formData.resumeId;
    } else if (formData.resume) {
      payload.resume = formData.resume;
    }

    analyzeSkillGapMutation.mutate(payload);
  };

  const resetFormInputs = () => {
    setFormData(defaultFormData);
  };

  return (
    <div className="max-w-5xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold">Resume Skill Gap Analysis</h1>
        <p className="text-sm text-muted-foreground">
          Analyze how well your resume matches a specific job description
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        {formError && (
          <Alert variant="destructive">
            <AlertTitle>Unable to analyse your resume</AlertTitle>
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <Label className="text-base font-display font-semibold block">Resume to Analyze</Label>
          <p className="text-sm text-muted-foreground mb-3">
            Choose an existing resume or upload a new one for skill gap analysis
          </p>
          <Tabs
            defaultValue="existing"
            className="w-full"
            onValueChange={() => {
              setFormData((prev) => ({
                ...prev,
                resumeId: '',
                resume: null,
              }));
            }}
          >
            <TabsList className="w-full grid grid-cols-2 mb-4">
              <TabsTrigger value="existing" className="flex-1 sm:flex-none gap-1.5">
                <FileText className="h-4 w-4" />
                Existing Resume
              </TabsTrigger>
              <TabsTrigger value="upload" className="flex-1 sm:flex-none gap-1.5">
                <Upload className="h-4 w-4" />
                Upload New Resume
              </TabsTrigger>
            </TabsList>

            <TabsContent value="existing">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {resumeLoading &&
                  Array.from({ length: 4 }).map((_, idx) => <ResumeCardSkeleton key={idx} />)}

                {!resumeLoading &&
                  !resumeError &&
                  resumeData &&
                  (resumeData.length > 0 ? (
                    resumeData.map((cv) => (
                      <button
                        key={cv.id}
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({
                            ...prev,
                            resumeId: prev.resumeId === cv.id ? '' : cv.id,
                          }))
                        }
                        className={cn(
                          'flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-all cursor-pointer',
                          formData.resumeId === cv.id
                            ? 'border-primary bg-primary/5 shadow-sm'
                            : 'border-border hover:border-primary/40 hover:bg-accent/50',
                        )}
                      >
                        <FileText
                          className={cn(
                            'h-8 w-8 shrink-0',
                            formData.resumeId === cv.id ? 'text-primary' : 'text-muted-foreground',
                          )}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{cv.originalName}</p>
                          <p className="text-xs text-muted-foreground">
                            {(cv.size / 1024).toFixed(0)} KB
                          </p>
                        </div>
                      </button>
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground">No resume uploaded yet</p>
                  ))}
              </div>
            </TabsContent>

            <TabsContent value="upload">
              {formData.resume ? (
                <div className="flex items-center gap-3 rounded-xl border-2 border-primary bg-primary/5 p-4">
                  <Upload className="h-8 w-8 text-primary shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{formData.resume.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(formData.resume.size / 1024).toFixed(0)} KB
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        resume: null,
                      }))
                    }
                    className="text-xs text-muted-foreground"
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <Input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="text-sm w-full"
                />
              )}
            </TabsContent>
          </Tabs>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <Label className="text-base font-display font-semibold block">
            Target Job Description
          </Label>
          <p className="text-sm text-muted-foreground mb-3">
            Paste the job description you want to analyze your resume against
          </p>
          <Textarea
            value={formData.jobDescription}
            onChange={(e) => setFormData((prev) => ({ ...prev, jobDescription: e.target.value }))}
            placeholder="Paste the full job description here…"
            className="min-h-[140px] text-sm"
            required
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2 pb-8">
          <Button variant="outline" type="button" onClick={resetFormInputs}>
            Reset
          </Button>
          <Button
            type="submit"
            disabled={resumeLoading || analyzeSkillGapMutation.isPending}
            className="w-full sm:w-auto gradient-primary text-primary-foreground shadow-primary gap-2"
          >
            {analyzeSkillGapMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <FileText className="size-4" />
                Analyze Resume
              </>
            )}
          </Button>
        </div>
      </form>

      <Modal
        isOpen={isAnalysisModalOpen}
        onClose={() => {
          if (!analyzeSkillGapMutation.isPending) {
            setIsAnalysisModalOpen(false);
          }
        }}
        title="Analyzing Resume"
        subtitle="Comparing your resume with the job description"
      >
        <div className="flex flex-col items-center text-center gap-4 py-6">
          {analyzeSkillGapMutation.isPending && (
            <>
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />

              <p className="text-sm text-muted-foreground max-w-sm">
                Our AI is analyzing your resume against the job description to identify skill gaps
                and improvement opportunities.
              </p>
            </>
          )}

          {analyzeSkillGapMutation.isError && (
            <>
              <Alert variant="destructive" className="text-left">
                <AlertTitle>Analysis Failed</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>

              <div className="flex justify-end w-full gap-3 ">
                <Button
                  variant="outline"
                  disabled={analyzeSkillGapMutation.isPending}
                  onClick={() => setIsAnalysisModalOpen(false)}
                >
                  Close
                </Button>
                <Button
                  onClick={() =>
                    analyzeSkillGapMutation.mutate({
                      jobDescription: formData.jobDescription,
                      resumeId: formData?.resumeId,
                      resume: formData.resume ?? undefined,
                    })
                  }
                >
                  Retry
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}
