export const APP_QUERY_KEYS = {
  root: ['app'] as const,
  auth: {
    root: ['app', 'auth'] as const,
    me: ['app', 'auth', 'me'] as const,
  },
  resume: {
    root: ['app', 'resume'] as const,
    list: ['app', 'resume', 'list'] as const,
    analysisResult: ['app', 'analysis', 'analysis-result'] as const,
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
    }) => ['app', 'interview', params] as const,
    interviewDetails: (params: { interviewId?: string }) =>
      ['app', 'interview', 'details', params] as const,
    listQuestions: (params: { interviewId?: string }) =>
      ['app', 'interview', 'questions', params] as const,
    feedback: {
      root: ['app', 'interview', 'feedback'] as const,
      listFeedback: (params: { interviewId?: string }) =>
        ['app', 'interview', 'feedback', params] as const,
      listQA: (params: { interviewId?: string }) => ['app', 'interview', 'QA', params] as const,
    },
  },
  explanation: {
    root: ['app', 'explanation'] as const,
    list: (question: string) => ['app', 'explanation', question] as const,
  },
};

export const RESUME_ANALYSIS_STORAGE_KEY = 'analysisResult';
