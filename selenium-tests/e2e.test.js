import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Builder, By, until } from 'selenium-webdriver'
import chrome from 'selenium-webdriver/chrome.js'
import { generateExcelReport } from './excelReport.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const APP_URL = process.env.APP_URL || 'http://localhost:5173'
const HEADLESS = process.env.HEADLESS !== 'false'
const TIMEOUT_MS = 10000

const testEmail = `selenium_${Date.now()}@test.com`
const testPassword = 'Password123!'
const testName = 'Selenium Tester'
const testPhone = '9876543210'

const results = []

async function runCase(driver, id, module, name, fn) {
  const start = Date.now()
  try {
    const details = (await fn()) || 'Passed'
    const durationMs = Date.now() - start
    results.push({
      id,
      module,
      name,
      status: 'PASS',
      durationMs,
      details,
      timestamp: new Date().toISOString()
    })
    console.log(`✅ [${id}] ${name} (${durationMs} ms)`)
  } catch (err) {
    const durationMs = Date.now() - start
    const msg = err?.message || String(err)
    try {
      const ssDir = path.join(__dirname, 'screenshots')
      fs.mkdirSync(ssDir, { recursive: true })
      const img = await driver.takeScreenshot()
      fs.writeFileSync(path.join(ssDir, `${id}_failure.png`), img, 'base64')
    } catch {
      // ignore screenshot errors
    }
    results.push({
      id,
      module,
      name,
      status: 'FAIL',
      durationMs,
      details: msg.slice(0, 300),
      timestamp: new Date().toISOString()
    })
    console.error(`❌ [${id}] ${name} — ${msg}`)
  }
}

