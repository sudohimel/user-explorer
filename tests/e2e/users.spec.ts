import { test, expect } from '@playwright/test'

test.describe('Users Page', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/auth/login')
    await page.fill('input[type="email"]', 'demo@explorer.dev')
    await page.fill('input[type="password"]', 'Demo1234')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL(/.*\/users/)
  })

  test('URL synchronizes with search input', async ({ page }) => {
    // Wait for the data table to finish loading
    await expect(page.locator('.table-desktop')).toBeVisible()

    const searchInput = page.locator('input[placeholder="Search users by name, email, location..."]')
    
    // Type a query
    await searchInput.fill('Admin')
    
    // Check URL (should update after 300ms debounce)
    await page.waitForURL(/.*q=Admin/)
    
    // Refresh page
    await page.reload()
    
    // Search input should still have the value
    await expect(searchInput).toHaveValue('Admin')
  })
})
