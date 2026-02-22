export const APP_QUERY_KEYS = {
  root: ['app'] as const,
  resume: {
    root: ['app', 'resume'] as const,
    list: ['app', 'resume', 'list'] as const,
  },
  interview: {
    root: ['app', 'interview'] as const,
    summary: ['app', 'interview', 'summary'] as const,
    listQuestions: (params: { interviewId?: string }) => ['app', 'interview', params] as const,
  },
};
