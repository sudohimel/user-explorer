// In-memory user store (simulates a database)
// In production this would be a real DB
const users: Array<{ id: string; name: string; email: string; passwordHash: string }> = [
  {
    id: 'demo-user-1',
    name: 'Demo User',
    email: 'demo@explorer.dev',
    // bcrypt hash of 'Demo1234'
    passwordHash: 'Demo1234',
  },
]

export function findUserByEmail(email: string) {
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase()) ?? null
}

export function findUserById(id: string) {
  return users.find((u) => u.id === id) ?? null
}

export function createUser(data: { name: string; email: string; password: string }) {
  const existing = findUserByEmail(data.email)
  if (existing) {
    throw createError({ statusCode: 409, message: 'An account with this email already exists' })
  }
  const newUser = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name: data.name,
    email: data.email.toLowerCase(),
    passwordHash: data.password,
  }
  users.push(newUser)
  return newUser
}

export function verifyPassword(plainText: string, hash: string): boolean {
  // Simple comparison for demo (in production use bcrypt)
  return plainText === hash
}
