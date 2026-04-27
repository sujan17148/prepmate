import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { Mic, Zap, Brain, Flame, FileText, Upload, Loader2, Play, AlignLeft } from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { fetchUserResumes, scheduleInterview, type ScheduleInterviewPayload } from '@/api/schedule';
import { APP_QUERY_KEYS } from '@/lib/queryKeys';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { extractError } from '@/utility/extractError';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { queryClient } from '@/services/queryClient';
import { useNavigate } from 'react-router-dom';
import Modal from '@/components/ui/modal';
import { Textarea } from '@/components/ui/textarea';
import { ResumeCardSkeleton } from '@/features/components/resume-skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const roles = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Mobile App Developer',
  'DevOps Engineer',
  'Data Engineer',
  'Data Scientist',
  'Machine Learning Engineer',
  'QA / Test Engineer',
  'Product Manager',
  'UI/UX Designer',
  'System Design Engineer',
];

const difficulties = [
  { value: 'easy', label: 'Easy', icon: Zap, description: 'Basics & fundamentals' },
  { value: 'medium', label: 'Medium', icon: Brain, description: 'Intermediate concepts' },
  { value: 'hard', label: 'Hard', icon: Flame, description: 'Advanced & system design' },
];

type Difficulty = 'easy' | 'medium' | 'hard';
type InputMode = 'resume' | 'job-description';

interface ScheduleFormData {
  role: string;
  difficulty: Difficulty;
  resumeId: string;
  resume: File | null;
  jobDescription: string;
  inputMode: InputMode;
  questionCount: number;
}

const defaultScheduleFormData: ScheduleFormData = {
  role: '',
  difficulty: 'easy',
  resumeId: '',
  resume: null,
  jobDescription: '',
  inputMode: 'job-description',
  questionCount: 10,
};

