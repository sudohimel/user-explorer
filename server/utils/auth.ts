import { H3Event, setCookie, deleteCookie, getCookie } from 'h3'
import { SignJWT, jwtVerify } from 'jose'

export interface JWTPayload {
  userId: string
  email: string
  name: string
  exp?: number
  iat?: number
}

const COOKIE_NAME = 'auth_token'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7 // 7 days in seconds

function getSecret(event: H3Event) {
  const config = useRuntimeConfig(event)
  return new TextEncoder().encode(config.jwtSecret)
}

export async function signToken(event: H3Event, payload: Omit<JWTPayload, 'exp' | 'iat'>): Promise<string> {
  const secret = getSecret(event)
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret)
  return token
}

export async function verifyToken(event: H3Event, token: string): Promise<JWTPayload | null> {
  try {
    const secret = getSecret(event)
    const { payload } = await jwtVerify(token, secret)
    return payload as unknown as JWTPayload
  } catch {
    return null
  }
}

export function setAuthCookie(event: H3Event, token: string) {
  setCookie(event, COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  })
}

export function clearAuthCookie(event: H3Event) {
  deleteCookie(event, COOKIE_NAME, { path: '/' })
}

export function getAuthToken(event: H3Event): string | undefined {
  return getCookie(event, COOKIE_NAME)
}

export async function requireAuth(event: H3Event): Promise<JWTPayload> {
  const token = getAuthToken(event)
  if (!token) {
    throw createError({ statusCode: 401, message: 'Authentication required' })
  }
  const payload = await verifyToken(event, token)
  if (!payload) {
    clearAuthCookie(event)
    throw createError({ statusCode: 401, message: 'Invalid or expired session' })
  }
  return payload
}
