import {
  endInterview,
  getInterviewQuestions,
  resumeInterview,
  retakeInterview,
  saveAnswer,
  startInterview,
  type Interview,
  type UserAnswer,
} from '@/api/interview';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Modal from '@/components/ui/modal';
import AiMicCard from '@/features/interview/components/aiMicCard';
import {
  ErrorState,
  FailedState,
  GeneratingState,
  LoadingState,
} from '@/features/interview/components/interviewStates';
import UserProfileCard from '@/features/interview/components/userProfileCard';
import { useInterviewGuard } from '@/hooks/useInterviewGaurd';
import { useVoice } from '@/hooks/useVoice';
import { APP_QUERY_KEYS } from '@/lib/queryKeys';
import { queryClient } from '@/services/queryClient';
import { extractError } from '@/utility/extractError';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Loader, Mic, Phone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export default function Interview() {
  const { id: interviewId } = useParams();
  const navigate = useNavigate();
  const isSavingRef = useRef(false);
  const saveAnswerCallbackRef = useRef<(transcript: string) => void>(() => {});

  const interviewDataQuery = useQuery({
    queryKey: APP_QUERY_KEYS.interview.listQuestions({ interviewId }),
    queryFn: () => getInterviewQuestions(interviewId!),
    refetchInterval: (query) => {
      return query.state.data?.interview?.questionStatus === 'generating' ? 1000 : false;
    },
    refetchIntervalInBackground: true,
    staleTime: 0,
    enabled: !!interviewId,
  });

  const questions = interviewDataQuery?.data?.questions;
  const isInterviewDataLoading = interviewDataQuery?.isLoading || interviewDataQuery.isPending;
  const interviewDataError = interviewDataQuery?.error;

  const [localInterview, setLocalInterview] = useState<Interview | null>(null);
  const [localQuestionIndex, setLocalQuestionIndex] = useState(1);
  const [interviewError, setInterviewError] = useState<string | null>(null);

  // refs to always have latest values inside callbacks
  const localQuestionIndexRef = useRef(localQuestionIndex);
  const localInterviewRef = useRef(localInterview);
  const questionsRef = useRef(questions);

  useEffect(() => {
    localQuestionIndexRef.current = localQuestionIndex;
  }, [localQuestionIndex]);

  useEffect(() => {
    localInterviewRef.current = localInterview;
  }, [localInterview]);

  useEffect(() => {
    questionsRef.current = questions;
  }, [questions]);

  useEffect(() => {
    if (!interviewDataQuery?.data?.interview) return;
    const interview = interviewDataQuery.data.interview;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocalInterview(interview);
    setLocalQuestionIndex(interview.answerCount + 1);
  }, [interviewDataQuery?.data]);

  const { speak, stopListening, speakOnly, stopSpeaking, voiceStatus, setVoiceStatus } = useVoice(
    (transcript) => saveAnswerCallbackRef.current(transcript),
  );
  /** ------------------------- Mutations ------------------------- */

  const saveAnswerMutation = useMutation({
    mutationFn: (payload: UserAnswer) => saveAnswer(payload),
    onMutate: () => {
      setVoiceStatus('processing');
    },
    onSuccess: (_, payload) => {
      isSavingRef.current = false; // unlock
      const currentInterview = localInterviewRef.current;
      const currentQuestions = questionsRef.current;
      if (!currentInterview || !currentQuestions) return;

      const nextIndex = payload.questionOrder + 1;
      const nextQuestion = currentQuestions.find((q) => q.questionOrder === nextIndex);

      setLocalQuestionIndex(nextIndex);
      setLocalInterview((prev) =>
        prev ? { ...prev, answerCount: (prev.answerCount ?? 0) + 1 } : prev,
      );
      setVoiceStatus('idle');

      if (!nextQuestion) {
        speakOnly('Thank you, the interview is complete.', () => {
          endInterviewMutation.mutate(currentInterview.id);
        });
        return;
      }
      speak(nextQuestion.questionText);
    },
    onError: (err) => {
      isSavingRef.current = false; // unlock on error too
      setVoiceStatus('idle');
      setInterviewError(extractError(err) || 'Something went wrong during the interview');
    },
  });

  useEffect(() => {
    saveAnswerCallbackRef.current = (transcript: string) => {
      if (isSavingRef.current) return; // already saving, ignore
      const currentInterview = localInterviewRef.current;
      const currentIndex = localQuestionIndexRef.current;
      const currentQuestions = questionsRef.current;
      if (!currentInterview || !currentQuestions) return;
      const question = currentQuestions.find((q) => q.questionOrder === currentIndex);
      if (!question) return;
      isSavingRef.current = true; // lock
      saveAnswerMutation.mutate({
        interviewId: currentInterview.id,
        questionOrder: currentIndex,
        answer: transcript,
        questionId: question.id,
      });
    };
  }, [saveAnswerMutation]);

  const startInterviewMutation = useMutation({
    mutationFn: (interviewId: string) => startInterview(interviewId),
    onMutate: () => {
      queryClient.invalidateQueries({ queryKey: APP_QUERY_KEYS.interview.root });
    },
    onSuccess: () => {
      setLocalInterview((prev) => (prev ? { ...prev, status: 'in_progress' } : prev));
      setInterviewError(null);
      const firstQuestion = questionsRef.current?.find((q) => q.questionOrder === 1);
      if (!firstQuestion) return;
      speak(
        `Welcome! Let's get started with your interview. Here's your first question: ${firstQuestion.questionText}`,
      );
    },
    onError: (err) => {
      setLocalInterview((prev) => (prev ? { ...prev, status: 'scheduled' } : prev));
      setVoiceStatus('idle');
      setInterviewError(extractError(err) || 'Something went wrong while starting the interview');
    },
  });

  const endInterviewMutation = useMutation({
    mutationFn: (interviewId: string) => endInterview(interviewId),
    onMutate: () => {
      stopListening();
      stopSpeaking();
      setVoiceStatus('idle');
    },
    onSuccess: () => {
      setInterviewError(null);
      queryClient.invalidateQueries({ queryKey: APP_QUERY_KEYS.interview.root });
      const status = localInterviewRef.current?.status;
      if (status === 'completed') {
        navigate(`/interview/${interviewId}/feedback`);
      }
    },
    onError: (err) => {
      setVoiceStatus('idle');
      setInterviewError(extractError(err) || 'Error ending the interview.');
    },
  });

  const resumeInterviewMutation = useMutation({
    mutationFn: (interviewId: string) => resumeInterview(interviewId),
    onSuccess: () => {
      setInterviewError(null);
      setLocalInterview((prev) => (prev ? { ...prev, status: 'in_progress' } : prev));
      queryClient.invalidateQueries({ queryKey: APP_QUERY_KEYS.interview.root });
      const currentQuestion = questionsRef.current?.find(
        (q) => q.questionOrder === localQuestionIndexRef.current,
      );
      if (currentQuestion) speak(currentQuestion.questionText);
    },
    onError: (err) => {
      setLocalInterview((prev) => (prev ? { ...prev, status: 'abandoned' } : prev));
      setVoiceStatus('idle');
      setInterviewError(extractError(err) || 'Error resuming the interview.');
    },
  });

  const retakeInterviewMutation = useMutation({
    mutationFn: (interviewId: string) => retakeInterview(interviewId),
    onSuccess: () => {
      setInterviewError(null);
      queryClient.invalidateQueries({ queryKey: APP_QUERY_KEYS.interview.root });
      setLocalQuestionIndex(1);
      setLocalInterview((prev) =>
        prev ? { ...prev, answerCount: 0, status: 'in_progress' } : prev,
      );
      const firstQuestion = questionsRef.current?.find((q) => q.questionOrder === 1);
      if (firstQuestion) speak(firstQuestion.questionText);
    },
    onError: (err) => {
      setVoiceStatus('idle');
      setInterviewError(extractError(err) || 'Error retaking the interview.');
    },
  });

  /** ------------------------- Auto end on error ------------------------- */
  useEffect(() => {
    if (!interviewError) return;
    if (localInterviewRef.current?.status === 'in_progress') {
      endInterviewMutation.mutate(localInterviewRef.current.id);
    }
  }, [interviewError, endInterviewMutation]);

  /** ------------------------- Guard for tab leave / refresh ------------------------- */
  useInterviewGuard({
    isActive: localInterview?.status === 'in_progress',
    onEnd: () => {
      stopListening();
      stopSpeaking();
      if (localInterview) endInterviewMutation.mutate(localInterview.id);
    },
    apiEndpoint: `/api/interviews/${localInterview?.id}/end`,
  });

  if (isInterviewDataLoading) return <LoadingState />;
  if (interviewDataError) return <ErrorState error={interviewDataError} />;
  if (localInterview?.questionStatus === 'generating') return <GeneratingState />;
  if (localInterview?.questionStatus === 'failed')
    return <FailedState refetch={interviewDataQuery.refetch} />;

  return (
    localInterview?.questionStatus === 'ready' && (
      <div className="min-h-screen">
        <div className="border-b border-border bg-card/60 backdrop-blur-md">
          <nav className="max-w-5xl h-16 mx-auto flex items-center justify-between">
            <div className="flex items-center">
              <span className="text-xl font-display font-bold text-primary">Prepmate</span>
            </div>
            <Badge
              variant="outline"
              className={localInterview.status !== 'in_progress' ? 'opacity-50' : ''}
            >
              Question {localInterview.status === 'in_progress' ? localQuestionIndex : '?'} of{' '}
              {localInterview.questionsCount}
            </Badge>
          </nav>
        </div>

        <main className="max-w-4xl mx-auto flex flex-col min-h-[calc(100dvh-100px)]">
          <div className="grow flex flex-col items-center justify-center gap-3">
            <div className="top-section w-full min-h-100 grid grid-cols-1 md:grid-cols-2 border border-border divide-x">
              <AiMicCard voiceStatus={voiceStatus} />
              <UserProfileCard voiceStatus={voiceStatus} />
            </div>
            <div className="cta flex items-center justify-center gap-2 h-fit py-5">
              {localInterview.status === 'scheduled' && (
                <Button
                  onClick={() => startInterviewMutation.mutate(localInterview.id)}
                  disabled={startInterviewMutation.isPending}
                >
                  {startInterviewMutation.isPending ? (
                    <Loader className="animate-spin mr-2 h-4 w-4" />
                  ) : (
                    <Mic className="mr-2" />
                  )}
                  Start Interview
                </Button>
              )}
              {localInterview.status === 'in_progress' && (
                <Button
                  variant="destructive"
                  onClick={() => endInterviewMutation.mutate(localInterview.id)}
                  disabled={endInterviewMutation.isPending}
                >
                  {endInterviewMutation.isPending ? (
                    <Loader className="animate-spin mr-2 h-4 w-4" />
                  ) : (
                    <Phone className="mr-2" />
                  )}
                  End Interview
                </Button>
              )}

              {localInterview.status === 'abandoned' && (
                <Button
                  onClick={() => resumeInterviewMutation.mutate(localInterview.id)}
                  disabled={resumeInterviewMutation.isPending}
                >
                  {resumeInterviewMutation.isPending ? (
                    <Loader className="animate-spin mr-2 h-4 w-4" />
                  ) : (
                    <Mic className="mr-2" />
                  )}
                  Resume Interview
                </Button>
              )}
              {(localInterview.status === 'abandoned' || localInterview.status === 'completed') && (
                <Button
                  variant="destructive"
                  onClick={() => retakeInterviewMutation.mutate(localInterview.id)}
                  disabled={retakeInterviewMutation.isPending}
                >
                  {retakeInterviewMutation.isPending ? (
                    <Loader className="animate-spin mr-2 h-4 w-4" />
                  ) : (
                    <Loader className="mr-2" />
                  )}
                  Retake Interview
                </Button>
              )}
            </div>
          </div>
        </main>

        <Modal
          title="Voice Not Supported"
          subtitle="This browser doesn't fully support voice features."
          isOpen={voiceStatus === 'error'}
          onClose={() => {}}
        >
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Voice input and speech output are not working in this browser. Please open this page
              in <b>Google Chrome</b> (or Edge). We’re actively working on broader browser support.
            </p>

            <div className="flex items-center justify-end gap-3">
              <Button variant="outline" asChild>
                <a href="/dashboard">Go to Dashboard</a>
              </Button>

              <Button asChild>
                <a href={`googlechrome://${window.location.href.replace(/^https?:\/\//, '')}`}>
                  Open in Chrome
                </a>
              </Button>
            </div>
          </div>
        </Modal>

        <Modal
          title="Interview Error"
          subtitle={interviewError ?? 'Something went wrong during the interview.'}
          isOpen={Boolean(interviewError)}
          onClose={() => {}}
        >
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{interviewError}</p>
            <p className="text-sm text-muted-foreground">
              Retaking will remove all your progress so far.
            </p>

            <div className="flex items-center justify-end gap-3">
              <Button onClick={() => resumeInterviewMutation.mutate(localInterview.id)}>
                <Mic className="mr-2" />
                Resume Interview
              </Button>

              {/* <Button
                variant="destructive"
                onClick={() => {
                  retakeInterviewMutation.mutate(localInterview.id);
                  closeInterviewErrorModal();
                }}
              >
                <Loader className="mr-2" />
                Retake Interview
              </Button> */}

              <Button variant="outline" asChild>
                <a href="/dashboard">Go to Dashboard</a>
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    )
  );
}