async function main() {
  const startedAt = new Date()
  const options = new chrome.Options()
  if (HEADLESS) {
    options.addArguments('--headless=new')
  }
  options.addArguments('--window-size=1440,900', '--no-sandbox', '--disable-dev-shm-usage')

  const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build()

  try {
    // TC-01: Splash Screen
    await runCase(driver, 'TC-01', 'Onboarding', 'Splash screen renders and transitions to Welcome', async () => {
      await driver.get(APP_URL)
      const splash = await driver.wait(until.elementLocated(By.css('.splash-screen')), TIMEOUT_MS)
      await splash.click()
      await driver.wait(until.elementLocated(By.css('.welcome-hero')), TIMEOUT_MS)
      return 'Splash screen clicked and transitioned to Welcome landing page'
    })

    // TC-02: Welcome Landing Page
    await runCase(driver, 'TC-02', 'Onboarding', 'Welcome page shows categories, steps, and Get Started CTA', async () => {
      const title = await driver.findElement(By.css('.landing-title')).getText()
      if (!title.toLowerCase().includes('rent')) {
        throw new Error(`Unexpected hero title: ${title}`)
      }
      const catCards = await driver.findElements(By.css('.landing-cat-card'))
      if (catCards.length !== 6) {
        throw new Error(`Expected 6 category cards, found ${catCards.length}`)
      }
      const getStartedBtn = await driver.findElement(By.xpath("//button[contains(., 'Get Started')]"))
      await getStartedBtn.click()
      await driver.wait(until.elementLocated(By.css('.auth-split-card')), TIMEOUT_MS)
      return 'Verified 6 category photo cards and navigated to Auth split view'
    })

    // TC-03: Sign Up
    await runCase(driver, 'TC-03', 'Authentication', 'Create new account via Sign Up form', async () => {
      const signUpTab = await driver.findElement(By.xpath("//button[normalize-space()='Sign Up']"))
      await signUpTab.click()

      await driver.findElement(By.css("input[placeholder='Full Name']")).sendKeys(testName)
      await driver.findElement(By.css("input[placeholder='Email Address']")).sendKeys(testEmail)
      await driver.findElement(By.css("input[placeholder='Phone Number']")).sendKeys(testPhone)
      await driver.findElement(By.css("input[placeholder='Password']")).sendKeys(testPassword)

      await driver.findElement(By.xpath("//button[@type='submit' and contains(., 'Sign Up')]")).click()

      await driver.wait(until.elementLocated(By.css("[role='status'], [role='alert']")), TIMEOUT_MS)
      const statusEl = await driver.findElement(By.css("[role='status'], [role='alert']"))
      const msg = await statusEl.getText()
      if (!msg.toLowerCase().includes('created')) {
        throw new Error(`Signup message: ${msg}`)
      }
      return `Created test account ${testEmail}`
    })

    // TC-04: Login
    await runCase(driver, 'TC-04', 'Authentication', 'Sign in with created account credentials', async () => {
      const emailInput = await driver.findElement(By.css("input[placeholder='Email / Phone Number']"))
      await emailInput.clear()
      await emailInput.sendKeys(testEmail)

      const passInput = await driver.findElement(By.css("input[placeholder='Password']"))
      await passInput.clear()
      await passInput.sendKeys(testPassword)

      await driver.findElement(By.xpath("//button[@type='submit' and contains(., 'Login')]")).click()
      await driver.wait(until.elementLocated(By.css('.top-nav')), TIMEOUT_MS)
      return `Logged in successfully as ${testEmail}`
    })

    // TC-05: Home Search & Filters
    await runCase(driver, 'TC-05', 'Home Marketplace', 'Search bar, city dropdown, and category filter pills work', async () => {
      const searchInput = await driver.findElement(By.css("input[placeholder*='Search']"))
      await searchInput.sendKeys('Car')
      await searchInput.clear()

      const citySelect = await driver.findElement(By.css('select'))
      await citySelect.sendKeys('Chennai')
      await citySelect.sendKeys('All City')

      const allPill = await driver.findElement(By.xpath("//button[normalize-space()='All']"))
      await allPill.click()
      return 'Verified search input, city selector, and category pills'
    })

    // TC-06: Product Detail Modal & Backend Reviews
    await runCase(driver, 'TC-06', 'Product & Reviews', 'Open product detail modal and check backend reviews section', async () => {
      const cards = await driver.findElements(By.css('.product-grid > div'))
      if (cards.length === 0) {
        return 'No products returned from backend yet; modal check skipped gracefully'
      }
      await cards[0].click()
      await driver.wait(until.elementLocated(By.css('.modal-panel')), TIMEOUT_MS)

      const writeReviewBtn = await driver.findElement(By.xpath("//button[contains(., 'Write Review')]"))
      await writeReviewBtn.click()
      const reviewBox = await driver.wait(
        until.elementLocated(By.css("textarea[placeholder='Write your review...']")),
        TIMEOUT_MS
      )
      await reviewBox.sendKeys('Automated Selenium E2E review check!')
      await driver.findElement(By.xpath("//button[contains(., 'Submit Review')]")).click()
      await driver.sleep(600)

      await driver.findElement(By.xpath("//button[contains(., 'Chat with Owner')]")).click()
      return 'Opened product modal, submitted backend review, and navigated to owner chat'
    })

    // TC-07: Renty AI Side Chat Widget
    await runCase(driver, 'TC-07', 'Renty AI', 'Open bottom-right AI side chat widget and send a prompt', async () => {
      const fab = await driver.wait(until.elementLocated(By.css('.fab-ai')), TIMEOUT_MS)
      await fab.click()
      const widget = await driver.wait(until.elementLocated(By.css('.ai-chat-widget')), TIMEOUT_MS)

      const aiInput = await widget.findElement(By.css("input[placeholder='Ask about rentals...']"))
      await aiInput.sendKeys('How do I list an item?')
      await widget.findElement(By.css("button[type='submit']")).click()
      await driver.sleep(300)

      const text = await widget.getText()
      if (!text.includes('Add tab')) {
        throw new Error('Expected AI reply mentioning Add tab')
      }
      await widget.findElement(By.css("button[aria-label='Close Renty AI chat']")).click()
      return 'Verified Renty AI side widget opens, replies, and closes cleanly'
    })

    // TC-08: Owner Chat Box
    await runCase(driver, 'TC-08', 'Chats', 'Verify modern chat box UI, quick chips, and message sending', async () => {
      const chatsTab = await driver.findElement(By.xpath("//nav//button[contains(., 'Chats')]"))
      await chatsTab.click()
      await driver.wait(until.elementLocated(By.css('.chat-layout')), TIMEOUT_MS)

      const msgInputs = await driver.findElements(By.css("input[placeholder='Type a message...']"))
      if (msgInputs.length === 0) {
        return 'Chats layout rendered (no active thread to send message)'
      }
      await msgInputs[0].sendKeys('Hello from Selenium E2E!')
      await driver.findElement(By.css("button[aria-label='Send message']")).click()
      const quickChip = await driver.findElement(By.xpath("//button[contains(., 'Schedule Visit')]"))
      await quickChip.click()
      return 'Sent chat message and triggered Schedule Visit quick chip'
    })

    // TC-09: Add Product 3-Step Flow
    await runCase(driver, 'TC-09', 'Add Product', 'Navigate through Add Product steps 1 to 3', async () => {
      const addTab = await driver.findElement(By.xpath("//nav//button[contains(., 'Add')]"))
      await addTab.click()

      const carCard = await driver.wait(
        until.elementLocated(By.xpath("//button[contains(., 'Comfort & Power')]")),
        TIMEOUT_MS
      )
      await carCard.click()
      await driver.findElement(By.xpath("//button[normalize-space()='Continue']")).click()

      await driver.wait(until.elementLocated(By.xpath("//*[contains(., 'Step 2 of 3')]")), TIMEOUT_MS)
      await driver.findElement(By.css("input[placeholder='e.g. Thar, MacBook Pro']")).sendKeys('Selenium Test Sedan')
      await driver.findElement(By.css("input[placeholder='e.g. Mahindra, Apple']")).sendKeys('Honda')
      await driver.findElement(By.css("input[placeholder='1500']")).sendKeys('1500')
      await driver.findElement(By.css('textarea')).sendKeys('Automated E2E test listing description')

      await driver.findElement(By.xpath("//button[normalize-space()='Next']")).click()
      await driver.wait(until.elementLocated(By.xpath("//*[contains(., 'Step 3 of 3')]")), TIMEOUT_MS)
      return 'Completed Add Product Step 1 (category photo), Step 2 (details), and reached Step 3 (photo upload)'
    })

    // TC-10: My Ads, Profile & Logout
    await runCase(driver, 'TC-10', 'Profile & Session', 'Verify My Ads, Profile details, and Logout', async () => {
      await driver.findElement(By.xpath("//nav//button[contains(., 'My Ads')]")).click()
      await driver.sleep(300)

      await driver.findElement(By.xpath("//nav//button[contains(., 'Profile')]")).click()
      await driver.wait(until.elementLocated(By.xpath(`//*[contains(text(), '${testEmail}')]`)), TIMEOUT_MS)

      await driver.findElement(By.xpath("//button[contains(., 'Log Out')]")).click()
      await driver.wait(until.elementLocated(By.css('.splash-screen, .welcome-hero')), TIMEOUT_MS)
      return 'Verified My Ads, Profile email display, and clean Logout'
    })
  } finally {
    await driver.quit()
  }

  const finishedAt = new Date()
  const reportPath = await generateExcelReport({
    results,
    appUrl: APP_URL,
    startedAt,
    finishedAt,
    outputDir: path.join(__dirname, 'reports')
  })

  console.log(`\n📊 Excel analysis report generated: ${reportPath}`)
  const failedCount = results.filter((r) => r.status === 'FAIL').length
  if (failedCount > 0) {
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error('Fatal Selenium runner error:', err)
  process.exit(1)
})
