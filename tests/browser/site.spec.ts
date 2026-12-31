import {test,expect,type Page} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

function button(page:Page,name:string) {
  return page.getByRole('button',{name,exact:true})
}
async function go(page:Page,chapter='home') {
  // Keep automated test visits out of the live WebChat workspace.
  if(page.url()==='about:blank') {
    await page.route('https://app.johncrm.com/widget/chat.js',route=>route.fulfill({contentType:'text/javascript',body:''}))
  }
  return page.goto('./#'+chapter)
}

test('a queued resize keeps the new chapter when navigating',async({page})=>{
  await go(page,'clock-in')
  await expect(page.locator('.staff-card')).toBeInViewport()
  await page.evaluate(async()=>{
    window.dispatchEvent(new Event('resize'))
    history.replaceState(null,'','#timesheet')
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  })
  await expect(page.locator('.timesheet')).toBeInViewport()
})

test('the chapter tooltip sits left of the arrow and chat pauses playback',async({page})=>{
  await go(page)
  const arrow=page.locator('.advance')
  const tip=arrow.locator('span')
  await arrow.hover()
  await expect(tip).toHaveCSS('opacity','1')
  const label=await tip.boundingBox()
  const control=await arrow.boundingBox()
  expect(label!.x+label!.width).toBeLessThan(control!.x)
  expect(label!.y+label!.height/2).toBeCloseTo(control!.y+control!.height/2,0)

  // Simulate the asynchronously inserted widget host and its open state.
  await page.evaluate(()=>{
    const host=document.createElement('div')
    host.setAttribute('data-johncrm-chat','')
    host.tabIndex=-1
    document.body.append(host)
  })
  const chat=page.locator('.chat-slot [data-johncrm-chat]')
  await expect(chat).toHaveCount(1)
  await button(page,'See how Doorman works').click()
  await expect(page.locator('.site')).toHaveAttribute('data-playback','playing')
  await chat.evaluate(el=>el.setAttribute('data-lenis-prevent',''))
  await expect(page.locator('.site')).toHaveAttribute('data-playback','paused')
  await chat.press('ArrowRight')
  await expect(page.locator('.site')).toHaveAttribute('data-playback','paused')
})

for(const [width,height] of [[1280,720],[390,844]]) {
  test('the reader keeps the slim phone edge through the turn at '+width+'×'+height,async({page})=>{
    await page.setViewportSize({width,height})
    await go(page)
    const mid=await page.locator('.runway').evaluate(async runway=>{
      const frame=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))
      const body=runway.querySelector<HTMLElement>('.device')!
      const chassis=body.querySelector<HTMLElement>('.chassis')!
      const side=body.querySelector<HTMLElement>('.power-side')!
      const phoneEdge=side.offsetWidth
      const ratio=phoneEdge/body.offsetWidth
      window.scrollTo(0,(runway.offsetHeight-innerHeight)*.3/6)
      for(let i=0;i<8;i++) {
        await frame()
        if(parseFloat(body.style.getPropertyValue('--yaw')) < -85) break
      }
      const edge={
        yaw:parseFloat(body.style.getPropertyValue('--yaw')),opacity:getComputedStyle(body).opacity,
        style:getComputedStyle(chassis).transformStyle,phoneEdge,ratio,turnEdge:side.offsetWidth,
        faces:chassis.querySelectorAll(':scope > .panel').length,
      }
      window.scrollTo(0,(runway.offsetHeight-innerHeight)/6)
      await frame()
      await frame()
      return {...edge, readerEdge:side.offsetWidth,sameBody:chassis.isConnected && !!chassis.querySelector('.reader-face')}
    })
    expect(Math.abs(mid.yaw+90)).toBeLessThan(1.5)
    expect(mid.ratio).toBeGreaterThan(.085)
    expect(mid.ratio).toBeLessThan(.11)
    expect(mid.turnEdge).toBe(mid.phoneEdge)
    expect(mid.readerEdge).toBe(mid.phoneEdge)
    expect(mid).toMatchObject({style:'preserve-3d',opacity:'1',faces:2,sameBody:true})
    await expect(page.locator('.shared-time')).toHaveText('09:00')
    await expect(page.locator('.reader .wordmark, .reader .vents')).toHaveCount(0)
    await expect(page.locator('.reader-signal')).toBeVisible()
    await expect(page.locator('.staff-card .wordmark')).toBeVisible()
  })
}

