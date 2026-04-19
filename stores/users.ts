import { defineStore } from 'pinia'
import type { User } from '~/schemas/user.schema'
import { userService } from '~/services/userService'

export const useUsersStore = defineStore('users', {
  state: () => ({
    // Loaded data
    users: [] as User[],
    // All-time loaded pool (for selection across pages)
    loadedIds: [] as string[],
    // Pagination
    currentPage: 1,
    totalPages: 50,
    seed: 'user-explorer-v1',
    // Loading states
    loading: false,
    loadingMore: false,
    error: null as string | null,
    // Filters / search (source of truth — URL syncs from here)
    searchQuery: '',
    genderFilter: '',
    nationalityFilter: '',
    statusFilter: '',
    roleFilter: '',
    sortColumn: '',
    sortDirection: 'asc' as 'asc' | 'desc',
    // Column order (persisted to localStorage)
    columnOrder: ['name', 'email', 'gender', 'location', 'role', 'status', 'age'] as string[],
  }),

  getters: {
    filteredUsers: (state): User[] => {
      let list = [...state.users]

      // Case-insensitive search
      if (state.searchQuery) {
        const q = state.searchQuery.toLowerCase()
        list = list.filter(
          (u) =>
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.location.toLowerCase().includes(q) ||
            u.role.toLowerCase().includes(q),
        )
      }

      // Filters
      if (state.genderFilter)      list = list.filter((u) => u.gender === state.genderFilter)
      if (state.nationalityFilter) list = list.filter((u) => u.nationality === state.nationalityFilter)
      if (state.statusFilter)      list = list.filter((u) => u.status === state.statusFilter)
      if (state.roleFilter)        list = list.filter((u) => u.role === state.roleFilter)

      // Sort
      if (state.sortColumn) {
        list.sort((a, b) => {
          const col = state.sortColumn as keyof User
          const va = String(a[col] ?? '')
          const vb = String(b[col] ?? '')
          const cmp = va.localeCompare(vb, undefined, { numeric: true })
          return state.sortDirection === 'asc' ? cmp : -cmp
        })
      }

      return list
    },

    hasActiveFilters: (state) =>
      !!(state.genderFilter || state.nationalityFilter || state.statusFilter || state.roleFilter || state.searchQuery),

    nationalities: (state): string[] =>
      [...new Set(state.users.map((u) => u.nationality))].sort(),
  },

  actions: {
    async loadUsers(page = 1) {
      this.loading = true
      this.error = null
      try {
        const result = await userService.getUsers({ page, seed: this.seed })
        if (page === 1) {
          this.users = result.users
          this.loadedIds = result.users.map((u) => u.id)
        } else {
          // Append, avoid duplicates
          const newUsers = result.users.filter((u) => !this.loadedIds.includes(u.id))
          this.users.push(...newUsers)
          this.loadedIds.push(...newUsers.map((u) => u.id))
        }
        this.currentPage = result.page
        this.totalPages = result.totalPages
      } catch (err: unknown) {
        this.error = err instanceof Error ? err.message : 'Failed to load users'
        throw err
      } finally {
        this.loading = false
      }
    },

    async loadMore() {
      if (this.loadingMore || this.currentPage >= this.totalPages) return
      this.loadingMore = true
      try {
        const result = await userService.getUsers({
          page: this.currentPage + 1,
          seed: this.seed,
        })
        const newUsers = result.users.filter((u) => !this.loadedIds.includes(u.id))
        this.users.push(...newUsers)
        this.loadedIds.push(...newUsers.map((u) => u.id))
        this.currentPage = result.page
      } catch (err: unknown) {
        console.error('loadMore error:', err)
      } finally {
        this.loadingMore = false
      }
    },

    deleteUserLocally(id: string) {
      this.users = this.users.filter((u) => u.id !== id)
      this.loadedIds = this.loadedIds.filter((i) => i !== id)
    },

    deleteUsersLocally(ids: string[]) {
      const set = new Set(ids)
      this.users = this.users.filter((u) => !set.has(u.id))
      this.loadedIds = this.loadedIds.filter((i) => !set.has(i))
    },

    restoreUsers(users: User[]) {
      this.users.unshift(...users)
      this.loadedIds.unshift(...users.map((u) => u.id))
    },

    setSearch(q: string) { this.searchQuery = q },
    setGenderFilter(v: string) { this.genderFilter = v },
    setNationalityFilter(v: string) { this.nationalityFilter = v },
    setStatusFilter(v: string) { this.statusFilter = v },
    setRoleFilter(v: string) { this.roleFilter = v },
    setSortColumn(col: string) { this.sortColumn = col },
    setSortDirection(dir: 'asc' | 'desc') { this.sortDirection = dir },

    resetFilters() {
      this.searchQuery = ''
      this.genderFilter = ''
      this.nationalityFilter = ''
      this.statusFilter = ''
      this.roleFilter = ''
    },

    loadColumnOrder() {
      if (!process.client) return
      try {
        const saved = localStorage.getItem('ux_column_order')
        if (saved) this.columnOrder = JSON.parse(saved)
      } catch {}
    },

    saveColumnOrder(order: string[]) {
      this.columnOrder = order
      if (process.client) {
        try { localStorage.setItem('ux_column_order', JSON.stringify(order)) } catch {}
      }
    },
  },
})
