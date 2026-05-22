import {
  endInterview,
  getInterviewQuestions,
  resumeInterview,
  retakeInterview,
  saveAnswer,
  startInterview,
  type Interview,
  type InterviewQuestionResponse,
  type UserAnswer,
} from '@/api/interview';
import { Button } from '@/components/ui/button';
import Modal from '@/components/ui/modal';
import AiMicCard from '@/features/interview/components/aiMicCard';
import InterviewHeader from '@/features/interview/components/interviewHeader';
import {
  CenteredLoader,
  ErrorState,
  FailedState,
} from '@/features/interview/components/interviewStates';
import StatusBadge from '@/features/interview/components/statusBadge';
import UserProfileCard from '@/features/interview/components/userProfileCard';
import { useInterviewGuard } from '@/hooks/useInterviewGaurd';
import { useVoice } from '@/hooks/useVoice';
import { APP_QUERY_KEYS } from '@/lib/queryKeys';
import { queryClient } from '@/services/queryClient';
import { extractError } from '@/utility/extractError';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ChevronLeft, Loader, Mic, Phone } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export default function Interview() {
  const { id: interviewId } = useParams();
  const navigate = useNavigate();
  const [hasAcknowledgedRules, setHasAcknowledgedRules] = useState(false);

  const isSavingRef = useRef(false);
  const saveAnswerCallbackRef = useRef<(transcript: string) => void>(() => {});

  const [interviewError, setInterviewError] = useState<string | null>(null);
  const [isInterviewEndedManually, setIsInterviewEndedManually] = useState(false);

  // ---------------- Question query ----------------
  const interviewDataQuery = useQuery({
    queryKey: APP_QUERY_KEYS.interview.listQuestions({ interviewId }),
    queryFn: () => getInterviewQuestions(interviewId!),
    refetchInterval: (query) =>
      query.state.data?.interview?.questionStatus === 'generating' ? 1000 : false,
    refetchIntervalInBackground: true,
    staleTime: 0,
    enabled: !!interviewId,
  });

  const questions = interviewDataQuery.data?.questions;
  const interview = interviewDataQuery.data?.interview;
  const isInterviewDataLoading = interviewDataQuery.isLoading || interviewDataQuery.isPending;
  const interviewDataError = interviewDataQuery.error;

  const {
    voiceStatus,
    setVoiceStatus,
    speak,
    speakOnly,
    stopListening,
    stopSpeaking,
    initialVoiceError,
  } = useVoice((transcript) => saveAnswerCallbackRef.current(transcript));

  console.log(voiceStatus);
  // ---------------- Mutations ----------------

  const handleMutationError = (err: unknown) => {
    setVoiceStatus('idle');
    isSavingRef.current = false;
    setInterviewError(extractError(err) || 'Something went wrong');

    // Optimistically mark abandoned
    queryClient.setQueryData<InterviewQuestionResponse>(
      APP_QUERY_KEYS.interview.listQuestions({ interviewId }),
      (old) => (old ? { ...old, interview: { ...old.interview, status: 'abandoned' } } : old),
    );

    if (interview?.status === 'in_progress') {
      endInterviewMutation.mutate();
    }
  };

  const saveAnswerMutation = useMutation({
    mutationFn: (payload: UserAnswer) => saveAnswer(payload),
    onMutate: () => {
      isSavingRef.current = true;
      setVoiceStatus('processing');
    },
    onSuccess: (updatedInterview) => {
      setVoiceStatus('idle');
      setInterviewError(null);
      isSavingRef.current = false;
      queryClient.setQueryData<InterviewQuestionResponse>(
        APP_QUERY_KEYS.interview.listQuestions({ interviewId }),
        (old) =>
          old
            ? {
                ...old,
                interview: {
                  ...old.interview,
                  ...updatedInterview,
                },
              }
            : old,
      );

      // Speak next question if exists
      const nextIndex = updatedInterview.answerCount + 1;
      const nextQuestion = questions?.find((q) => q.questionOrder === nextIndex);
      if (nextQuestion) {
        speak(nextQuestion.questionText);
      } else {
        speakOnly('Thank you, the interview is complete.', () => {
          if (interview) endInterviewMutation.mutate();
        });
      }
    },
    onError: handleMutationError,
  });

  // Setup callback for voice hook
  useEffect(() => {
    saveAnswerCallbackRef.current = (transcript: string) => {
      if (isSavingRef.current || !interview || !questions) return;
      const currentIndex = interview.answerCount + 1;
      const question = questions.find((q) => q.questionOrder === currentIndex);
      if (!question) return;

      saveAnswerMutation.mutate({
        interviewId: interview.id,
        questionOrder: currentIndex,
        questionId: question.id,
        answerText: transcript,
      });
    };
  }, [interview, questions, saveAnswerMutation]);

  const startInterviewMutation = useMutation({
    mutationFn: () => startInterview(interview!.id),
    onSuccess: (updatedInterview) => {
      setVoiceStatus('idle');
      setInterviewError(null);
      if (!questions) return;
      const firstQuestion = questions.find((q) => q.questionOrder === 1);
      if (firstQuestion) speak(firstQuestion.questionText);
      queryClient.setQueryData<InterviewQuestionResponse>(
        APP_QUERY_KEYS.interview.listQuestions({ interviewId }),
        (old) =>
          old
            ? {
                ...old,
                interview: {
                  ...old.interview,
                  ...updatedInterview,
                },
              }
            : old,
      );
    },
    onError: handleMutationError,
  });

  const endInterviewMutation = useMutation({
    mutationFn: () => endInterview(interview!.id),
    onMutate: () => {
      stopListening();
      stopSpeaking();
      setVoiceStatus('idle');
    },
    onSuccess: (updatedInterview) => {
      setInterviewError(null);
      queryClient.invalidateQueries({ queryKey: APP_QUERY_KEYS.interview.dashboard });
      queryClient.invalidateQueries({ queryKey: APP_QUERY_KEYS.interview.listInterviews({}) });
      queryClient.setQueryData<InterviewQuestionResponse>(
        APP_QUERY_KEYS.interview.listQuestions({ interviewId }),
        (old) =>
          old
            ? {
                ...old,
                interview: {
                  ...old.interview,
                  ...updatedInterview,
                },
              }
            : old,
      );

      if (updatedInterview.status === 'completed') navigate(`/interview/${interviewId}/feedback`);
    },
    onError: (err) => {
      setVoiceStatus('idle');
      setInterviewError(extractError(err) || 'Failed to end interview');
    },
  });

  const resumeInterviewMutation = useMutation({
    mutationFn: () => resumeInterview(interview!.id),
    onSuccess: (updatedInterview) => {
      setVoiceStatus('idle');
      setInterviewError(null);
      setIsInterviewEndedManually(false);
      queryClient.setQueryData<InterviewQuestionResponse>(
        APP_QUERY_KEYS.interview.listQuestions({ interviewId }),
        (old) =>
          old
            ? {
                ...old,
                interview: {
                  ...old.interview,
                  ...updatedInterview,
                },
              }
            : old,
      );

      const nextIndex = updatedInterview.answerCount + 1;
      const nextQuestion = questions?.find((q) => q.questionOrder === nextIndex);
      if (nextQuestion) speak(nextQuestion.questionText);
    },
    onError: handleMutationError,
  });

  const retakeInterviewMutation = useMutation({
    mutationFn: () => retakeInterview(interview!.id),
    onMutate: () => setVoiceStatus('processing'),
    onSuccess: (updatedInterview) => {
      setVoiceStatus('idle');
      setInterviewError(null);
      setIsInterviewEndedManually(false);
      queryClient.setQueryData<InterviewQuestionResponse>(
        APP_QUERY_KEYS.interview.listQuestions({ interviewId }),
        (old) =>
          old
            ? {
                ...old,
                interview: {
                  ...old.interview,
                  ...updatedInterview,
                },
              }
            : old,
      );

      const firstQuestion = questions?.find((q) => q.questionOrder === 1);
      if (firstQuestion) speak(firstQuestion.questionText);
    },
    onError: handleMutationError,
  });

  // -----------interview gaurd---------------

  const handleAbandon = useCallback(() => {
    stopListening();
    stopSpeaking();
    endInterviewMutation.mutate();
  }, [stopListening, stopSpeaking, endInterviewMutation]);

  useInterviewGuard({
    interviewId: interview?.id ?? '',
    isActive: interview?.status === 'in_progress',
    voiceStatus,
    onAbandon: handleAbandon,
  });

  // ---------------- Render ----------------
  if (isInterviewDataLoading) return <CenteredLoader title="Loading interview..." />;
  if (interviewDataError) return <ErrorState error={interviewDataError} />;
  if (interview?.questionStatus === 'generating')
    return (
      <CenteredLoader
        title="Preparing your interview"
        subtitle="Generating questions, this may take a few seconds"
      />
    );
  if (interview?.questionStatus === 'failed')
    return (
      <FailedState
        message="We couldn’t generate interview questions this time."
        isLoading={interviewDataQuery.isLoading || interviewDataQuery.isFetching}
        refetch={interviewDataQuery.refetch}
      />
    );

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b border-border bg-card/60 backdrop-blur-md">
        <nav className="max-w-5xl px-3 h-16 mx-auto flex items-center justify-between">
          <span className="text-xl font-display font-bold text-primary">Prepmate</span>
          <StatusBadge status={interview?.status ?? 'scheduled'} />
        </nav>
      </div>

      {/* Main content */}
      <main className="max-w-4xl p-3 mx-auto flex flex-col min-h-[calc(100dvh-100px)]">
        <div className="grow flex flex-col items-center justify-center gap-3">
          <div className="top-section w-full space-y-2">
            <InterviewHeader
              role={interview?.role ?? ''}
              difficulty={interview?.difficultyLevel ?? ''}
              questionCount={interview?.questionCount ?? 0}
              answerCount={interview?.answerCount ?? 0}
              className="hidden md:block"
            />

            <div className="min-h-100 grid grid-cols-1 md:grid-cols-2 gap-2">
              <AiMicCard voiceStatus={voiceStatus} />
              <UserProfileCard voiceStatus={voiceStatus} />
            </div>
          </div>

          <div className="cta flex items-center justify-center gap-2 h-fit py-5">
            {interview?.status === 'scheduled' && (
              <Button
                onClick={() => startInterviewMutation.mutate()}
                disabled={startInterviewMutation.isPending}
              >
                {startInterviewMutation.isPending ? (
                  <Loader className="animate-spin size-4" />
                ) : (
                  <Mic className="size-4" />
                )}
                Start Interview
              </Button>
            )}

            {interview?.status === 'in_progress' && (
              <Button
                variant="destructive"
                onClick={() => {
                  endInterviewMutation.mutate();
                  setIsInterviewEndedManually(true);
                }}
                disabled={endInterviewMutation.isPending}
              >
                {endInterviewMutation.isPending ? (
                  <Loader className="animate-spin size-4" />
                ) : (
                  <Phone className="size-4" />
                )}
                End Interview
              </Button>
            )}

            {(interview?.status === 'abandoned' || interview?.status === 'completed') && (
              <Button
                onClick={() => resumeInterviewMutation.mutate()}
                disabled={resumeInterviewMutation.isPending}
              >
                {resumeInterviewMutation.isPending ? (
                  <Loader className="animate-spin size-4" />
                ) : (
                  <Mic className="size-4" />
                )}
                Resume Interview
              </Button>
            )}

            {(interview?.status === 'abandoned' || interview?.status === 'completed') && (
              <Button
                variant="destructive"
                onClick={() => retakeInterviewMutation.mutate()}
                disabled={retakeInterviewMutation.isPending}
              >
                {retakeInterviewMutation.isPending ? (
                  <Loader className="animate-spin size-4" />
                ) : (
                  <Loader className="size-4" />
                )}
                Retake Interview
              </Button>
            )}
          </div>
        </div>
      </main>

      {/* rules modal  */}
      <Modal
        title="Before You Begin"
        subtitle="Please read the interview guidelines"
        isOpen={!initialVoiceError && interview?.status === 'scheduled' && !hasAcknowledgedRules}
        onClose={() => setHasAcknowledgedRules(true)}
      >
        <div className="space-y-4">
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex gap-2">
              <span>🎤</span>
              <span>
                Speak clearly into your microphone. The system will automatically detect when you
                finish answering after a brief pause.
              </span>
            </li>
            <li className="flex gap-2">
              <span>🌐</span>
              <span>
                For the best experience, use{' '}
                <strong className="text-foreground">Chrome or Edge</strong>. Other browsers may not
                fully support voice features.
              </span>
            </li>
            <li className="flex gap-2">
              <span>📡</span>
              <span>
                Stay connected. If you go offline or close the tab, your interview will be
                automatically saved and marked as abandoned.
              </span>
            </li>
            <li className="flex gap-2">
              <span>💤</span>
              <span>
                If no activity is detected for a while, the interview will be automatically ended to
                preserve your progress.
              </span>
            </li>
            <li className="flex gap-2">
              <span>🔄</span>
              <span>
                If something goes wrong, you can always resume or retake from where you left off.
              </span>
            </li>
          </ul>
          <div className="cta flex items-center justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setHasAcknowledgedRules(true)}
              disabled={startInterviewMutation.isPending}
            >
              Close
            </Button>
            <Button
              onClick={() => {
                startInterviewMutation.mutate();
                setHasAcknowledgedRules(true);
              }}
              disabled={startInterviewMutation.isPending}
            >
              {startInterviewMutation.isPending ? (
                <Loader className="animate-spin size-4" />
              ) : (
                <Mic className="size-4" />
              )}
              Start Interview
            </Button>
          </div>
        </div>
      </Modal>

      {/* initial error modal  */}
      <Modal
        title="Voice Features Not Supported"
        subtitle={initialVoiceError ?? 'Something went wrong with voice'}
        isOpen={Boolean(initialVoiceError)}
        onClose={() => {}}
      >
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            To continue using voice-based interviews, please open this page in a supported browser
            like <b>Google Chrome</b> or <b>Microsoft Edge</b>.
          </p>

          <p className="text-sm text-muted-foreground">
            Your interview progress is safe. You can resume or retake the interview once you switch
            browsers.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </Button>

            <Button onClick={() => window.location.reload()}>Refresh Page</Button>
          </div>
        </div>
      </Modal>

      <Modal
        title="Interview Error"
        subtitle={
          voiceStatus === 'error'
            ? 'A voice error occurred. This may have happened due to inactivity or a microphone issue. You can try resuming.'
            : (interviewError ?? 'Something went wrong during the interview.')
        }
        isOpen={!initialVoiceError && (Boolean(interviewError) || voiceStatus === 'error')}
        onClose={() => {}}
      >
        <div className="space-y-4">
          <div>
            <p className="text-xs text-yellow-600 mb-1">
              Warning: Retaking will erase current progress.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2  md:gap-4">
            <Button
              onClick={() => resumeInterviewMutation.mutate()}
              disabled={resumeInterviewMutation.isPending}
            >
              {resumeInterviewMutation.isPending ? 'Resuming...' : 'Resume Interview'}
            </Button>

            <Button
              onClick={() => retakeInterviewMutation.mutate()}
              disabled={retakeInterviewMutation.isPending}
              variant="destructive"
            >
              {retakeInterviewMutation.isPending ? 'Resetting...' : 'Retake Interview'}
            </Button>
          </div>
          <Button variant="outline" onClick={() => navigate('/dashboard')} className="w-full">
            <ChevronLeft strokeWidth={2.7} /> Go to Dashboard
          </Button>
        </div>
      </Modal>

      <Modal
        title="Interview Abandoned"
        subtitle="You ended this interview before completing all questions."
        isOpen={isInterviewEndedManually}
        onClose={() => {}}
      >
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Your interview was marked as <b>abandoned</b>. You can resume from where you left off or
            retake the interview from the beginning.
          </p>

          <p className="text-sm text-muted-foreground">
            <b>Note:</b> Retaking the interview will permanently remove all your previous answers
            for this session.
          </p>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2  md:gap-4">
            <Button
              onClick={() => resumeInterviewMutation.mutate()}
              disabled={resumeInterviewMutation.isPending}
            >
              {resumeInterviewMutation.isPending ? 'Resuming...' : 'Resume Interview'}
            </Button>

            <Button
              onClick={() => retakeInterviewMutation.mutate()}
              disabled={retakeInterviewMutation.isPending}
              variant="destructive"
            >
              {retakeInterviewMutation.isPending ? 'Resetting...' : 'Retake Interview'}
            </Button>
          </div>
          <Button variant="outline" onClick={() => navigate('/dashboard')} className="w-full">
            <ChevronLeft strokeWidth={2.7} /> Go to Dashboard
          </Button>
        </div>
      </Modal>
    </div>
  );
}