test('borderless actions stay in place on hover and press',async({page})=>{
  await go(page)
  await page.evaluate(()=>document.fonts.ready)
  await expect(page.locator('.brand .wordmark')).toHaveCSS('height','23px')
  for (const cta of [page.locator('.header-end .solid'),button(page,'See how Doorman works')]) {
    await expect(cta).toHaveCSS('border-top-width','0px')
    const rect=await cta.boundingBox()
    await cta.hover()
    await page.mouse.down()
    try {
      await expect(cta).toHaveCSS('transform','none')
      expect(await cta.boundingBox()).toEqual(rect)
    } finally {
      await page.mouse.move(1,100)
      await page.mouse.up()
    }
  }
  await expect(page.locator('.header-end .solid')).toHaveCSS('height','51.5px')
  await expect(page.locator('.start')).toHaveCSS('height','19.5px')
})

test('the waitlist shows the Doorman SVG without a byline or helper text and keeps the footer reachable',async({page})=>{
  await go(page,'waitlist')
  const launch=page.locator('.launch')
  const logo=launch.getByRole('img',{name:'Doorman',exact:true})
  await expect(logo).toHaveAttribute('src',/\.svg$|^data:image\/svg\+xml/)
  await expect.poll(()=>logo.evaluate(img=>(img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  await expect(launch.locator('.by-john, .john-logo, p')).toHaveCount(0)
  await expect(launch.getByRole('button')).toHaveText(['Join the waitlist'])
  const footer=page.locator('.site-footer')
  await expect(footer.getByRole('link',{name:'JOHN CRM'})).toHaveAttribute('href','https://www.johncrm.com/')
  await expect(footer).toContainText('© 2027 2x4 Technology Limited')
  expect(await footer.locator('nav a').evaluateAll(links=>links.map(link=>link.getAttribute('href')))).toEqual([
    'https://www.johncrm.com/referral-program/','https://www.johncrm.com/privacy-policy',
    'https://www.johncrm.com/terms-of-service','https://www.johncrm.com/docs','https://www.linkedin.com/company/johncrm/',
  ])
  await expect(footer).toBeInViewport({ratio:.98})
  for(const [width,height] of [[390,844],[320,568]]) {
    await page.setViewportSize({width,height})
    await expect(page.locator('.brand .wordmark')).toHaveCSS('height','20px')
    await expect(page.locator('.signup .solid')).toHaveCSS('border-top-width','0px')
    await expect(page.locator('.signup .solid')).toHaveCSS('height','48px')
    await expect(page.getByRole('textbox')).toHaveCSS('height','48px')
    if(height>800) await expect(footer.locator('div[lang=en]')).toBeInViewport({ratio:.98})
    await page.keyboard.press('End')
    await expect(footer).toBeInViewport({ratio:.98})
  }
})

for(const [width,height] of [[320,568],[568,320],[375,812],[390,844],[430,805],[600,820]]) {
  test('the waitlist form and errors clear the tour controls at '+width+'×'+height,async({page})=>{
    await page.route('https://script.google.com/**',route=>route.abort('failed'))
    await page.setViewportSize({width,height})
    await go(page,'waitlist')
    const signup=page.locator('.signup')
    const checkGap=async()=>{
      await expect(signup).toBeInViewport({ratio:1})
      const gap=await signup.evaluate(el=>{
        const chapters=document.querySelector('.chapter-nav')!.getBoundingClientRect()
        const advance=document.querySelector('.advance')!.getBoundingClientRect()
        return Math.min(chapters.top,advance.top)-el.getBoundingClientRect().bottom
      })
      expect(gap).toBeGreaterThanOrEqual(0)
    }
    const field=page.getByRole('textbox')
    await checkGap()
    await field.fill('visitor@example.test')
    await field.press('Enter')
    await expect(page.getByRole('alert')).toContainText('couldn’t confirm')
    await checkGap()
  })
}

test('animation, pause, language, resume and manual control',async({page})=>{
  await go(page)
  await expect(page.getByRole('heading',{level:1})).toHaveText('From clock-in to payday.')
  await button(page,'See how Doorman works').click()
  await button(page,'Pause tour').click()
  const position=await page.evaluate(()=>scrollY)
  await button(page,'Language · English').click()
  await button(page,'繁體中文').click()
  await expect(page.locator('html')).toHaveAttribute('lang','zh-HK')
  expect(await page.evaluate(()=>scrollY)).toEqual(position)
  await button(page,'繼續導覽').click()
  await expect(page.locator('.site')).toHaveAttribute('data-playback','playing')
  await page.mouse.move(480,410)
  await page.mouse.wheel(0,370)
  await expect(page.locator('.site')).toHaveAttribute('data-playback','idle')
  await expect(page).toHaveURL(/#clock-in$/)
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang','zh-HK')
  await expect(page.getByRole('heading',{name:'一拍卡，就記下上班時間。'})).toBeVisible()
})

test('all seven chapters are keyboard accessible and retain the example',async({page})=>{
  await go(page,'timesheet')
  await expect(page.locator('.shared-time')).toHaveText('09:00')
  await expect(page.locator('.minutes')).toHaveText('45 min')
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.approval-state')).toHaveText('Approved')
  await button(page,'Payday').click()
  await expect(page.locator('.pay-total strong')).toHaveText('22,928.25')
  await expect(page.locator('.pay-ot strong')).toHaveText('135.00')
  await expect(page.locator('.minutes')).toHaveText('45 min')
  await button(page,'Waitlist').click()
  await expect(page.getByRole('heading',{name:'Coming soon.'})).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('textbox')).toBeFocused()
  const home=page.locator('.advance')
  await expect(home).toHaveAccessibleName('Doorman home')
  await home.press('Enter')
  await expect(page).toHaveURL(/#home$/)
  await expect(page.getByRole('heading',{level:1})).toBeVisible()
})

test('reading mode honors reduced motion with all scenes and a single form',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await go(page)
  await expect(page.locator('.reader-stage')).toHaveCount(7)
  await expect(page.getByRole('textbox')).toHaveCount(1)
  await button(page,'See how Doorman works').click()
  await expect(page.locator('#read-1')).toBeInViewport()
  await button(page,'FAQ').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await button(page,'Approval').click()
  await expect(page.locator('#read-3')).toBeInViewport()
  await button(page,'How it works').click()
  await button(page,'View animation').click()
  await expect(page.locator('.site')).toHaveAttribute('data-chapter','3')
  await expect(page.locator('.reader-stage')).toHaveCount(0)
})

test('the confirmation needs an acknowledged save and retries retain the email',async({page})=>{
  let posts=0
  await page.route('https://script.google.com/**',route=>{
    posts++
    if(posts===1)return route.abort('failed')
    return route.fulfill({status:200,json:{result:'saved'},headers:{'Access-Control-Allow-Origin':'*'}})
  })
  await go(page,'waitlist')
  const field=page.getByRole('textbox')
  await expect(field).not.toHaveAttribute('aria-describedby')
  await field.fill('wrong')
  await field.press('Enter')
  await expect(page.getByRole('alert')).toHaveText('Enter a valid email address.')
  await expect(field).toHaveAccessibleDescription('Enter a valid email address.')
  expect(posts).toBe(0)
  await field.fill('visitor@example.test')
  await field.press('Enter')
  await expect(page.getByRole('alert')).toContainText('couldn’t confirm')
  await expect(field).toHaveValue('visitor@example.test')
  await button(page,'Try again').click()
  await expect(page.getByText('You’re on the list.')).toBeVisible()
  expect(posts).toBe(2)
  await button(page,'Language · English').click()
  await button(page,'简体中文').click()
  await expect(page.getByText('你已加入等候名单。')).toBeVisible()
})

test('Hong Kong defaults to Traditional Chinese on first visit',async({browser,baseURL})=>{
  const context=await browser.newContext({timezoneId:'Asia/Hong_Kong',baseURL})
  const page=await context.newPage()
  await go(page)
  await expect(page.locator('html')).toHaveAttribute('lang','zh-HK')
  await context.close()
})

for(const [width,height] of [[320,568],[390,844],[768,1024],[844,390],[1280,720],[1920,1080]]) {
  test('responsive product screens at '+width+'×'+height,async({page})=>{
    await page.setViewportSize({width,height})
    const exceptions:string[]=[]
    page.on('pageerror',error=>exceptions.push(error.message))
    const checks=[
      ['home','.start'],['clock-in','.staff-card'],['timesheet','.timesheet'],
      ['approval','.approval-window'],['payroll','.pay-sheet'],['payslip','.pay-sheet'],['waitlist','.email-row'],
    ]
    for(const [hash,selector] of checks) {
      await go(page,hash)
      await expect(page.locator(selector)).toBeInViewport({ratio:.99})
      const chat=await page.locator('.chat-slot').boundingBox()
      const arrow=await page.locator('.advance').boundingBox()
      expect(chat!.x+chat!.width/2).toBeCloseTo(arrow!.x+arrow!.width/2,0)
      expect(chat!.y+chat!.height).toBeLessThan(arrow!.y)
      const scene=await page.locator(hash==='home'?'.device':selector).boundingBox()
      expect(scene!.y+scene!.height<=chat!.y || scene!.x+scene!.width<=chat!.x,hash).toBeTruthy()
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1)
      if(hash==='clock-in' && width<=height) {
        const tick=await page.locator('.reader-pad .lucide-check').boundingBox()
        const card=await page.locator('.staff-card').boundingBox()
        expect(tick!.y+tick!.height/2).toBeLessThan(card!.y)
      }
      if(hash==='timesheet') {
        const positions=await page.locator('.shared-time span,.time-columns strong,.minutes strong')
          .evaluateAll(items=>items.map(item=>{const r=item.getBoundingClientRect();return r.y+r.height/2}))
        expect(positions).toHaveLength(4)
        expect(Math.max(...positions)-Math.min(...positions)).toBeLessThan(2)
      }
    }
    expect(exceptions).toEqual([])
  })
}

test('mobile menu language choices and launch form',async({page})=>{
  await page.setViewportSize({width:360,height:710})
  await go(page,'payroll')
  await button(page,'Open menu').click()
  await button(page,'简体中文').click()
  await expect(page.getByRole('heading',{name:'把加班时间计入薪资。'})).toBeVisible()
  await expect(page.locator('.pay-ot')).toContainText('加班费')
  await button(page,'打开菜单').click()
  await button(page,'加入等候名单').click()
  await expect(page.getByRole('textbox')).toBeInViewport()
})

test('touch playback keeps its place during rotation and language changes',async({browser,browserName,baseURL})=>{
  const portrait={width:375,height:812}
  const context=await browser.newContext({
    hasTouch:true,isMobile:browserName!=='firefox',viewport:portrait,baseURL,timezoneId:'UTC',
  })
  try {
    const page=await context.newPage()
    await go(page)
    await button(page,'See how Doorman works').tap()
    await expect(page.locator('.site')).toHaveAttribute('data-chapter','1')
    await button(page,'Pause tour').tap()
    const position=()=>page.locator('.runway').evaluate(el=>scrollY/(el.offsetHeight-innerHeight))
    const paused=await position()
    await page.setViewportSize({width:812,height:375})
    await expect.poll(position).toBeCloseTo(paused,2)
    await button(page,'Open menu').tap()
    await button(page,'繁體中文').tap()
    await expect(page.locator('.site')).toHaveAttribute('data-playback','paused')
    await button(page,'繼續導覽').tap()
    await expect(page.locator('.site')).toHaveAttribute('data-playback','playing')
    await page.setViewportSize(portrait)
    await button(page,'出糧日').tap()
    await expect(page.locator('.minutes')).toHaveText('45 分鐘')
    await expect(page.locator('.pay-total strong')).toHaveText('22,928.25')
    await button(page,'開啟選單').tap()
    await button(page,'简体中文').tap()
    await button(page,'等候名单').tap()
    await expect(page.getByRole('textbox',{name:'邮箱地址'})).toBeInViewport()
  } finally {
    await context.close()
  }
})

test('no serious automated accessibility findings on the main entry points',async({page})=>{
  for(const chapter of ['home','clock-in','timesheet','approval','payroll','payslip','waitlist']) {
    await go(page,chapter)
    await page.evaluate(()=>document.fonts.ready)
    const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
    const issues=violations.filter(v=>v.impact==='critical'||v.impact==='serious')
    expect.soft(issues.map(({id,nodes})=>[id,nodes.map(n=>[n.target,n.failureSummary])]),chapter).toEqual([])
  }
})
