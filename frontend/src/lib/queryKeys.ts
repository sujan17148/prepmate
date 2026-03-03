export const APP_QUERY_KEYS = {
  root: ['app'] as const,
  resume: {
    root: ['app', 'resume'] as const,
    list: ['app', 'resume', 'list'] as const,
  },
  interview: {
    root: ['app', 'interview'] as const,
    dashboard: ['app', 'interview', 'dashboard'] as const,
    listInterviews: (params: {
      status?: string;
      difficultyLevel?: string;
      search?: string;
      page?: number;
      limit?: number;
    }) => ['app', 'interviews', params] as const,
    listQuestions: (params: { interviewId?: string }) =>
      ['app', 'interview', 'questions', params] as const,
    feedback: {
      root: ['app', 'interview', 'feedback'] as const,
      listFeedback: (params: { interviewId?: string }) =>
        ['app', 'interview', 'feedback', params] as const,
      listQA: (params: { interviewId?: string }) => ['app', 'interview', 'QA', params] as const,
    },
  },
};
