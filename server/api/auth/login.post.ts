import { readBody } from 'h3'
import { LoginSchema } from '~/schemas/user.schema'
import { signToken, setAuthCookie } from '~/server/utils/auth'
import { findUserByEmail, verifyPassword } from '~/server/utils/userStore'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  // Validate with Zod
  const result = LoginSchema.safeParse(body)
  if (!result.success) {
    throw createError({
      statusCode: 422,
      message: 'Validation failed',
      data: result.error.flatten().fieldErrors,
    })
  }

  const { email, password } = result.data

  // Find user
  const user = findUserByEmail(email)
  if (!user) {
    throw createError({
      statusCode: 401,
      message: 'Invalid email or password',
    })
  }

  // Verify password
  const valid = verifyPassword(password, user.passwordHash)
  if (!valid) {
    throw createError({
      statusCode: 401,
      message: 'Invalid email or password',
    })
  }

  // Sign JWT and set HTTP-only cookie
  const token = await signToken(event, {
    userId: user.id,
    email: user.email,
    name: user.name,
  })

  setAuthCookie(event, token)

  return {
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  }
})
