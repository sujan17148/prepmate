import { getInterviewDetails } from '@/api/interview';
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
import { useInterviewSocket } from '@/hooks/useInterviewSocket';
import { APP_QUERY_KEYS } from '@/lib/queryKeys';
import { queryClient } from '@/services/queryClient';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

export default function Interview() {
  const { id: interviewId } = useParams();
  const navigate = useNavigate();

  const { start, resume, retake, end, status, error, setError } = useInterviewSocket({
    interviewId: interviewId!,
  });

  const isConnecting = status === 'connecting';
  const isEnding = status === 'ending';

  const {
    data: interview,
    isLoading: interviewLoading,
    error: InterviewError,
    ...interviewQuery
  } = useQuery({
    queryKey: APP_QUERY_KEYS.interview.interviewDetails({ interviewId }),
    queryFn: () => getInterviewDetails(interviewId!),
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
    refetchInterval: (query) => (query.state.data?.questionStatus === 'generating' ? 1000 : false),
    enabled: !!interviewId,
  });

  const onInterviewEnd = () => {
    end();
    navigate('/dashboard');
    queryClient.invalidateQueries({ queryKey: APP_QUERY_KEYS.interview.dashboard });
  };

  // ---------------- Render ----------------
  if (interviewLoading) return <CenteredLoader title="Loading interview..." />;
  if (InterviewError) return <ErrorState error={InterviewError} />;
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
        isLoading={interviewLoading || interviewQuery.isFetching}
        refetch={interviewQuery.refetch}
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
              questionCount={interview?.questionCount ?? 0}
              answerCount={interview?.answerCount ?? 0}
              className="hidden md:block"
            />

            <div className="min-h-100 grid grid-cols-1 md:grid-cols-2 gap-2">
              <AiMicCard voiceStatus={status} />
              <UserProfileCard voiceStatus={status} />
            </div>
          </div>

          <div className="cta flex items-center justify-center gap-2 h-fit py-5">
            {interview?.status === 'scheduled' && (
              <Button onClick={start} disabled={isConnecting}>
                {isConnecting ? 'Connecting...' : 'Start Interview'}
              </Button>
            )}

            {interview?.status === 'in_progress' && (
              <Button variant="destructive" onClick={onInterviewEnd} disabled={isEnding}>
                {isEnding ? 'Ending...' : 'End Interview'}
              </Button>
            )}

            {interview?.status === 'abandoned' && (
              <>
                <Button onClick={resume} disabled={isConnecting}>
                  {isConnecting ? 'Connecting...' : 'Resume'}
                </Button>
                <Button variant="destructive" onClick={retake} disabled={isConnecting}>
                  {isConnecting ? 'Connecting...' : 'Retake'}
                </Button>
              </>
            )}

            {interview?.status === 'completed' && (
              <>
                <Button onClick={() => navigate(`/interview/${interview.id}/feedback`)}>
                  View Feedback
                </Button>
                <Button variant="destructive" onClick={retake} disabled={isConnecting}>
                  {isConnecting ? 'Connecting...' : 'Retake'}
                </Button>
              </>
            )}
          </div>
        </div>
      </main>

      <Modal
        title="Interview Error"
        subtitle={error ? error : 'Something went wrong during the interview.'}
        isOpen={!!error}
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
              onClick={() => {
                resume();
                setError(null);
              }}
              disabled={isConnecting}
            >
              {isConnecting ? 'Connecting...' : 'Resume'}
            </Button>

            <Button
              variant="destructive"
              onClick={() => {
                retake();
                setError(null);
              }}
              disabled={isConnecting}
            >
              {isConnecting ? 'Connecting...' : 'Retake'}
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
