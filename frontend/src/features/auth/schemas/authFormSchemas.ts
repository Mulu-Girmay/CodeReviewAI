import { z } from 'zod'

const emailSchema = z
  .string()
  .trim()
  .email('Please provide a valid email address')
  .max(254, 'Email is too long')

const passwordSchema = z
  .string()
  .min(8, 'Password must contain at least 8 characters')
  .max(128, 'Password cannot exceed 128 characters')

export const loginFormSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, 'Password is required')
    .max(128, 'Password cannot exceed 128 characters'),
})

export const registrationFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must contain at least 2 characters.')
      .max(100, 'Name cannot exceed 100 characters.'),
    email: emailSchema,
    password: passwordSchema,
    confirmation: z.string(),
    consentGiven: z
      .boolean()
      .refine(Boolean, 'Consent to AI processing is required to create an account.'),
  })
  .refine((values) => values.password === values.confirmation, {
    message: 'Passwords do not match.',
    path: ['confirmation'],
  })

export const emailFormSchema = z.object({
  email: emailSchema,
})

export const resetPasswordFormSchema = z
  .object({
    password: passwordSchema,
    confirmation: z.string(),
  })
  .refine((values) => values.password === values.confirmation, {
    message: 'Passwords do not match.',
    path: ['confirmation'],
  })

export const changePasswordFormSchema = z
  .object({
    currentPassword: z.string().min(1, 'Temporary password is required'),
    newPassword: passwordSchema,
    confirmation: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmation, {
    message: 'Passwords do not match.',
    path: ['confirmation'],
  })
  .refine((values) => values.currentPassword !== values.newPassword, {
    message: 'New password must differ from current password',
    path: ['newPassword'],
  })

export type LoginFormValues = z.infer<typeof loginFormSchema>
export type RegistrationFormValues = z.infer<typeof registrationFormSchema>
export type EmailFormValues = z.infer<typeof emailFormSchema>
export type ResetPasswordFormValues = z.infer<typeof resetPasswordFormSchema>
export type ChangePasswordFormValues = z.infer<typeof changePasswordFormSchema>
