import { fetchInterviewDashboard, mapAverageScore } from '@/api/dashboard';
import { deleteInterview, type InterviewStatus } from '@/api/interview';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { MetricsCardProps } from '@/components/ui/metricsCard';
import MetricsCard from '@/components/ui/metricsCard';
import { RowActionsMenu, type RowAction } from '@/components/ui/row-action-menu';
import { renderEmptyState } from '@/components/ui/table-states';
import { useAuthContext } from '@/context/authContext';
import { CenteredLoader, ErrorState } from '@/features/interview/components/interviewStates';
import { useInvalidateInterviews } from '@/hooks/useInvalidateInterview';
import { APP_QUERY_KEYS } from '@/lib/queryKeys';
import { formatDate } from '@/utility/formatDate';
import { padIndex } from '@/utility/padIndex';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  CheckCircle,
  Eye,
  History,
  Info,
  MessageCircle,
  Mic,
  Play,
  RefreshCw,
  RotateCcw,
  Trash2,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const getInterviewStatusStyle = (status: InterviewStatus): string => {
  if (status === 'scheduled') return ' capitalize bg-yellow-100 text-yellow-700';
  if (status === 'in_progress') return 'capitalize bg-blue-100 text-blue-700';
  if (status === 'completed') return 'capitalize bg-green-100 text-green-700';
  if (status === 'abandoned') return 'capitalize bg-destructive/70 text-destructive-foreground';
  return 'capitalize';
};

