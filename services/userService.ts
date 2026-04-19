import type { User, RandomUserResponse } from '~/schemas/user.schema'
import { RandomUserResponseSchema } from '~/schemas/user.schema'

const ROLES: User['role'][] = ['Admin', 'Editor', 'Viewer', 'Moderator']
const STATUSES: User['status'][] = ['Active', 'Inactive', 'Pending']

/** Deterministically assign role/status from UUID to keep them stable across pages */
function assignMeta(uuid: string): { role: User['role']; status: User['status'] } {
  const hash = uuid.charCodeAt(0) + uuid.charCodeAt(1) + uuid.charCodeAt(2)
  return {
    role: ROLES[hash % ROLES.length],
    status: STATUSES[(hash >> 2) % STATUSES.length],
  }
}

/** Transform raw RandomUser API response into our User type */
export function transformUser(raw: RandomUserResponse['results'][number]): User {
  const { role, status } = assignMeta(raw.login.uuid)
  return {
    id: raw.login.uuid,
    name: `${raw.name.first} ${raw.name.last}`,
    email: raw.email,
    phone: raw.phone,
    gender: raw.gender,
    location: `${raw.location.city}, ${raw.location.state}`,
    country: raw.location.country,
    nationality: raw.nat,
    avatar: raw.picture.large,
    avatarThumb: raw.picture.thumbnail,
    age: raw.dob.age,
    role,
    status,
  }
}

export interface GetUsersParams {
  page?: number
  results?: number
  seed?: string
  signal?: AbortSignal
}

export interface GetUsersResult {
  users: User[]
  totalPages: number
  page: number
  seed: string
}

const SEED = 'user-explorer-v1'
const PAGE_SIZE = 50
const TOTAL_USERS = 10000 // massive virtual pool for extreme infinite scrolling

export const userService = {
  async getUsers(params: GetUsersParams = {}): Promise<GetUsersResult> {
    const { page = 1, results = PAGE_SIZE, seed = SEED, signal } = params

    const url = `https://randomuser.me/api/?results=${results}&page=${page}&seed=${seed}`

    let raw: unknown
    if (signal) {
      const resp = await fetch(url, { signal })
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
      raw = await resp.json()
    } else {
      raw = await $fetch(url)
    }

    // Zod validation — prevents crashes from unexpected API shapes
    const parsed = RandomUserResponseSchema.safeParse(raw)
    if (!parsed.success) {
      console.error('[userService] Invalid API response:', parsed.error.flatten())
      throw new Error('Received unexpected data from the API')
    }

    const users = parsed.data.results.map(transformUser)
    return {
      users,
      totalPages: Math.ceil(TOTAL_USERS / PAGE_SIZE),
      page,
      seed,
    }
  },

  async deleteUser(_id: string): Promise<void> {
    // In a real app this would call DELETE /api/users/:id
    await new Promise((r) => setTimeout(r, 300))
  },

  async bulkDelete(_ids: string[]): Promise<void> {
    await new Promise((r) => setTimeout(r, 500))
  },

  exportToCSV(users: User[]): string {
    const headers = ['Name', 'Email', 'Phone', 'Gender', 'Location', 'Nationality', 'Age', 'Role', 'Status']
    const rows = users.map((u) => [
      u.name, u.email, u.phone, u.gender, u.location, u.nationality, u.age, u.role, u.status,
    ])
    const lines = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(','))
    return lines.join('\n')
  },

  downloadCSV(users: User[], filename = 'users-export.csv') {
    const csv = this.exportToCSV(users)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  },
}
