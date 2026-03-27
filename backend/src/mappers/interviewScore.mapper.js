export const mapInterviewFeedback = (raw) => {
  if (!raw) return null;
  return {
    id: raw.id,
    interviewId: raw.interview_id,
    relevanceScore: raw.relevance_score,
    clarityScore: raw.clarity_score,
    completenessScore: raw.completeness_score,
    overallScore: raw.overall_score,
    suggestions: raw.suggestions,
    feedback: raw.feedback,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
};

export const mapQA = (raw) => ({
  question: raw.question_text,
  answer: raw.answer_text,
});
