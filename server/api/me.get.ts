import { requireAuth } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const payload = await requireAuth(event)
  return {
    id: payload.userId,
    name: payload.name,
    email: payload.email,
    exp: payload.exp,
  }
})
