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
import { Mic, Zap, Brain, Flame, FileText, Upload, Loader2, Play } from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  fetchUserResumes,
  scheduleInterview,
  type ScheduleInterviewPayload,
} from '@/api/interview';
import { APP_QUERY_KEYS } from '@/lib/queryKeys';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { extractError } from '@/utility/extractError';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { queryClient } from '@/services/queryClient';
import { useNavigate } from 'react-router-dom';
import Modal from '@/components/ui/modal';

const roles = [
  'Intern',
  'Junior Developer',
  'Frontend Developer',
  'Backend Developer',
  'Fullstack Developer',
  'Senior Frontend',
  'Senior Backend',
  'Senior Fullstack',
  'DevOps Engineer',
  'Data Scientist',
  'Product Manager',
];

const difficulties = [
  { value: 'easy', label: 'Easy', icon: Zap, description: 'Basics & fundamentals' },
  { value: 'medium', label: 'Medium', icon: Brain, description: 'Intermediate concepts' },
  { value: 'hard', label: 'Hard', icon: Flame, description: 'Advanced & system design' },
];

type Difficulty = 'easy' | 'medium' | 'hard';

interface ScheduleFormData {
  role: string;
  difficulty: Difficulty;
  resumeId: string;
  resume: File | null;
}

const defaultScheduleFormData: ScheduleFormData = {
  role: '',
  difficulty: 'easy',
  resumeId: '',
  resume: null,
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
    },
    onError: (err) => {
      setScheduleFormError(extractError(err));
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !files[0]) return;
    setScheduleFormData((prev) => ({
      ...prev,
      resume: files[0],
    }));
  };
  const handleScheduleInterview = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setScheduleFormError(null);
    if (!scheduleFormData.role) {
      setScheduleFormError('Role is required');
    }
    if (!scheduleFormData.difficulty) {
      setScheduleFormError('Difficulty is required');
    }
    if (!scheduleFormData.resumeId && !scheduleFormData.resume) {
      setScheduleFormError('Set an existing resume or upload a new one');
    }
    const payload: Partial<ScheduleInterviewPayload> = {
      role: scheduleFormData.role,
      difficulty: scheduleFormData.difficulty,
    };
    if (scheduleFormData.resume) {
      payload.resume = scheduleFormData.resume;
    } else if (scheduleFormData.resumeId) {
      payload.resumeId = scheduleFormData.resumeId;
    }
    scheduleInterviewMutation.mutate(payload as ScheduleInterviewPayload);
  };

  return (
    <div className="max-w-3xl mx-auto py-4 md:py-8 space-y-5">
      <div>
        <h1 className="text-2xl font-display font-bold">Schedule Interview</h1>
        <p className="text-sm text-muted-foreground">Configure your mock interview session</p>
      </div>

      <form onSubmit={handleScheduleInterview} className="space-y-5">
        {scheduleFormError && (
          <Alert variant="destructive">
            <AlertTitle>Unable to load Schedule Interview</AlertTitle>
            <AlertDescription>{scheduleFormError}</AlertDescription>
          </Alert>
        )}
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <Label className="text-base font-display font-semibold  block">Target Role</Label>
          <p className="text-sm text-muted-foreground mb-4">
            Select the position you're preparing for
          </p>
          <Select
            value={scheduleFormData.role}
            onValueChange={(value) => setScheduleFormData((prev) => ({ ...prev, role: value }))}
          >
            <SelectTrigger className="w-full sm:w-80">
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
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <Label className="text-base font-display font-semibold block">Difficulty Level</Label>
          <p className="text-sm text-muted-foreground mb-4">
            Choose the complexity of interview questions
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <Label className="text-base font-display font-semibold mb-3 block">Resume</Label>
          <p className="text-sm text-muted-foreground mb-4">
            Choose an existing resume or upload a new one
          </p>
          <Tabs
            defaultValue="existing"
            onValueChange={() => {
              setScheduleFormData((prev) => ({
                ...prev,
                resumeId: '',
                resume: null,
              }));
            }}
          >
            <TabsList className="mb-4">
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
              {resumeError && (
                <Alert variant="destructive">
                  <AlertTitle>Unable to load Your Resumes</AlertTitle>
                  <AlertDescription>{extractError(resumeError)}</AlertDescription>
                </Alert>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {!resumeLoading &&
                  !resumeError &&
                  resumeData &&
                  (resumeData.length > 0 ? (
                    resumeData.map((cv) => (
                      <button
                        key={cv.id}
                        type="button"
                        onClick={() =>
                          setScheduleFormData((prev) => ({ ...prev, resumeId: cv.id }))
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
                            {Number(cv.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                      </button>
                    ))
                  ) : (
                    <p className="text-xs text-destructive">No CV uploaded yet</p>
                  ))}
              </div>
            </TabsContent>
            <TabsContent value="upload">
              <Input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="text-sm max-w-sm"
              />
            </TabsContent>
          </Tabs>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2 pb-8">
          <Button variant="outline" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={resumeLoading || scheduleInterviewMutation.isPending}
            className="w-full sm:w-auto gradient-primary text-primary-foreground shadow-primary gap-2"
          >
            {scheduleInterviewMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Scheduling...
              </>
            ) : (
              <>
                <Mic className="h-4 w-4" />
                Schedule & Start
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
