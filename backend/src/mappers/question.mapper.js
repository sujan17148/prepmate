export const mapInterviewQuestion = (raw) => {
  if (!raw) return null;
  return {
    id: raw.id,
    interviewId: raw.interview_id,
    questionText: raw.question_text,
    questionOrder: raw.question_order,
    createdAt: raw.created_at,
  };
};
