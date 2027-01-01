import {test,expect,type Page} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const examples = [
  {slug:'card',name:'Card',total:'HK$1,095',planned:false},
  {slug:'face-recognition',name:'Face recognition',total:'HK$880',planned:false},
  {slug:'fingerprint',name:'Fingerprint',total:'HK$4,000',planned:false},
  {slug:'gps',name:'GPS',total:'HK$825',planned:true,phone:{person:'Sam',place:'Construction site',hk:'建築工地'}},
  {slug:'wi-fi',name:'Wi-Fi',total:'HK$2,880',planned:true,phone:{person:'Jo',place:'Coffee shop',hk:'咖啡店'}},
]
const path = (slug:string)=>'/clock-in/'+slug+'/'
const button = (page:Page,name:string)=>page.getByRole('button',{name,exact:true})

test.beforeEach(async({page})=>{
  // Keep the walkthroughs and their return trips to the homepage out of live chat.
  await page.route('https://app.johncrm.com/widget/chat.js',route=>route.fulfill({contentType:'text/javascript',body:''}))
})

test.afterEach(async({page})=>{
  const errors=await page.pageErrors({filter:'all'})
  const messages=await page.consoleMessages({filter:'all'})
  expect(errors.map(error=>error.message)).toEqual([])
  expect(messages.filter(message=>message.type()==='error').map(message=>message.text())).toEqual([])
})

async function checkPhone(page:Page,person:string,place:string) {
  const phone=page.locator('.method-phone .phone')
  const screen=phone.locator('.phone-screen')
  await expect(screen.locator('.notch-bar')).toContainText(/^0?8:00/)
  await expect(screen.locator('.phone-clock')).toContainText('08:00')
  await expect(screen.getByText(person,{exact:true})).toBeVisible()
  await expect(screen).toContainText(place)
  await expect(screen.locator('.phone-handle')).toBeVisible()
  const layout=await phone.evaluate(el=>{
    const {width,height}=el.getBoundingClientRect()
    const record=document.querySelector('.method-record')!.getBoundingClientRect()
    const content=el.querySelectorAll('b,strong,small,.phone-clock span,.phone-tabs svg,.phone-handle')
    const covered=Array.from(content).filter(item=>{
      const box=item.getBoundingClientRect()
      return box.left<record.right && box.right>record.left && box.top<record.bottom && box.bottom>record.top
    }).map(item=>item.textContent||item.getAttribute('class'))
    return {ratio:height/width,covered}
  })
  expect(layout.ratio).toBeCloseTo(2,2)
  expect(layout.covered).toEqual([])
}