export default function InterviewSchedule() {
  const navigate = useNavigate();
  const [scheduleFormData, setScheduleFormData] =
    useState<ScheduleFormData>(defaultScheduleFormData);
  const [scheduleFormError, setScheduleFormError] = useState<string | null>(null);
  const [isScheduleSuccessModalOpen, setIsScheduleSuccessModalOpen] = useState(false);
  const [scheduledInterviewId, setScheduledInterviewId] = useState<string | null>(null);

  const {
    data: resumeData,
    isLoading: resumeLoading,
    error: resumeError,
  } = useQuery({
    queryKey: APP_QUERY_KEYS.resume.list,
    queryFn: fetchUserResumes,
  });

  const resetScheduleFormData = () => {
    setScheduleFormData((prev) => ({
      ...prev,
      resumeId: '',
      resume: null,
      jobDescription: '',
    }));
  };

  const openScheduleSuccessModal = (id: string) => {
    setScheduledInterviewId(id);
    setIsScheduleSuccessModalOpen(true);
  };
  const closeScheduleSuccessModal = () => {
    setScheduledInterviewId(null);
    setIsScheduleSuccessModalOpen(false);
  };

  const scheduleInterviewMutation = useMutation({
    mutationFn: (payload: ScheduleInterviewPayload) => scheduleInterview(payload),
    onSuccess: (data) => {
      openScheduleSuccessModal(data.id);
      toast.success('Interview scheduled successfully!');
      queryClient.invalidateQueries({ queryKey: APP_QUERY_KEYS.resume.root });
      queryClient.invalidateQueries({ queryKey: APP_QUERY_KEYS.interview.dashboard });
      queryClient.invalidateQueries({ queryKey: APP_QUERY_KEYS.interview.listInterviews({}) });
    },
    onError: (err) => {
      setScheduleFormError(extractError(err));
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScheduleFormData((prev) => ({
      ...prev,
      resume: file,
    }));
  };
  const handleScheduleInterview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setScheduleFormError(null);

    if (!scheduleFormData.role) {
      return setScheduleFormError('Role is required');
    }

    if (!scheduleFormData.difficulty) {
      return setScheduleFormError('Difficulty is required');
    }

    const count = scheduleFormData.questionCount;

    if (!count) {
      return setScheduleFormError('Interview length is required');
    }

    if (count < 7 || count > 15) {
      return setScheduleFormError('Interview length must be between 7 and 15 questions');
    }

    const hasResume = Boolean(scheduleFormData.resumeId) || Boolean(scheduleFormData.resume);
    const hasJobDescription = Boolean(scheduleFormData.jobDescription.trim());

    if (!hasResume && !hasJobDescription) {
      return setScheduleFormError('Provide a job description or select/upload a resume');
    }

    const payload: ScheduleInterviewPayload = {
      role: scheduleFormData.role,
      difficulty: scheduleFormData.difficulty,
      questionCount: count,
    };

    if (scheduleFormData.inputMode === 'job-description') {
      payload.jobDescription = scheduleFormData.jobDescription.trim();
    } else {
      if (scheduleFormData.resume) {
        payload.resume = scheduleFormData.resume;
      } else if (scheduleFormData.resumeId) {
        payload.resumeId = scheduleFormData.resumeId;
      }
    }
    scheduleInterviewMutation.mutate(payload);
  };

  return (
    <div className="max-w-3xl mx-auto py-5 px-3 space-y-4">
      <div>
        <h1 className="text-2xl font-display font-bold">Schedule Interview</h1>
        <p className="text-sm text-muted-foreground">Configure your mock interview session</p>
      </div>

      <form onSubmit={handleScheduleInterview} className="space-y-5">
        {scheduleFormError && (
          <Alert variant="destructive">
            <AlertTitle>Unable to schedule your interview</AlertTitle>
            <AlertDescription>{scheduleFormError}</AlertDescription>
          </Alert>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Target Role */}
          <Card>
            <CardHeader>
              <CardTitle>Target Role</CardTitle>
              <CardDescription>Select the position you're preparing for</CardDescription>
            </CardHeader>
            <CardContent className="-mt-2">
              <Select
                value={scheduleFormData.role}
                onValueChange={(value) => setScheduleFormData((prev) => ({ ...prev, role: value }))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a role..." />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Interview Length</CardTitle>
              <CardDescription> Choose interview depth</CardDescription>
            </CardHeader>
            <CardContent className="-mt-2">
              <Select
                value={scheduleFormData.questionCount?.toString()}
                onValueChange={(value) =>
                  setScheduleFormData((prev) => ({
                    ...prev,
                    questionCount: Number(value),
                  }))
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select interview length..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Quick Practice (7 questions)</SelectItem>
                  <SelectItem value="10">Standard Interview (10 questions)</SelectItem>
                  <SelectItem value="15">Deep Practice (15 questions)</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Difficulty Level</CardTitle>
            <CardDescription>Choose the complexity of interview questions</CardDescription>
          </CardHeader>
          <CardContent className="-mt-2">
            <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 -mt-2">
              {difficulties.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  onClick={() =>
                    setScheduleFormData((prev) => ({ ...prev, difficulty: d.value as Difficulty }))
                  }
                  className={cn(
                    'flex flex-col items-center gap-2 rounded-xl border-2 p-5 transition-all cursor-pointer',
                    scheduleFormData.difficulty === d.value
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'border-border hover:border-primary/40 hover:bg-accent/50',
                  )}
                >
                  <d.icon
                    className={cn(
                      'h-6 w-6',
                      scheduleFormData.difficulty === d.value
                        ? 'text-primary'
                        : 'text-muted-foreground',
                    )}
                  />
                  <span className="text-sm font-semibold">{d.label}</span>
                  <span className="text-xs text-muted-foreground text-center leading-tight">
                    {d.description}
                  </span>
                </button>
              ))}
            </CardContent>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Interview Context</CardTitle>
            <CardDescription>
              Provide a job description or your resume to tailor the questions
            </CardDescription>
          </CardHeader>
          <CardContent className="-mt-2">
            {/* Mode selector */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
              <button
                type="button"
                onClick={() => {
                  setScheduleFormData((prev) => ({
                    ...prev,
                    inputMode: 'job-description',
                  }));
                  resetScheduleFormData();
                }}
                className={cn(
                  'flex items-center gap-3 rounded-xl border-2 p-4 transition-all cursor-pointer text-left',
                  scheduleFormData.inputMode === 'job-description'
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-border hover:border-primary/40 hover:bg-accent/50',
                )}
              >
                <AlignLeft
                  className={cn(
                    'h-5 w-5 shrink-0',
                    scheduleFormData.inputMode === 'job-description'
                      ? 'text-primary'
                      : 'text-muted-foreground',
                  )}
                />
                <div>
                  <p className="text-sm font-semibold">Job Description</p>
                  <p className="text-xs text-muted-foreground">Paste the JD</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setScheduleFormData((prev) => ({
                    ...prev,
                    inputMode: 'resume',
                  }));
                  resetScheduleFormData();
                }}
                className={cn(
                  'flex items-center gap-3 rounded-xl border-2 p-4 transition-all cursor-pointer text-left',
                  scheduleFormData.inputMode === 'resume'
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-border hover:border-primary/40 hover:bg-accent/50',
                )}
              >
                <FileText
                  className={cn(
                    'h-5 w-5 shrink-0',
                    scheduleFormData.inputMode === 'resume'
                      ? 'text-primary'
                      : 'text-muted-foreground',
                  )}
                />
                <div>
                  <p className="text-sm font-semibold">Resume / CV</p>
                  <p className="text-xs text-muted-foreground">Upload or choose</p>
                </div>
              </button>
            </div>

            {/* Content */}
            {scheduleFormData.inputMode === 'job-description' ? (
              <Textarea
                value={scheduleFormData.jobDescription}
                onChange={(e) =>
                  setScheduleFormData((prev) => ({
                    ...prev,
                    jobDescription: e.target.value,
                  }))
                }
                placeholder="Paste the full job description here…"
                className="text-sm min-h-22"
              />
            ) : (
              <Tabs
                defaultValue="existing"
                className="w-full"
                onValueChange={() => {
                  setScheduleFormData((prev) => ({
                    ...prev,
                    resumeId: '',
                    resume: null,
                  }));
                }}
              >
                <TabsList className="w-full grid grid-cols-2 mb-4">
                  <TabsTrigger value="existing" className="flex-1 sm:flex-none gap-1.5">
                    <FileText className="h-4 w-4" />
                    Existing
                  </TabsTrigger>
                  <TabsTrigger value="upload" className="flex-1 sm:flex-none gap-1.5">
                    <Upload className="h-4 w-4" />
                    Upload New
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
                              setScheduleFormData((prev) => ({
                                ...prev,
                                resumeId: prev.resumeId === cv.id ? '' : cv.id,
                              }))
                            }
                            className={cn(
                              'flex items-center gap-3 rounded-xl border-2 p-4 text-left transition-all cursor-pointer',
                              scheduleFormData.resumeId === cv.id
                                ? 'border-primary bg-primary/5 shadow-sm'
                                : 'border-border hover:border-primary/40 hover:bg-accent/50',
                            )}
                          >
                            <FileText
                              className={cn(
                                'h-8 w-8 shrink-0',
                                scheduleFormData.resumeId === cv.id
                                  ? 'text-primary'
                                  : 'text-muted-foreground',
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
                  {scheduleFormData.resume ? (
                    <div className="flex items-center gap-3 rounded-xl border-2 border-primary bg-primary/5 p-4">
                      <Upload className="h-8 w-8 text-primary shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">
                          {scheduleFormData.resume.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {(scheduleFormData.resume.size / 1024).toFixed(0)} KB
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setScheduleFormData((prev) => ({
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
            )}
          </CardContent>
        </Card>

        <div className="flex gap-3 justify-end">
          <Button
            variant="outline"
            type="button"
            onClick={() => setScheduleFormData(defaultScheduleFormData)}
          >
            Reset
          </Button>
          <Button type="submit" disabled={resumeLoading || scheduleInterviewMutation.isPending}>
            {scheduleInterviewMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Scheduling...
              </>
            ) : (
              <>
                <Mic className="h-4 w-4" />
                Schedule
              </>
            )}
          </Button>
        </div>
      </form>

      <Modal
        title="🎉 Interview Scheduled Successfully!"
        subtitle="Your interview session has been created and is ready to start"
        isOpen={isScheduleSuccessModalOpen}
        onClose={closeScheduleSuccessModal}
      >
        <div className="pt-2 space-y-4">
          <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
            You can join the interview immediately by clicking "Start Now" or access it later
            through your dashboard anytime.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-end pt-2">
            <Button
              onClick={() => {
                navigate('/dashboard');
                setIsScheduleSuccessModalOpen(false);
              }}
              variant="outline"
            >
              Go to Dashboard
            </Button>

            <Button
              onClick={() => {
                navigate(`/interview/${scheduledInterviewId}`);
                setIsScheduleSuccessModalOpen(false);
              }}
            >
              <Play className="h-4 w-4" />
              Start Now
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
