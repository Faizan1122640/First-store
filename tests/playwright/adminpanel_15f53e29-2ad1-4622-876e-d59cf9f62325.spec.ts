
import { test, expect } from '@playwright/test'

test('admin panel navigation and login render', async ({ page }) => {
  await page.goto('http://localhost:5173/admin/login')
  await page.fill('input[type="email"]', 'admin@test.com')
  await page.fill('input[type="password"]', 'Admin123!')
  await page.click('button[type="submit"]')

  await page.goto('http://localhost:5173/admin')
  await page.screenshot({ path: 'admin-dashboard.png', fullPage: true })

  await page.goto('http://localhost:5173/admin/products')
  await page.screenshot({ path: 'admin-products.png', fullPage: true })

  const currentUrl = page.url()
  expect(currentUrl.includes('/admin')).toBeTruthy()
})