const quickActions = [
  {
    label: 'Start Interview',
    description: 'Practice with AI interviewer',
    icon: Mic,
    to: '/interview/schedule',
    gradient: 'gradient-primary',
  },
  {
    label: 'Analyze Resume',
    description: 'Match your resume against a job description',
    icon: Upload,
    to: '/resume/analysis',
    gradient: 'gradient-secondary',
  },
  {
    label: 'Interview History',
    description: 'Resume, retake, or review past interviews',
    icon: History,
    to: '/interview',
    gradient: 'gradient-primary',
  },
  {
    label: 'Last Analysis',
    description: 'View your latest resume evaluation and insights',
    icon: Info,
    to: '/resume/analysis-result',
    gradient: 'gradient-secondary',
  },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { currentUser } = useAuthContext();
  const invalidateInterviews = useInvalidateInterviews();
  const {
    data: dashboardData,
    isLoading: isDashboardDataLoading,
    error: dashboardDataError,
  } = useQuery({
    queryKey: APP_QUERY_KEYS.interview.dashboard,
    queryFn: fetchInterviewDashboard,
    refetchInterval: (query) => {
      const hasInProgress = query.state.data?.recentInterviews.some(
        (i) => i.status === 'in_progress',
      );
      return hasInProgress ? 30000 : false;
    },
    staleTime: 5 * 60 * 1000,
  });

  const deleteInterviewMutation = useMutation({
    mutationFn: (interviewId: string) => deleteInterview(interviewId),
    onSettled: invalidateInterviews,
    onSuccess: () => {
      toast.success(`Deleted Interview successfully`);
    },
    onError: () => {
      toast.error('Failed to delete interview');
    },
  });

  if (isDashboardDataLoading) return <CenteredLoader title="Loading dashboard..." />;

  if (dashboardDataError) return <ErrorState error={dashboardDataError} />;

  const stats = dashboardData?.stats;
  const recentInterviews = dashboardData?.recentInterviews;

  const interviewSummary: MetricsCardProps[] = [
    {
      title: 'Total Interviews',
      value: stats?.total ?? 0,
      description: 'All interviews you’ve created so far',
      icon: Mic,
      iconClass: 'bg-indigo-500/20 text-indigo-700',
    },
    {
      title: 'Completed Interviews',
      value: stats?.completed ?? 0,
      description: 'Interviews successfully finished and evaluated',
      icon: CheckCircle,
      iconClass: 'bg-green-500/20 text-green-700',
    },
    {
      title: 'Abandoned Interviews',
      value: stats?.abandoned ?? 0,
      description: 'You can resume or retake these interviews anytime',
      icon: RotateCcw,
      iconClass: 'bg-amber-500/20 text-amber-700',
    },
    {
      title: 'Average Score',
      value: mapAverageScore(stats?.averageScore ?? 0),
      description: 'Your overall performance across completed interviews',
      icon: TrendingUp,
      iconClass: 'bg-emerald-500/20 text-emerald-700',
    },
  ];

  return (
    <div className="max-w-7xl py-5 px-3 mx-auto space-y-5">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold">
          Welcome back,
          {currentUser && <span className="capitalize ml-2">{currentUser.firstName} 👋</span>}
        </h1>
        <p className="text-muted-foreground mt-1">
          Here's an overview of your interview preparation progress.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 mb-5">
        {interviewSummary.map((stat) => (
          <MetricsCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            description={stat.description}
            icon={stat.icon}
            iconClass={stat.iconClass}
          />
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-display font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action) => (
            <div key={action.label}>
              <Link to={action.to}>
                <div className="group rounded-xl bg-white p-5 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-0.5 cursor-pointer">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${action.gradient} mb-3`}
                  >
                    <action.icon className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <h3 className="font-semibold text-sm">{action.label}</h3>
                  <p className="text-xs text-muted-foreground mt-1 truncate">
                    {action.description}
                  </p>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>

      <Card className="mb-4">
        <CardHeader className="flex flex-col gap-2 md:flex-row justify-between">
          <div>
            <CardTitle>Recent Interviews</CardTitle>
            <CardDescription>
              Track your latest interview sessions and next actions.
            </CardDescription>
          </div>

          <Button variant="outline" onClick={() => navigate('/interview')}>
            <Eye />
            View All
          </Button>
        </CardHeader>

        <CardContent>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>SN</th>
                  <th>Role</th>
                  <th>Difficulty</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Started</th>
                  <th className="text-right flex justify-end">Actions</th>
                </tr>
              </thead>

              <tbody>
                {recentInterviews &&
                  (recentInterviews.length > 0
                    ? recentInterviews.slice(0, 5).map((interview, index) => {
                        const actionsDisabled = deleteInterviewMutation.isPending;
                        const actions: RowAction[] = [];
                        if (interview.status === 'scheduled') {
                          actions.push({
                            key: 'start',
                            label: 'Start',
                            icon: <Play className="h-4 w-4" />,
                            onSelect: () => navigate(`/interview/${interview.id}`),
                            disabled: actionsDisabled,
                          });
                        }

                        if (
                          interview.status === 'abandoned' ||
                          interview.status === 'in_progress'
                        ) {
                          actions.push({
                            key: 'resume-retake',
                            label: 'Resume / Retake',
                            icon: <RefreshCw className="h-4 w-4" />,
                            onSelect: () => navigate(`/interview/${interview.id}`),
                            disabled: actionsDisabled,
                          });
                        }
                        if (interview.status === 'completed') {
                          actions.push(
                            {
                              key: 'feedback',
                              label: 'Feedback',
                              icon: <MessageCircle className="h-4 w-4" />,
                              onSelect: () => navigate(`/interview/${interview.id}/feedback`),
                              disabled: actionsDisabled,
                            },
                            {
                              key: 'retake',
                              label: 'Retake',
                              icon: <RefreshCw className="h-4 w-4" />,
                              tone: 'danger',
                              onSelect: () => navigate(`/interview/${interview.id}`),
                              disabled: actionsDisabled,
                            },
                          );
                        }
                        actions.push({
                          key: 'delete',
                          label: 'Delete interview',
                          icon: <Trash2 className="size-4 text-destructive" />,
                          tone: 'danger',
                          onSelect: () => deleteInterviewMutation.mutate(interview.id),
                          disabled: actionsDisabled,
                        });

                        return (
                          <tr key={interview.id}>
                            <td>{padIndex(index + 1)}</td>

                            <td className="font-medium">{interview.role}</td>

                            <td className="capitalize">{interview.difficultyLevel}</td>

                            <td>
                              <Badge className={getInterviewStatusStyle(interview.status)}>
                                {interview.status}
                              </Badge>
                            </td>
                            <td>
                              {interview.answerCount} / {interview.questionCount}
                            </td>

                            <td>{interview.startedAt ? formatDate(interview.startedAt) : '—'}</td>

                            <td className="text-right">
                              <RowActionsMenu
                                actions={actions}
                                triggerAriaLabel={`Actions for interview ${interview.id}`}
                              />
                            </td>
                          </tr>
                        );
                      })
                    : renderEmptyState('No interviews yet'))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
