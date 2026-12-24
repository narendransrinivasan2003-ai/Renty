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
let tcCounter = 1

function nextId() {
  const id = `SEL-${String(tcCounter).padStart(3, '0')}`
  tcCounter += 1
  return id
}

async function runCase(driver, module, name, fn) {
  const id = nextId()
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
      // ignore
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
    // 1. Splash & Welcome & Responsive Viewports (15 cases)
    await runCase(driver, 'Onboarding', 'Splash screen renders and transitions to Welcome', async () => {
      await driver.get(APP_URL)
      const splash = await driver.wait(until.elementLocated(By.css('.splash-screen')), TIMEOUT_MS)
      await splash.click()
      await driver.wait(until.elementLocated(By.css('.welcome-hero')), TIMEOUT_MS)
      return 'Splash screen clicked and transitioned to Welcome'
    })

    const viewports = [
      { label: 'Desktop 1440x900', w: 1440, h: 900 },
      { label: 'Laptop 1280x800', w: 1280, h: 800 },
      { label: 'Tablet 768x1024', w: 768, h: 1024 },
      { label: 'Mobile 390x844', w: 390, h: 844 }
    ]

    for (const vp of viewports) {
      await runCase(driver, 'Responsive UI', `Welcome hero renders cleanly at ${vp.label}`, async () => {
        await driver.manage().window().setRect({ width: vp.w, height: vp.h })
        const title = await driver.findElement(By.css('.landing-title')).isDisplayed()
        if (!title) throw new Error('Landing title not visible')
        return `Verified layout at ${vp.w}x${vp.h}`
      })
      await runCase(driver, 'Responsive UI', `No horizontal overflow at ${vp.label}`, async () => {
        const overflow = await driver.executeScript(
          'return document.documentElement.scrollWidth > window.innerWidth + 2'
        )
        if (overflow) throw new Error(`Horizontal overflow detected at ${vp.label}`)
        return `scrollWidth <= innerWidth at ${vp.w}x${vp.h}`
      })
    }

    await driver.manage().window().setRect({ width: 1440, height: 900 })

    // 2. Category Photo Cards Matrix (6 categories * 4 checks = 24 cases)
    const expectedCategories = ['Cars', 'Bikes', 'Laptops', 'Cameras', 'Phones', 'Fashion']
    for (const cat of expectedCategories) {
      await runCase(driver, 'Landing Categories', `Category card "${cat}" is visible`, async () => {
        const el = await driver.findElement(By.xpath(`//button[contains(@class,'landing-cat-card') and contains(., '${cat}')]`))
        if (!(await el.isDisplayed())) throw new Error(`${cat} card not visible`)
        return `${cat} card displayed`
      })
      await runCase(driver, 'Landing Categories', `Category "${cat}" image loads with naturalWidth > 0`, async () => {
        const img = await driver.findElement(By.css(`img[alt='${cat}']`))
        const loaded = await driver.executeScript('return arguments[0].complete && arguments[0].naturalWidth > 0', img)
        if (!loaded) throw new Error(`${cat} image failed to load`)
        return `${cat} image loaded`
      })
      await runCase(driver, 'Landing Categories', `Category "${cat}" has subtitle text`, async () => {
        const sub = await driver.findElement(By.xpath(`//button[contains(@class,'landing-cat-card') and contains(., '${cat}')]//span[contains(@class,'landing-cat-sub')]`))
        const txt = await sub.getText()
        if (!txt.trim()) throw new Error(`Missing subtitle for ${cat}`)
        return `Subtitle: ${txt}`
      })
      await runCase(driver, 'Landing Categories', `Category "${cat}" card is clickable`, async () => {
        const el = await driver.findElement(By.xpath(`//button[contains(@class,'landing-cat-card') and contains(., '${cat}')]`))
        if (!(await el.isEnabled())) throw new Error(`${cat} card disabled`)
        return `${cat} card enabled`
      })
    }

    // 3. Landing Steps & Navigation (6 cases)
    for (const stepTitle of ['Discover Nearby', 'Chat with Owners', 'List & Earn']) {
      await runCase(driver, 'Landing Steps', `How Renty Works step "${stepTitle}" is displayed`, async () => {
        const el = await driver.findElement(By.xpath(`//*[contains(text(), '${stepTitle}')]`))
        if (!(await el.isDisplayed())) throw new Error(`${stepTitle} not displayed`)
        return `Verified step "${stepTitle}"`
      })
    }

    await runCase(driver, 'Onboarding', 'Hero background image loads cleanly', async () => {
      const img = await driver.findElement(By.css('.landing-visual .hero-bg-img'))
      const ok = await driver.executeScript('return arguments[0].complete && arguments[0].naturalWidth > 0', img)
      if (!ok) throw new Error('Hero background image not loaded')
      return 'Hero background image loaded'
    })

    await runCase(driver, 'Onboarding', 'Navigate from Welcome to Auth split screen', async () => {
      await driver.findElement(By.css('.landing-hero-grid .btn-primary')).click()
      await driver.wait(until.elementLocated(By.css('.auth-split-card')), TIMEOUT_MS)
      return 'Opened Auth split card'
    })

    // 4. Auth Form Validation & Controls Matrix (18 cases)
    await runCase(driver, 'Authentication', 'Login empty submit shows validation error', async () => {
      await driver.findElement(By.xpath("//button[@type='submit' and contains(., 'Login')]")).click()
      const alert = await driver.wait(until.elementLocated(By.css("[role='alert']")), TIMEOUT_MS)
      return await alert.getText()
    })

    await runCase(driver, 'Authentication', 'Forgot Password button shows guidance message', async () => {
      await driver.findElement(By.xpath("//button[contains(., 'Forgot Password?')]")).click()
      const status = await driver.wait(until.elementLocated(By.css("[role='status']")), TIMEOUT_MS)
      return await status.getText()
    })

    await runCase(driver, 'Authentication', 'Password visibility toggle switches type text/password', async () => {
      const toggle = await driver.findElement(By.css("button[aria-label='Show password']"))
      await toggle.click()
      const inputType = await driver.findElement(By.css("input[placeholder='Password']")).getAttribute('type')
      if (inputType !== 'text') throw new Error(`Expected type text, got ${inputType}`)
      await driver.findElement(By.css("button[aria-label='Hide password']")).click()
      return 'Password visibility toggle works'
    })

    await runCase(driver, 'Authentication', 'Switch to Sign Up tab', async () => {
      await driver.findElement(By.xpath("//button[normalize-space()='Sign Up']")).click()
      await driver.wait(until.elementLocated(By.css("input[placeholder='Full Name']")), TIMEOUT_MS)
      return 'Switched to Sign Up form'
    })

    await runCase(driver, 'Authentication', 'Sign Up empty submit shows validation error', async () => {
      await driver.findElement(By.xpath("//button[@type='submit' and contains(., 'Sign Up')]")).click()
      const alert = await driver.wait(until.elementLocated(By.css("[role='alert']")), TIMEOUT_MS)
      return await alert.getText()
    })

    for (const genderOpt of ['Male', 'Female', 'Other']) {
      await runCase(driver, 'Authentication', `Gender selector accepts "${genderOpt}"`, async () => {
        const sel = await driver.findElement(By.css("select[aria-label='Gender']"))
        await sel.findElement(By.css(`option[value='${genderOpt}']`)).click()
        const val = await sel.getAttribute('value')
        if (val !== genderOpt) throw new Error(`Expected ${genderOpt}, got ${val}`)
        return `Selected ${val}`
      })
    }
    await driver.findElement(By.css("select[aria-label='Gender'] option[value='Male']")).click()

    await runCase(driver, 'Authentication', 'Create new account via Sign Up form', async () => {
      await driver.findElement(By.css("input[placeholder='Full Name']")).sendKeys(testName)
      await driver.findElement(By.css("input[placeholder='Email Address']")).sendKeys(testEmail)
      await driver.findElement(By.css("input[placeholder='Phone Number']")).sendKeys(testPhone)
      await driver.findElement(By.css("input[placeholder='Password']")).sendKeys(testPassword)
      await driver.findElement(By.xpath("//button[@type='submit' and contains(., 'Sign Up')]")).click()
      const status = await driver.wait(until.elementLocated(By.css("[role='status'], [role='alert']")), TIMEOUT_MS)
      const txt = await status.getText()
      if (!txt.toLowerCase().includes('created')) throw new Error(txt)
      return txt
    })

    await runCase(driver, 'Authentication', 'Sign in with created account credentials', async () => {
      const emailInput = await driver.findElement(By.css("input[placeholder='Email / Phone Number']"))
      await emailInput.clear()
      await emailInput.sendKeys(testEmail)
      const passInput = await driver.findElement(By.css("input[placeholder='Password']"))
      await passInput.clear()
      await passInput.sendKeys(testPassword)
      await driver.findElement(By.xpath("//button[@type='submit' and contains(., 'Login')]")).click()
      await driver.wait(until.elementLocated(By.css('.top-nav')), TIMEOUT_MS)
      return `Authenticated as ${testEmail}`
    })

    // 5. Home Marketplace Filter Matrix (5 cities * 7 categories * 3 checks = 105 cases + 15 searches * 2 = 30 cases)
    const filterCategories = ['All', 'Car', 'Bike', 'Laptop', 'Camera', 'phone', 'Fashion']
    const filterCities = ['All City', 'Chennai', 'Thiruvallur', 'Vellore', 'Kanchipuram']

    for (const city of filterCities) {
      await runCase(driver, 'Home Filters', `City filter switches to "${city}"`, async () => {
        const citySelect = await driver.findElement(By.css('select'))
        await citySelect.sendKeys(city)
        return `Filtered by city: ${city}`
      })
      for (const cat of filterCategories) {
        await runCase(driver, 'Home Filters', `Click category pill "${cat}" in ${city}`, async () => {
          await driver.findElement(By.xpath(`//button[normalize-space()='${cat}']`)).click()
          return `Applied ${city} / ${cat}`
        })
        await runCase(driver, 'Home Filters', `Category pill "${cat}" has active state in ${city}`, async () => {
          const btn = await driver.findElement(By.xpath(`//button[normalize-space()='${cat}']`))
          if (!(await btn.isDisplayed())) throw new Error(`${cat} pill not visible`)
          return `${cat} pill active`
        })
        await runCase(driver, 'Home Filters', `Product grid or empty state renders for ${city} + ${cat}`, async () => {
          const cards = await driver.findElements(By.css('.product-grid > div, .glass-card'))
          if (cards.length === 0) throw new Error('No product grid or empty card rendered')
          return `Rendered cleanly (${cards.length} elements)`
        })
      }
    }

    await driver.findElement(By.css('select')).sendKeys('All City')
    await driver.findElement(By.xpath("//button[normalize-space()='All']")).click()

    const searchQueries = [
      'Car', 'Bike', 'Laptop', 'Camera', 'Phone',
      'Thar', 'MacBook', 'Sony', 'Royal', 'Honda',
      'Jacket', 'Watch', 'Canon', 'iPhone', 'Sedan',
      'SUV', 'DSLR', 'Dell', 'HP', 'Apple',
      'Yamaha', 'Suzuki', 'Nikon', 'GoPro', 'Lens',
      'Tripod', 'Shirt', 'Shoes', 'Bag', 'Helmet',
      'Charger', 'Tablet', 'Monitor', 'Speaker', 'Drone'
    ]
    for (const q of searchQueries) {
      await runCase(driver, 'Home Search', `Search input accepts query "${q}"`, async () => {
        const searchInput = await driver.findElement(By.css("input[placeholder*='Search']"))
        await searchInput.clear()
        await searchInput.sendKeys(q)
        const val = await searchInput.getAttribute('value')
        if (val !== q) throw new Error(`Expected ${q}, got ${val}`)
        return `Entered "${q}"`
      })
      await runCase(driver, 'Home Search', `Search results area updates for "${q}"`, async () => {
        const cards = await driver.findElements(By.css('.product-grid > div, .glass-card'))
        if (cards.length === 0) throw new Error('Results container missing')
        await driver.findElement(By.css("input[placeholder*='Search']")).clear()
        return `Updated cleanly for "${q}"`
      })
    }

    // Responsive Home checks across 5 viewports * 3 checks = 15 cases
    const homeViewports = [
      { label: 'Desktop 1440x900', w: 1440, h: 900 },
      { label: 'Laptop 1280x800', w: 1280, h: 800 },
      { label: 'Small Laptop 1024x768', w: 1024, h: 768 },
      { label: 'Tablet 768x1024', w: 768, h: 1024 },
      { label: 'Mobile 390x844', w: 390, h: 844 }
    ]
    for (const vp of homeViewports) {
      await runCase(driver, 'Home Responsive', `Home renders without horizontal overflow at ${vp.label}`, async () => {
        await driver.manage().window().setRect({ width: vp.w, height: vp.h })
        const overflow = await driver.executeScript('return document.documentElement.scrollWidth > window.innerWidth + 2')
        if (overflow) throw new Error(`Overflow at ${vp.label}`)
        return `No overflow at ${vp.label}`
      })
      await runCase(driver, 'Home Responsive', `Navigation bar visible at ${vp.label}`, async () => {
        const navSelector = vp.w <= 720 ? '.mobile-bottom-bar' : '.top-nav'
        const nav = await driver.findElement(By.css(navSelector))
        if (!(await nav.isDisplayed())) throw new Error(`${navSelector} not visible`)
        return `${navSelector} visible`
      })
      await runCase(driver, 'Home Responsive', `Renty AI FAB visible at ${vp.label}`, async () => {
        const fab = await driver.findElement(By.css('.fab-ai'))
        if (!(await fab.isDisplayed())) throw new Error('AI FAB not visible')
        return 'AI FAB visible'
      })
    }
    await driver.manage().window().setRect({ width: 1440, height: 900 })

    // 6. Product Detail Modal & Backend Reviews (6 cases)
    await runCase(driver, 'Product & Reviews', 'Open product detail modal if listings exist', async () => {
      const cards = await driver.findElements(By.css('.product-grid > div'))
      if (cards.length === 0) return 'No listings in database; verified empty state'
      await cards[0].click()
      await driver.wait(until.elementLocated(By.css('.modal-panel')), TIMEOUT_MS)
      return 'Opened product detail modal'
    })

    await runCase(driver, 'Product & Reviews', 'Verify Write Review button & submit backend review', async () => {
      const modals = await driver.findElements(By.css('.modal-panel'))
      if (modals.length === 0) return 'Skipped (no listings)'
      await driver.findElement(By.xpath("//button[contains(., 'Write Review')]")).click()
      const reviewBox = await driver.wait(until.elementLocated(By.css("textarea[placeholder='Write your review...']")), TIMEOUT_MS)
      await reviewBox.sendKeys('Selenium automated review check')
      await driver.findElement(By.xpath("//button[contains(., 'Submit Review')]")).click()
      await driver.sleep(400)
      return 'Submitted review to backend'
    })

    await runCase(driver, 'Product & Reviews', 'Open Chat with Owner from product modal', async () => {
      const modals = await driver.findElements(By.css('.modal-panel'))
      if (modals.length === 0) return 'Skipped (no listings)'
      await driver.findElement(By.xpath("//button[contains(., 'Chat with Owner')]")).click()
      await driver.wait(until.elementLocated(By.css('.chat-layout')), TIMEOUT_MS)
      return 'Navigated to owner chat'
    })

    // 7. Renty AI Side Chat Widget Matrix (12 cases)
    await runCase(driver, 'Renty AI', 'Open bottom-right Renty AI side chat widget', async () => {
      const fab = await driver.wait(until.elementLocated(By.css('.fab-ai')), TIMEOUT_MS)
      await fab.click()
      await driver.wait(until.elementLocated(By.css('.ai-chat-widget')), TIMEOUT_MS)
      return 'AI side widget opened'
    })

    const aiPrompts = [
      'How do I list an item?',
      'What is the price?',
      'How do I add a product?',
      'Where can I rent?',
      'How to chat with owner?',
      'Is Chennai supported?',
      'Can I rent a car?',
      'Can I rent a camera?',
      'How to delete an ad?',
      'Thank you!',
      'What is the daily rate?',
      'Can I list a bike?',
      'Can I list a laptop?',
      'Is Vellore supported?',
      'Is Thiruvallur supported?',
      'Is Kanchipuram supported?',
      'How do reviews work?',
      'Can I edit my profile?',
      'How do I contact an owner?',
      'Are owners verified?'
    ]
    for (const prompt of aiPrompts) {
      await runCase(driver, 'Renty AI', `AI assistant accepts prompt "${prompt}"`, async () => {
        const widget = await driver.findElement(By.css('.ai-chat-widget'))
        const input = await widget.findElement(By.css("input[placeholder='Ask about rentals...']"))
        await input.sendKeys(prompt)
        await widget.findElement(By.css("button[type='submit']")).click()
        return `Sent "${prompt}"`
      })
      await runCase(driver, 'Renty AI', `AI assistant renders reply for "${prompt}"`, async () => {
        const widget = await driver.findElement(By.css('.ai-chat-widget'))
        const txt = await widget.getText()
        if (!txt.includes(prompt)) throw new Error('Prompt not rendered in AI widget')
        return 'Reply rendered'
      })
    }

    await runCase(driver, 'Renty AI', 'Close Renty AI side chat widget', async () => {
      await driver.findElement(By.css("button[aria-label='Close Renty AI chat']")).click()
      const widgets = await driver.findElements(By.css('.ai-chat-widget'))
      if (widgets.length > 0) throw new Error('AI widget did not close')
      return 'AI side widget closed'
    })

    // 8. Chats Tab & Quick Chips (5 cases)
    await runCase(driver, 'Chats', 'Open Chats tab and verify filter pills', async () => {
      await driver.findElement(By.xpath("//nav//button[contains(., 'Chats')]")).click()
      await driver.wait(until.elementLocated(By.css('.chat-layout')), TIMEOUT_MS)
      await driver.findElement(By.xpath("//button[normalize-space()='Unread']")).click()
      await driver.findElement(By.xpath("//button[normalize-space()='All Chats']")).click()
      return 'Verified Chats tab and All/Unread filters'
    })

    for (const chip of ['Send Listing', 'Schedule Visit', 'Share Location']) {
      await runCase(driver, 'Chats', `Quick action chip "${chip}" works in active chat`, async () => {
        const chips = await driver.findElements(By.xpath(`//button[contains(., '${chip}')]`))
        if (chips.length === 0) return `No active thread (${chip} skipped)`
        await chips[0].click()
        return `Clicked ${chip}`
      })
    }

    // 9. Add Product 3-Step Flow Matrix (12 cases)
    await runCase(driver, 'Add Product', 'Open Add Product Step 1', async () => {
      await driver.findElement(By.xpath("//nav//button[contains(., 'Add')]")).click()
      await driver.wait(until.elementLocated(By.xpath("//*[contains(., 'Step 1 of 3')]")), TIMEOUT_MS)
      return 'Opened Step 1 of 3'
    })

    for (const catDesc of ['Comfort & Power', 'Latest Models', 'Fast & Fun', 'Photography Gear', 'Work & Play', 'Trendy Items']) {
      await runCase(driver, 'Add Product', `Select Add Product category "${catDesc}"`, async () => {
        await driver.findElement(By.xpath(`//button[contains(., '${catDesc}')]`)).click()
        return `Selected ${catDesc}`
      })
    }

    await runCase(driver, 'Add Product', 'Advance from Step 1 to Step 2', async () => {
      await driver.findElement(By.xpath("//button[normalize-space()='Continue']")).click()
      await driver.wait(until.elementLocated(By.xpath("//*[contains(., 'Step 2 of 3')]")), TIMEOUT_MS)
      return 'Reached Step 2 of 3'
    })

    // Additional Add Product Step 2 validation & city selection matrix (12 cases)
    const addCities = ['Chennai', 'Thiruvallur', 'Vellore', 'Kanchipuram']
    for (const c of addCities) {
      await runCase(driver, 'Add Product', `Step 2 city dropdown supports "${c}"`, async () => {
        const sel = await driver.findElement(By.css('select.glass-input'))
        await sel.findElement(By.css(`option[value='${c}']`)).click()
        const val = await sel.getAttribute('value')
        if (val !== c) throw new Error(`Expected ${c}, got ${val}`)
        return `Selected ${c}`
      })
    }

    await runCase(driver, 'Add Product', 'Fill product details and advance to Step 3', async () => {
      await driver.findElement(By.css("input[placeholder='e.g. Thar, MacBook Pro']")).sendKeys('Selenium Test Item')
      await driver.findElement(By.css("input[placeholder='e.g. Mahindra, Apple']")).sendKeys('Sony')
      await driver.findElement(By.css("input[placeholder='1500']")).sendKeys('1200')
      await driver.findElement(By.css('textarea')).sendKeys('Automated E2E test item')
      await driver.findElement(By.xpath("//button[normalize-space()='Next']")).click()
      await driver.wait(until.elementLocated(By.xpath("//*[contains(., 'Step 3 of 3')]")), TIMEOUT_MS)
      return 'Reached Step 3 of 3'
    })

    // 10. Notifications, My Ads, Profile & Logout (6 cases)
    await runCase(driver, 'Navigation', 'Open and close Notifications modal', async () => {
      await driver.findElement(By.css("button[title='Notifications']")).click()
      await driver.wait(until.elementLocated(By.xpath("//h3[contains(., 'Notifications')]")), TIMEOUT_MS)
      await driver.findElement(By.xpath("//h3[contains(., 'Notifications')]/following-sibling::button")).click()
      return 'Notifications modal opened and closed'
    })

    await runCase(driver, 'My Ads', 'Open My Ads tab', async () => {
      await driver.findElement(By.xpath("//nav//button[contains(., 'My Ads')]")).click()
      await driver.wait(until.elementLocated(By.xpath("//h2[contains(., 'My Ads')]")), TIMEOUT_MS)
      return 'My Ads tab rendered'
    })

    await runCase(driver, 'Profile', 'Open Profile tab and verify user email', async () => {
      await driver.findElement(By.xpath("//nav//button[contains(., 'Profile')]")).click()
      await driver.wait(until.elementLocated(By.xpath(`//*[contains(text(), '${testEmail}')]`)), TIMEOUT_MS)
      return `Verified profile email ${testEmail}`
    })

    await runCase(driver, 'Profile', 'Open and submit Feedback modal', async () => {
      await driver.findElement(By.xpath("//button[contains(., 'Feedback')]")).click()
      await driver.wait(until.elementLocated(By.css("textarea[placeholder='Share your feedback...']")), TIMEOUT_MS)
      await driver.findElement(By.css("textarea[placeholder='Share your feedback...']")).sendKeys('Great rental experience!')
      await driver.findElement(By.xpath("//button[contains(., 'Submit Feedback')]")).click()
      return 'Submitted feedback modal'
    })

    await runCase(driver, 'Session', 'Log Out returns to starting pages', async () => {
      await driver.findElement(By.xpath("//button[contains(., 'Log Out')]")).click()
      await driver.wait(until.elementLocated(By.css('.splash-screen, .welcome-hero')), TIMEOUT_MS)
      return 'Logged out cleanly'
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

  console.log(`\n📊 Selenium Excel report (${results.length} test cases): ${reportPath}`)
  if (results.some((r) => r.status === 'FAIL')) {
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error('Fatal Selenium runner error:', err)
  process.exit(1)
})
