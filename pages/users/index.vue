<template>
  <div>
    <!-- Fixed Search & Filter Bar -->
    <div class="search-filter-bar sticky top-[64px] z-[150] shadow-sm">
      <div class="search-input-wrapper flex-1 min-w-[200px]">
        <span class="input-icon-left text-lg">🔍</span>
        <input
          v-model="rawQuery"
          type="text"
          class="input has-icon-left has-icon-right"
          placeholder="Search users by name, email, location..."
        />
        <button
          v-if="rawQuery"
          class="input-icon-right btn-ghost hover:text-primary rounded-full px-1"
          @click="resetSearch"
          title="Clear search"
        >
          ✕
        </button>
      </div>
      
      <select v-model="filters.role" class="input select w-auto min-w-[120px]">
        <option value="">All Roles</option>
        <option value="Admin">Admin</option>
        <option value="Editor">Editor</option>
        <option value="Moderator">Moderator</option>
        <option value="Viewer">Viewer</option>
      </select>
      
      <select v-model="filters.status" class="input select w-auto min-w-[120px]">
        <option value="">All Statuses</option>
        <option value="Active">Active</option>
        <option value="Pending">Pending</option>
        <option value="Inactive">Inactive</option>
      </select>
      
      <select v-model="filters.gender" class="input select w-auto min-w-[120px]">
        <option value="">All Genders</option>
        <option value="male">Male</option>
        <option value="female">Female</option>
      </select>
      
      <div class="flex items-center gap-2 border-l border-[var(--color-border)] pl-3">
        <button class="btn btn-secondary btn-icon" @click="undo" :disabled="!canUndo" title="Undo Search/Filters (Ctrl+Z)">
          ↺
        </button>
        <button class="btn btn-secondary btn-icon" @click="redo" :disabled="!canRedo" title="Redo Search/Filters (Ctrl+Shift+Z)">
          ↻
        </button>
        <button 
          v-if="rawQuery || hasActiveFilters" 
          class="btn btn-ghost text-sm text-danger"
          @click="clearAllFilters"
        >
          Clear
        </button>
      </div>
    </div>

    <!-- Bulk Actions -->
    <BulkActionBar
      :count="selectedCount"
      :is-all-selected="selectionState.isAllSelected"
      :loading="isDeleting"
      @delete="confirmDeleteBulk"
      @export="exportSelected"
      @clear="deselectAll"
    />

    <!-- Main Content Area -->
    <div v-if="usersStore.error && !usersStore.users.length" class="card mt-4">
      <ErrorState :message="usersStore.error" @retry="loadInitial" />
    </div>

    <div v-else class="mt-4">
      <!-- Desktop Table -->
      <div class="card p-0 overflow-hidden table-desktop">
        <DataTable
          :columns="visibleColumns"
          :data="filteredUsers"
          :loading="usersStore.loading"
          :selectable="true"
          :is-all-selected="selectionState.isAllSelected"
          :is-indeterminate="isIndeterminate"
          :selected-ids="selectionState.selectedIds"
          :excluded-ids="selectionState.excludedIds"
          :sort-col="sort.column"
          :sort-dir="sort.direction"
          @update:sort="toggleSort"
          @toggle-select-all="toggleSelectAllPage"
          @toggle-row="toggleSelection"
          @reorder="handleColumnReorder"
        >
          <!-- Custom cell: User Info -->
          <template #cell-name="{ item }">
            <div class="flex items-center gap-3 py-1">
              <div class="avatar avatar-md">
                <img :src="item.avatarThumb" :alt="item.name" loading="lazy" />
              </div>
              <div class="font-medium">{{ item.name }}</div>
            </div>
          </template>
          
          <template #cell-status="{ item }">
            <span class="badge" :class="getStatusClass(item.status)">{{ item.status }}</span>
          </template>
          
          <template #cell-gender="{ item }">
            <span class="capitalize">{{ item.gender }}</span>
          </template>
          
          <!-- Actions -->
          <template #actions="{ item }">
            <button class="btn btn-ghost btn-icon-sm text-danger hover:bg-danger-bg" @click="confirmDeleteIndividual(item)">
              🗑
            </button>
          </template>
        </DataTable>
      </div>

      <!-- Mobile Cards -->
      <div class="cards-mobile pb-8">
        <div v-if="usersStore.loading && !filteredUsers.length" class="user-card-grid">
          <div v-for="i in 6" :key="`mob-skel-${i}`" class="card h-[200px] flex flex-col justify-between">
            <div class="flex gap-3">
              <div class="skeleton" style="width:40px;height:40px;border-radius:50%"></div>
              <div class="flex-1">
                <div class="skeleton skeleton-text mb-2" style="width:70%"></div>
                <div class="skeleton skeleton-text-sm" style="width:50%"></div>
              </div>
            </div>
            <div class="grid grid-cols-2 gap-2 mt-4">
              <div class="skeleton skeleton-row" style="height:40px"></div>
              <div class="skeleton skeleton-row" style="height:40px"></div>
            </div>
          </div>
        </div>
        
        <div v-else-if="filteredUsers.length === 0" class="card">
          <EmptyState />
        </div>
        
        <div v-else class="user-card-grid">
          <UserCard
            v-for="user in filteredUsers"
            :key="user.id"
            :user="user"
            :selectable="true"
            :selected="isSelected(user.id)"
            @toggle="toggleSelection(user.id)"
          >
            <template #actions="{ item }">
              <button class="btn btn-danger btn-sm" @click.stop="confirmDeleteIndividual(item)">Delete</button>
            </template>
          </UserCard>
        </div>
      </div>

      <!-- Infinite Scroll Trigger -->
      <div ref="scrollSentinel" class="h-10 w-full flex items-center justify-center mt-4">
        <div v-if="usersStore.loadingMore" class="text-sm text-muted animate-pulse">Loading more users...</div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <ConfirmDialog
      v-model="isConfirmOpen"
      :title="confirmTitle"
      :message="confirmMessage"
      confirm-text="Delete"
      danger
      :loading="isDeleting"
      @confirm="executeDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { useUsersStore } from '~/stores/users'
