import { listInterviews } from '@/api/dashboard';
import {
  deleteInterview,
  type InterviewDifficultyLevel,
  type InterviewStatus,
} from '@/api/interview';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RowActionsMenu, type RowAction } from '@/components/ui/row-action-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TablePagination } from '@/components/ui/table-pagination';
import { renderEmptyState, renderError, renderLoading } from '@/components/ui/table-states';
import TaskInput from '@/components/ui/taskInput';
import { useDebounce } from '@/hooks/useDebounce';
import { useInvalidateInterviews } from '@/hooks/useInvalidateInterview';
import { APP_QUERY_KEYS } from '@/lib/queryKeys';
import { formatDate } from '@/utility/formatDate';
import { padIndex } from '@/utility/padIndex';
import { useMutation, useQuery } from '@tanstack/react-query';
import { MessageCircle, Play, RefreshCw, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const getInterviewStatusStyle = (status: InterviewStatus): string => {
  if (status === 'scheduled') return ' capitalize bg-yellow-100 text-yellow-700';
  if (status === 'in_progress') return 'capitalize bg-blue-100 text-blue-700';
  if (status === 'completed') return 'capitalize bg-green-100 text-green-700';
  if (status === 'abandoned') return 'capitalize bg-destructive/70 text-destructive-foreground';
  return 'capitalize';
};

export default function InterviewHistory() {
  const navigate = useNavigate();
  const invalidateInterviews = useInvalidateInterviews();

  const [search, setSearch] = useState<string>('');
  const [status, setStatus] = useState<InterviewStatus | ''>('');
  const [difficultyLevel, setDifficultyLevel] = useState<InterviewDifficultyLevel | ''>('');
  const debouncedSearch = useDebounce<string>(search);
  const [currentPage, setCurrentPage] = useState(1);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const resetFilters = () => {
    setSearch('');
    setStatus('');
    setDifficultyLevel('');
    setCurrentPage(1);
  };

  useEffect(() => {
    setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, status, difficultyLevel]);
  const {
    data: recentInterviews,
    isLoading: isRecentInterviewsLoading,
    error: recentInterviewsError,
  } = useQuery({
    queryKey: APP_QUERY_KEYS.interview.listInterviews({
      search: debouncedSearch,
      difficultyLevel,
      status,
      page: currentPage,
    }),
    queryFn: () =>
      listInterviews({ search: debouncedSearch, status, difficultyLevel, page: currentPage }),
    refetchInterval: (query) => {
      const hasInProgress = query.state.data?.results?.some((i) => i.status === 'in_progress');
      return hasInProgress ? 30_000 : false;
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

  return (
    <div className="max-w-5xl py-5 px-3 mx-auto space-y-5 ">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Interview History</h1>
        <p className="text-muted-foreground mt-1">
          View all your past interviews, track their outcomes, and plan your next steps.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Interviews</CardTitle>
          <CardDescription>Track your latest interview sessions and next actions.</CardDescription>
        </CardHeader>

        <CardContent>
          <div className="flex flex-wrap gap-3 items-end mb-4">
            <TaskInput
              label="Search"
              placeholder="Search by role or candidate"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-64"
            />

            <Select value={status} onValueChange={(value) => setStatus(value as InterviewStatus)}>
              <SelectTrigger className="w-44">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="abandoned">Abandoned</SelectItem>
              </SelectContent>
            </Select>

            {/* Difficulty filter using shadcn Select */}
            <Select
              value={difficultyLevel}
              onValueChange={(value) => setDifficultyLevel(value as InterviewDifficultyLevel)}
            >
              <SelectTrigger className="w-44">
                <SelectValue placeholder="All Difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
              </SelectContent>
            </Select>

            <Button
              onClick={resetFilters}
              variant="outline"
              disabled={!search.trim() && !difficultyLevel && !status}
            >
              Reset
            </Button>
          </div>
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
                {isRecentInterviewsLoading && renderLoading('Loading interviews history...')}

                {recentInterviewsError && renderError('Failed to load recent interviews')}

                {!isRecentInterviewsLoading &&
                  !recentInterviewsError &&
                  recentInterviews &&
                  (recentInterviews.results.length > 0
                    ? recentInterviews.results.map((interview, index) => {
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

                            <td>{interview.startedAt ? formatDate(interview.startedAt) : '—'}</td>
                            <td>
                              {interview.answerCount} / {interview.questionCount}
                            </td>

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
          <TablePagination
            currentPage={currentPage}
            totalCount={recentInterviews?.count || 0}
            hasNext={recentInterviews?.hasNext || false}
            hasPrevious={recentInterviews?.hasPrevious || false}
            onPageChange={(newPage) => handlePageChange(newPage)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
