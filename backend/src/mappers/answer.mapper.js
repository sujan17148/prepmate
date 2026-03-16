export const mapAnswers = (raw) => {
  if (!raw) return null;
  return {
    id: raw.id,
    interviewId: raw.interview_id,
    questionId: raw.question_id,
    answerText: raw.answer_text,
    createdAt: raw.created_at,
  };
};