async function checkWalkthrough(page:Page,example:typeof examples[number]) {
  const site=page.locator('.method-site')
  await expect(site.locator('h1')).toBeVisible()
  await expect(site.locator('h1')).toHaveAccessibleName(/\S/)
  const hero=site.locator('.method-hero')
  await expect(hero).toBeVisible()
  const badge=hero.locator('.method-planned')
  if(example.planned) {
    await expect(badge).toBeVisible()
    await expect(badge).toHaveText('Planned')
  } else await expect(badge).toHaveCount(0)
  await expect(hero.locator('img:visible').first()).toBeVisible()
  await page.evaluate(()=>document.fonts.ready)

  const chapters=site.locator('.method-chapters button[aria-expanded]')
  const expanded=site.locator('.method-chapters button[aria-expanded="true"]')
  await expect(chapters).toHaveCount(3)
  await expect(chapters.first()).toHaveAttribute('aria-expanded','true')
  await expect(expanded).toHaveCount(1)
  for(const i of [1,2,0]) {
    if(i===2) await chapters.nth(i).press('Enter')
    else await chapters.nth(i).click()
    await expect(chapters.nth(i)).toHaveAttribute('aria-expanded','true')
    await expect(expanded).toHaveCount(1)
  }

  const pay=site.locator('.method-pay [data-total]')
  await expect(pay).toBeVisible()
  await expect(pay).toHaveText(example.total)
  if(example.phone) await checkPhone(page,example.phone.person,example.phone.place)
  for(const image of await site.locator('img:visible').all()) {
    await image.scrollIntoViewIfNeeded()
    await expect.poll(()=>image.evaluate(el=>(el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  }
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
  expect(overflow).toBeLessThanOrEqual(1)
}

for(const example of examples) {
  test(example.name+' opens directly on desktop and reloads on a narrow phone',async({page})=>{
    const url=path(example.slug)
    expect((await page.goto(url))?.status()).toBe(200)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://doorman.johncrm.com'+url)
    await checkWalkthrough(page,example)
    await page.setViewportSize({width:320,height:568})
    expect((await page.reload())?.status()).toBe(200)
    await checkWalkthrough(page,example)
    if(example.phone) {
      await button(page,'Open menu').click()
      await button(page,'繁體中文').click()
      await button(page,'關閉選單').click()
      await checkPhone(page,example.phone.person,example.phone.hk)
    }
  })
}

test('desktop menus share spacing and the Features and Clock-in methods icons match',async({page})=>{
  // Features uses buttons on the homepage and links on method pages.
  for(const url of ['/',path('card')]) {
    await page.goto(url)
    for(const selector of ['.drop-features','.drop-methods','.drop-language']) {
      const drop=page.locator(selector)
      await drop.locator('.drop-trigger').click()
      const items=drop.locator('.drop-items')
      await expect(items).toHaveCSS('padding','10px')
      await expect(items).toHaveCSS('row-gap','6px')
      const heights=await items.locator('button,a').evaluateAll(rows=>rows.map(row=>row.getBoundingClientRect().height))
      expect(heights.length).toBeGreaterThan(0)
      expect(new Set(heights)).toEqual(new Set([43]))
      if(selector!=='.drop-language') {
        const icons=await items.locator('svg').evaluateAll(nodes=>nodes.map(node=>{
          const {width,height,stroke,strokeWidth}=getComputedStyle(node)
          return [width,height,stroke,parseFloat(strokeWidth)]
        }))
        expect(icons).toEqual(heights.map(()=>['19px','19px','rgb(33, 109, 137)',1.6]))
      }
      await page.keyboard.press('Escape')
    }
  }
})

for(const mobile of [false,true]) {
  const viewport=mobile?'Mobile':'Desktop'
  test(viewport+' visitors can identify planned methods, open one and reach the waitlist via FAQ',async({page})=>{
    if(mobile) await page.setViewportSize({width:390,height:844})
    await page.goto('/')
    const menu=page.locator(mobile?'#mobile-methods':'#menu-methods')
    const openMethods=async()=>{
      if(mobile) await button(page,'Open menu').click()
      await button(page,'Clock-in methods').click()
      await expect(menu).toBeVisible()
    }
    await openMethods()
    await expect(menu.locator('a[href^="/clock-in/"]')).toHaveCount(examples.length)
    for(const {slug,name,planned} of examples) {
      const link=menu.locator('a[href="'+path(slug)+'"]')
      await expect(link).toContainText(name)
      const badge=link.locator('.planned-label')
      if(planned) await expect(badge).toHaveText('Planned')
      else await expect(badge).toHaveCount(0)
    }
    await menu.locator('a[href="/clock-in/gps/"]').click()
    await expect(page).toHaveURL(path('gps'))
    await expect(page.locator('.method-hero .method-planned')).toBeVisible()
    await openMethods()
    await expect(menu.locator('a[aria-current="page"]')).toHaveAttribute('href',path('gps'))
    await expect(menu.locator('.planned-label')).toHaveText(['Planned','Planned'])
    if(!mobile) await page.keyboard.press('Escape')
    await button(page,'FAQ').click()
    const dialog=page.getByRole('dialog',{name:'FAQ'})
    await expect(dialog).toBeVisible()
    await dialog.getByRole('link',{name:'Join the waitlist'}).click()
    await expect(page.getByRole('textbox')).toBeInViewport()
    await expect(page).toHaveURL('/')
  })
}

test('language follows the visitor across methods, reloads and the return home',async({page})=>{
  await page.goto(path('card'))
  const heading=page.locator('.method-site h1')
  const english=await heading.innerText()
  await button(page,'Language · English').click()
  await button(page,'繁體中文').click()
  await expect(page.locator('html')).toHaveAttribute('lang','zh-HK')
  await expect(heading).not.toHaveText(english,{useInnerText:true})
  await page.locator('.drop-methods .drop-trigger').click()
  await page.locator('#menu-methods a[href="/clock-in/fingerprint/"]').click()
  await expect(page).toHaveURL(path('fingerprint'))
  await expect(page.locator('html')).toHaveAttribute('lang','zh-HK')
  const traditional=await heading.innerText()
  await page.reload()
  await expect(heading).toHaveText(traditional,{useInnerText:true})
  await expect(page.locator('html')).toHaveAttribute('lang','zh-HK')
  await page.setViewportSize({width:390,height:844})
  await button(page,'開啟選單').click()
  await button(page,'简体中文').click()
  await expect(page.locator('html')).toHaveAttribute('lang','zh-CN')
  const drawer=page.getByRole('dialog',{name:'导航'})
  await expect(drawer).toBeVisible()
  await expect(button(page,'简体中文')).toHaveAttribute('aria-pressed','true')
  await button(page,'关闭菜单').click()
  await expect(drawer).toBeHidden()
  await page.locator('.topbar .brand').click()
  await expect(page.locator('.tour-dock .advance')).toBeVisible()
  await expect(page).toHaveURL('/')
  await expect(page.locator('html')).toHaveAttribute('lang','zh-CN')
})

test('chapter links, pay summary, next method and return to the tour',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto(path('card'))
  await page.locator('.method-intro a').click()
  await expect(page.locator('#shift-title')).toBeInViewport()
  await page.locator('.method-summary').click()
  await expect(page.locator('[data-total]')).toBeInViewport()
  await page.locator('.method-close h2 a').click()
  await expect(page).toHaveURL(path('face-recognition'))
  await button(page,'Features').click()
  await page.locator('#menu-features [href="/#payslip"]').click()
  await expect(page.locator('#read-5 .pay-total strong')).toHaveText('22,928.25')
  await expect(page.locator('#read-5 .pay-base small')).toHaveText('200 h × HK$120')
  await expect(page.locator('#read-5 .pay-deduction')).toContainText('Employee MPF')
  await expect(page.locator('#read-5')).toBeInViewport()
  await expect(page).toHaveURL('/')
})

test('method pages have no serious automated accessibility findings',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  for(const slug of ['card','wi-fi']) {
    if(slug==='wi-fi') await page.setViewportSize({width:390,height:844})
    await page.goto(path(slug))
    await expect(page.locator('.method-hero')).toBeVisible()
    await page.evaluate(()=>document.fonts.ready)
    const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
    const issues=violations.filter(v=>v.impact==='critical'||v.impact==='serious')
    expect.soft(issues.map(({id,nodes})=>[id,nodes.map(n=>[n.target,n.failureSummary])]),slug).toEqual([])
  }
})
