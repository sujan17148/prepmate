export const mapInterviews = (raw) => {
  if (!raw) return null;
  return {
    id: raw.id,
    userId: raw.user_id,
    role: raw.role,
    difficultyLevel: raw.difficulty_level,
    status: raw.status,
    questionStatus: raw.question_status,
    scoreStatus: raw.score_status,
    answerCount: raw.answer_count,
    questionCount: raw.questions_count,
    startedAt: raw.started_at,
    finishedAt: raw.finished_at,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
    lastPingAt: raw.last_ping_at,
  };
};

export const mapInterviewSummary = (raw) => {
  if (!raw) return null;
  return {
    status: raw.status,
    count: raw.count,
    averageScore: raw.average_score,
  };
};

export const mapInterviewWithScore = (raw) => {
  if (!raw) return null;
  return {
    id: raw.id,
    userId: raw.user_id,
    role: raw.role,
    difficultyLevel: raw.difficulty_level,
    status: raw.status,
    questionStatus: raw.question_status,
    answerCount: raw.answer_count,
    questionCount: raw.questions_count,
    startedAt: raw.started_at,
    finishedAt: raw.finished_at,
    overallScore: raw.overall_score ?? null,
  };
};

export const mapInterviewQA = (raw) => ({ question: raw.question_text, answer: raw.answer_text });
