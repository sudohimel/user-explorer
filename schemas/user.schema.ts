import { z } from 'zod'

// ─── Auth Schemas ───────────────────────────────────────────
export const LoginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
})

export const SignupSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Full name is required')
      .min(2, 'Name must be at least 2 characters')
      .max(60, 'Name is too long'),
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Please enter a valid email address'),
    password: z
      .string()
      .min(1, 'Password is required')
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })

// ─── User API Schemas ────────────────────────────────────────
export const RandomUserNameSchema = z.object({
  title: z.string().default(''),
  first: z.string(),
  last: z.string(),
})

export const RandomUserLocationSchema = z.object({
  city: z.string(),
  state: z.string(),
  country: z.string(),
})

export const RandomUserLoginSchema = z.object({
  uuid: z.string(),
})

export const RandomUserPictureSchema = z.object({
  large: z.string().url(),
  medium: z.string().url(),
  thumbnail: z.string().url(),
})

export const RandomUserDobSchema = z.object({
  date: z.string(),
  age: z.number(),
})

export const RandomUserSchema = z.object({
  gender: z.enum(['male', 'female']),
  name: RandomUserNameSchema,
  email: z.string().email(),
  phone: z.string(),
  location: RandomUserLocationSchema,
  login: RandomUserLoginSchema,
  picture: RandomUserPictureSchema,
  dob: RandomUserDobSchema,
  nat: z.string(),
})

export const RandomUserResponseSchema = z.object({
  results: z.array(RandomUserSchema),
  info: z.object({
    seed: z.string(),
    results: z.number(),
    page: z.number(),
    version: z.string(),
  }),
})

// ─── Transformed User ────────────────────────────────────────
export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  phone: z.string(),
  gender: z.enum(['male', 'female']),
  location: z.string(),
  country: z.string(),
  nationality: z.string(),
  avatar: z.string().url(),
  avatarThumb: z.string().url(),
  age: z.number(),
  role: z.enum(['Admin', 'Editor', 'Viewer', 'Moderator']),
  status: z.enum(['Active', 'Inactive', 'Pending']),
})

export type LoginForm = z.infer<typeof LoginSchema>
export type SignupForm = z.infer<typeof SignupSchema>
export type RandomUser = z.infer<typeof RandomUserSchema>
export type RandomUserResponse = z.infer<typeof RandomUserResponseSchema>
export type User = z.infer<typeof UserSchema>
