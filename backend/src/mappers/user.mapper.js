export const mapUser = (raw) => {
  if (!raw) return null;
  return {
    id: raw.id,
    firstName: raw.first_name,
    lastName: raw.last_name,
    email: raw.email,
    role: raw.role,
    avatarUrl: raw.avatar_url,
    avatarPublicId: raw.avatar_public_id,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
  };
};