import { useSearch } from '~/composables/useSearch'
import { useSort } from '~/composables/useSort'
import { useFilters } from '~/composables/useFilters'
import { useSelection } from '~/composables/useSelection'
import { useUrlState, type UrlState } from '~/composables/useUrlState'
import { useStateHistory, type HistoryState } from '~/composables/useStateHistory'
import { useInfiniteScroll } from '~/composables/useInfiniteScroll'
import { useToast } from '~/composables/useToast'
import { userService } from '~/services/userService'
import type { User } from '~/schemas/user.schema'

import DataTable from '~/components/table/DataTable.vue'
import BulkActionBar from '~/components/users/BulkActionBar.vue'
import UserCard from '~/components/users/UserCard.vue'
import ConfirmDialog from '~/components/common/ConfirmDialog.vue'
import ErrorState from '~/components/common/ErrorState.vue'
import EmptyState from '~/components/common/EmptyState.vue'

definePageMeta({ middleware: ['auth'] })

const usersStore = useUsersStore()
const toast = useToast()

// 1. Composables Setup
const { readFromUrl, writeToUrl, isSyncingFromUrl } = useUrlState()
const initialUrlState = readFromUrl()

const { rawQuery, debouncedQuery, reset: resetSearchOrig } = useSearch(initialUrlState.q)
const { filters, hasActiveFilters, reset: resetFiltersOrig } = useFilters({
  gender: initialUrlState.gender,
  nationality: initialUrlState.nationality,
  status: initialUrlState.status,
  role: initialUrlState.role,
})
const { sort, toggle: toggleSort, reset: resetSortOrig } = useSort(initialUrlState.sortCol || 'name', (initialUrlState.sortDir as any) || 'asc')

const totalCount = computed(() => usersStore.users.length) // Represents local accessible pool for this demo
const {
  state: selectionState,
  selectedCount,
  isIndeterminate,
  isSelected,
  toggle: toggleSelection,
  deselectAll,
  getSelectedFromList,
} = useSelection(totalCount)

// 2. Computed Data Pipeline
const filteredUsers = computed(() => {
  let list = usersStore.filteredUsers
  // Apply sort via composable instead of store directly
  if (sort.value.column) {
    list = [...list].sort(useSort(sort.value.column, sort.value.direction).sortFn)
  }
  return list
})

// 3. Columns Logic
const ALL_COLUMNS = [
  { key: 'name', label: 'User', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'gender', label: 'Gender', sortable: true },
  { key: 'location', label: 'Location', sortable: true },
  { key: 'age', label: 'Age', sortable: true },
]

const visibleColumns = computed(() => {
  const orderedKeys = usersStore.columnOrder
  return orderedKeys
    .map(key => ALL_COLUMNS.find(c => c.key === key))
    .filter(Boolean) as typeof ALL_COLUMNS
})

function handleColumnReorder(newKeys: string[]) {
  usersStore.saveColumnOrder(newKeys)
}

function getStatusClass(status: string) {
  switch (status) {
    case 'Active': return 'badge-success'
    case 'Inactive': return 'badge-danger'
    case 'Pending': return 'badge-warning'
    default: return 'badge-neutral'
  }
}

