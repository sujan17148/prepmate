import * as z from 'zod';

export const createUserSchema = z.object({
  firstName: z
    .string('First name is required')
    .trim()
    .min(1, 'First name cannot be empty')
    .max(50, 'First name cannot exceed 50 characters'),

  lastName: z
    .string('Last name is required')
    .trim()
    .min(1, 'Last name cannot be empty')
    .max(50, 'Last name cannot exceed 50 characters'),

  email: z
    .string('Email is required')
    .trim()
    .min(1, 'Email is required')
    .email('Invalid email address')
    .max(100, 'Email cannot exceed 100 characters'),

  password: z
    .string('Password is required')
    .trim()
    .min(6, 'Password must be at least 6 characters')
    .max(255, 'Password is too long'),
});

export const userLoginSchema = z.object({
  email: z
    .string('Email is required undefined')
    .trim()
    .min(1, 'Email is required')
    .email('Invalid email address'),
  password: z.string('Password is required').min(1, 'Password is required'),
});

export const uplaodUserProfileSchema = z.object({
  oldAvatarPublicId: z.string().optional(),
});

export const updateUserPasswordSchema = z.object({
  email: z
    .string('Email is required')
    .trim()
    .min(1, 'Email is required')
    .email('Invalid email address')
    .max(100, 'Email cannot exceed 100 characters'),
  oldPassword: z.string('Old password is required').trim().min(1, 'Old password is required'),
  newPassword: z
    .string('New password is required')
    .trim()
    .min(6, 'New password must be at least 6 characters')
    .max(255, 'New password is too long'),
});

export const updateUserProfileSchema = z.object({
  firstName: z
    .string('First name is required')
    .trim()
    .min(1, 'First name cannot be empty')
    .max(50, 'First name cannot exceed 50 characters')
    .nullable()
    .optional(),
  lastName: z
    .string('Last name is required')
    .trim()
    .min(1, 'Last name cannot be empty')
    .max(50, 'Last name cannot exceed 50 characters')
    .nullable()
    .optional(),
});

export type CreateUserPayload = z.infer<typeof createUserSchema>;
export type UserLoginPayload = z.infer<typeof userLoginSchema>;
export type UpdateUserProfilePayload = z.infer<typeof updateUserProfileSchema>;
export type UpdateUserPasswordPayload = z.infer<typeof updateUserPasswordSchema>;
export type UploadUserProfilePayload = z.infer<typeof uplaodUserProfileSchema>;
