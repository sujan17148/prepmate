import { getFeedbackQA, getInterviewFeedback, type Interview } from '@/api/feedback';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  CenteredLoader,
  ErrorState,
  FailedState,
} from '@/features/interview/components/interviewStates';
import { QAAccordion, QASkeleton } from '@/features/interview/components/QAAccordian';
import { ScoreRing } from '@/features/interview/components/scoreRing';
import { APP_QUERY_KEYS } from '@/lib/queryKeys';
import { formatDate } from '@/utility/formatDate';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle, FileText, Layers, Lightbulb, MessageSquare, Star } from 'lucide-react';
import { useParams } from 'react-router-dom';

type InterviewNameProps = Pick<Interview, 'role' | 'finishedAt'>;

const constructInterviewName = (interview: InterviewNameProps): string => {
  const rolePart = interview.role || 'Interview';
  const datePart = formatDate(interview.finishedAt);
  return `${rolePart} Interview${datePart ? ` - ${datePart}` : ''}`;
};
const getScoreBadgeText = (overallScore: number): string => {
  switch (true) {
    case overallScore <= 2.5:
      return 'Needs Improvement';
    case overallScore <= 5:
      return 'Average Performance';
    case overallScore <= 7.5:
      return 'Good Performance';
    case overallScore <= 10:
      return 'Excellent Performance';
    default:
      return 'Unknown Performance';
  }
};
const getScoreBadgeClassName = (overallScore: number): string => {
  switch (true) {
    case overallScore <= 2.5:
      return 'bg-red-500 text-white';
    case overallScore <= 5:
      return 'bg-yellow-500 text-white';
    case overallScore <= 7.5:
      return 'bg-blue-500 text-white';
    case overallScore <= 10:
      return 'bg-green-500 text-white';
    default:
      return 'bg-gray-500 text-white';
  }
};

export default function InterviewFeedback() {
  const { id: interviewId } = useParams();

  // ---------------- Feedback Query ----------------
  const feedbackQuery = useQuery({
    queryKey: APP_QUERY_KEYS.interview.feedback.listFeedback({ interviewId }),
    queryFn: () => getInterviewFeedback(interviewId!),
    enabled: !!interviewId,
    refetchInterval: (query) =>
      query.state.data?.interview.scoreStatus === 'processing' ? 1000 : false,
    refetchIntervalInBackground: true,
    staleTime: 0,
    retry: 0,
  });

  // ---------------- QA Query ----------------
  const qaQuery = useQuery({
    queryKey: APP_QUERY_KEYS.interview.feedback.listQA({ interviewId }),
    queryFn: () => getFeedbackQA(interviewId!),
    enabled: !!interviewId && feedbackQuery.data?.interview.scoreStatus === 'generated',
    staleTime: 5 * 60 * 1000,
  });

  if (feedbackQuery.isLoading) return <CenteredLoader title="Loading feedback..." />;
  if (feedbackQuery.error) return <ErrorState error={feedbackQuery.error} />;

  const interview = feedbackQuery?.data?.interview;
  const scores = feedbackQuery?.data?.scores;

  if (interview && interview.scoreStatus === 'processing') {
    return <CenteredLoader title="" subtitle="" />;
  }

  if (interview && interview.scoreStatus === 'failed') {
    return (
      <FailedState
        message="We couldn’t generate your interview feedback this time."
        isLoading={feedbackQuery.isLoading || feedbackQuery.isFetching}
        refetch={feedbackQuery.refetch}
      />
    );
  }
  if (interview && interview.scoreStatus !== 'generated') {
    return <ErrorState error="Invalid feedback state. Please try again later." />;
  }

  const scoreArray = [
    {
      title: 'Relevance',
      value: scores?.relevanceScore ?? 0,
      icon: <CheckCircle className="w-5 h-5 text-blue-500" />,
    },
    {
      title: 'Clarity',
      value: scores?.clarityScore ?? 0,
      icon: <FileText className="w-5 h-5 text-green-500" />,
    },
    {
      title: 'Completeness',
      value: scores?.completenessScore ?? 0,
      icon: <Layers className="w-5 h-5 text-yellow-500" />,
    },
  ];

  const infoArray = [
    {
      title: 'Feedback',
      icon: <MessageSquare className="w-5 h-5 text-red-500" />,
      items: scores?.feedback ?? [],
    },
    {
      title: 'Suggestions',
      icon: <Lightbulb className="w-5 h-5 text-blue-500" />,
      items: scores?.suggestions ?? [],
    },
  ];

  const interviewTitle = constructInterviewName(interview!);

  return (
    <div className="max-w-5xl mx-auto py-5 space-y-6 px-4">
      <section>
        <h1 className="text-2xl font-display font-bold">Interview Feedback</h1>
        <p className="text-muted-foreground mt-1">{interviewTitle}</p>
      </section>

      <div className="rounded-xl border bg-card p-8 shadow-card flex flex-col items-center">
        <p className="text-sm text-muted-foreground mb-3">Overall Score</p>

        <div className="relative flex items-center justify-center">
          <ScoreRing score={scores?.overallScore ?? 0} strokeWidth={7} />
          <span className="absolute text-3xl font-bold">{scores?.overallScore ?? 0}</span>
        </div>

        <p className="text-xs text-muted-foreground mt-2">out of 10</p>
        <Badge
          className={`mt-3 border-0 ${
            scores ? getScoreBadgeClassName(scores.overallScore) : 'bg-gray-500 text-white'
          }`}
        >
          {scores ? getScoreBadgeText(scores.overallScore) : 'Unknown Performance'}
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

      {/* feedback section         */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {infoArray.map((info) => (
          <Card key={info.title}>
            <CardHeader className="flex items-center gap-2">
              {info.icon}
              <CardTitle className="text-sm font-medium">{info.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc pl-4 space-y-2">
                {info.items.map((item, index) => (
                  <li key={index} className="text-sm marker:text-primary">
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* QA section   */}
      <Card>
        <CardHeader className="flex items-center gap-2">
          <Star className="text-primary size-4.5" />
          <CardTitle className="text-sm font-medium">Questions & Answers</CardTitle>
        </CardHeader>

        <CardContent>
          {qaQuery.isLoading &&
            Array.from({ length: 5 }).map((_, index) => <QASkeleton key={index} />)}

          {qaQuery.error && <p className="text-sm text-destructive">Failed to load answers.</p>}

          {qaQuery.data && <QAAccordion items={qaQuery.data} />}
        </CardContent>
      </Card>
    </div>
  );
}
