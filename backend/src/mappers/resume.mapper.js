export const mapResume = (raw) => {
  if (!raw) return null;
  return {
    id: raw.id,
    userId: raw.user_id,
    fileUrl: raw.file_url,
    publicId: raw.public_id,
    originalName: raw.original_name,
    fileType: raw.file_type,
    summary: raw.summary,
    cleanedText: raw.cleaned_text,
    size: raw.size,
    uploadedAt: raw.uploaded_at,
    updatedAt: raw.updated_at,
  };
};

export const mapResumeListItem = (raw) => {
  if (!raw) return null;
  return {
    id: raw.id,
    userId: raw.user_id,
    originalName: raw.original_name,
    size: raw.size,
    summary: raw.summary,
  };
};
