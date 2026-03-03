import { fetchInterviewDashboard } from '@/api/dashboard';
import { deleteInterview, type InterviewStatus } from '@/api/interview';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { MetricsCardProps } from '@/components/ui/metricsCard';
import MetricsCard from '@/components/ui/metricsCard';
import { RowActionsMenu, type RowAction } from '@/components/ui/row-action-menu';
import { renderEmptyState } from '@/components/ui/table-states';
import { useAuthContext } from '@/context/authContext';
import { APP_QUERY_KEYS } from '@/lib/queryKeys';
import { queryClient } from '@/services/queryClient';
import { extractError } from '@/utility/extractError';
import { formatDate } from '@/utility/formatDate';
import { padIndex } from '@/utility/padIndex';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  CheckCircle,
  Eye,
  History,
  Info,
  Loader,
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
    to: '/resume-analyze',
    gradient: 'gradient-secondary',
  },
  {
    label: 'Interview History',
    description: 'Resume, retake, or review past interviews',
    icon: History,
    to: '/interviews',
    gradient: 'gradient-primary',
  },
  {
    label: 'Interview Readiness',
    description: 'Tips, rules, and best practices before you start',
    icon: Info,
    to: '/interview-guide',
    gradient: 'gradient-secondary',
  },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { currentUser } = useAuthContext();
  const {
    data: dashboardData,
    isLoading: isDashboardDataLoading,
    error: dashboardDataError,
  } = useQuery({
    queryKey: APP_QUERY_KEYS.interview.dashboard,
    queryFn: fetchInterviewDashboard,
    staleTime: 5 * 60 * 1000,
  });

  const deleteInterviewMutation = useMutation({
    mutationFn: (interviewId: string) => deleteInterview(interviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: APP_QUERY_KEYS.interview.root });
      toast.success(`Deleted Interview successfully`);
    },
    onError: () => {
      toast.error('Failed to delete interview');
    },
  });

  if (isDashboardDataLoading)
    return (
      <div className="max-w-5xl mx-auto py-20 flex flex-col items-center">
        <Loader className="size-4 animate-spin" />
        <p>Preparing your dashboard...</p>
      </div>
    );

  if (dashboardDataError)
    return (
      <div className="max-w-5xl mx-auto py-15">
        <Alert variant="destructive">
          <AlertTitle>Unable to load dashboard</AlertTitle>
          <AlertDescription>{extractError(dashboardDataError)}</AlertDescription>
        </Alert>
      </div>
    );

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
      value: stats?.averageScore ?? 0,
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
                <div className="group rounded-xl border border-border bg-card p-5 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-0.5 cursor-pointer">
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
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Interviews</CardTitle>
            <CardDescription>
              Track your latest interview sessions and next actions.
            </CardDescription>
          </div>

          <Button
            variant="outline"
            onClick={() => navigate('/interview')}
            className="whitespace-nowrap"
          >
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

                        if (interview.status === 'abandoned') {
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
