import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
  test('redirects to login when unauthenticated', async ({ page }) => {
    await page.goto('/users')
    // Should be intercepted by middleware and redirected
    await expect(page).toHaveURL(/.*\/auth\/login/)
  })

  test('successful login flow using demo credentials', async ({ page }) => {
    await page.goto('/auth/login')
    
    // Fill credentials
    await page.fill('input[type="email"]', 'demo@explorer.dev')
    await page.fill('input[type="password"]', 'Demo1234')
    
    // Submit
    await page.click('button[type="submit"]')
    
    // Should redirect to users page
    await expect(page).toHaveURL(/.*\/users/)
    await expect(page.locator('text=User Explorer')).toBeVisible()
    
    // Verify toast is shown
    await expect(page.locator('.toast-success')).toBeVisible()
    await expect(page.locator('.toast-success')).toContainText('Welcome back, Demo User!')
  })
  
  test('shows validation error for invalid credentials', async ({ page }) => {
    await page.goto('/auth/login')
    
    await page.fill('input[type="email"]', 'wrong@email.com')
    await page.fill('input[type="password"]', 'badpass')
    await page.click('button[type="submit"]')
    
    // URL remains login
    await expect(page).toHaveURL(/.*\/auth\/login/)
    // Error message appears
    await expect(page.locator('.text-danger')).toContainText('Invalid email or password')
  })
})
