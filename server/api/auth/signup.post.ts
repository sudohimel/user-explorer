import { readBody } from 'h3'
import { SignupSchema } from '~/schemas/user.schema'
import { signToken, setAuthCookie } from '~/server/utils/auth'
import { createUser } from '~/server/utils/userStore'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  // Validate with Zod
  const result = SignupSchema.safeParse(body)
  if (!result.success) {
    throw createError({
      statusCode: 422,
      message: 'Validation failed',
      data: result.error.flatten().fieldErrors,
    })
  }

  const { name, email, password } = result.data

  // Create user (throws 409 if email exists)
  const user = createUser({ name, email, password })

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