// 4. URL Sync & Store Sync
watch([debouncedQuery, filters, sort], () => {
  // Sync to store
  usersStore.setSearch(debouncedQuery.value)
  usersStore.setGenderFilter(filters.value.gender)
  usersStore.setNationalityFilter(filters.value.nationality)
  usersStore.setStatusFilter(filters.value.status)
  usersStore.setRoleFilter(filters.value.role)
  usersStore.setSortColumn(sort.value.column)
  usersStore.setSortDirection(sort.value.direction)
  
  // Sync to URL
  if (!isSyncingFromUrl()) {
    writeToUrl({
      q: debouncedQuery.value,
      ...filters.value,
      sortCol: sort.value.column,
      sortDir: sort.value.direction,
    })
    
    // Save history snapshot
    snapshot()
    
    // Reset scroll to top on search changes
    if (process.client) window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}, { deep: true })

// 5. State History (Undo/Redo)
function getCurrentState(): HistoryState {
  return { q: rawQuery.value, ...filters.value, sortCol: sort.value.column, sortDir: sort.value.direction }
}
function applyState(s: HistoryState) {
  rawQuery.value = s.q
  debouncedQuery.value = s.q
  filters.value.gender = s.gender
  filters.value.nationality = s.nationality
  filters.value.status = s.status
  filters.value.role = s.role
  sort.value.column = s.sortCol
  sort.value.direction = s.sortDir as 'asc'|'desc'
}
const { snapshot, undo, redo, canUndo, canRedo } = useStateHistory(getCurrentState, applyState)

function clearAllFilters() {
  resetSearchOrig()
  resetFiltersOrig()
  resetSortOrig()
}

// 6. Infinite Scroll
const scrollSentinel = ref<Element | null>(null)
useInfiniteScroll(scrollSentinel, () => usersStore.loadMore(), { enabled: computed(() => !usersStore.loading && !usersStore.loadingMore) })

// 7. Actions (Delete & Export)
function toggleSelectAllPage() {
  if (selectionState.isAllSelected) {
    deselectAll()
  } else if (isIndeterminate.value) {
    // If indeterminate, clear selection
    deselectAll()
  } else {
    // If none selected, select logically all
    selectionState.isAllSelected = true
    selectionState.excludedIds.clear()
    selectionState.selectedIds.clear()
  }
}

const isDeleting = ref(false)
const isConfirmOpen = ref(false)
const confirmTarget = ref<'single' | 'bulk' | null>(null)
const singleUserToDelete = ref<User | null>(null)

const confirmTitle = computed(() => confirmTarget.value === 'bulk' ? 'Delete Multiple Users' : 'Delete User')
const confirmMessage = computed(() => {
  if (confirmTarget.value === 'bulk') {
    if (selectionState.isAllSelected) return `Are you sure you want to permanently delete ALL records matching the current filters? This action cannot be undone.`
    return `Are you sure you want to permanently delete ${selectedCount.value} selected users?`
  }
  return `Are you sure you want to delete ${singleUserToDelete.value?.name}?`
})

function confirmDeleteIndividual(user: User) {
  singleUserToDelete.value = user
  confirmTarget.value = 'single'
  isConfirmOpen.value = true
}

function confirmDeleteBulk() {
  confirmTarget.value = 'bulk'
  isConfirmOpen.value = true
}

async function executeDelete() {
  isDeleting.value = true
  
  if (confirmTarget.value === 'single' && singleUserToDelete.value) {
    const user = singleUserToDelete.value
    // Optimistic delete
    usersStore.deleteUserLocally(user.id)
    try {
      await userService.deleteUser(user.id)
      toast.success('User deleted successfully')
    } catch {
      usersStore.restoreUsers([user]) // rollback
      toast.error('Failed to delete user')
    }
  } else if (confirmTarget.value === 'bulk') {
    // Handle bulk delete
    let idsToDelete: string[] = []
    let backupUsers: User[] = []
    
    if (selectionState.isAllSelected) {
      // Deleting all filtered items (in this demo, we just delete what's locally matching)
      backupUsers = filteredUsers.value
      idsToDelete = backupUsers.map(u => u.id)
    } else {
      idsToDelete = Array.from(selectionState.selectedIds)
      backupUsers = usersStore.users.filter(u => idsToDelete.includes(u.id))
    }
    
    usersStore.deleteUsersLocally(idsToDelete)
    deselectAll()
    
    try {
      await userService.bulkDelete(idsToDelete)
      toast.success(`${idsToDelete.length} users deleted successfully`)
    } catch {
      usersStore.restoreUsers(backupUsers)
      toast.error('Failed to delete users')
    }
  }
  
  isConfirmOpen.value = false
  isDeleting.value = false
  confirmTarget.value = null
  singleUserToDelete.value = null
}

function exportSelected() {
  let targetUsers: User[] = []
  if (selectionState.isAllSelected) {
    targetUsers = filteredUsers.value
  } else {
    const ids = Array.from(selectionState.selectedIds)
    targetUsers = usersStore.users.filter(u => ids.includes(u.id))
  }
  
  userService.downloadCSV(targetUsers)
  toast.success('Export started')
  deselectAll()
}

// 8. Init
async function loadInitial() {
  usersStore.loadColumnOrder()
  snapshot() // Initial snapshot for history
  if (usersStore.users.length === 0) {
    await usersStore.loadUsers(initialUrlState.page)
  }
}

function resetSearch() {
  rawQuery.value = ''
  debouncedQuery.value = ''
}

onMounted(loadInitial)
</script>
