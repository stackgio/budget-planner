/**
 * Drives the shareable production build in Chromium with placeholder figures.
 * Run `npm run build` first. Needs Playwright available to Node.
 */
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const { chromium } = createRequire(import.meta.url)('playwright')
const URL_ = 'http://127.0.0.1:4199/'
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4199', '--strictPort', '--bypass-lock'], { stdio: 'ignore' })
for (let i = 0; i < 50; i++) { try { await fetch(URL_); break } catch { await new Promise(r => setTimeout(r, 100)) } }
const browser = await chromium.launch(), problems = []
const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, hasTouch: false, acceptDownloads: true })
const watch = p => { p.setDefaultTimeout(5000); p.on('pageerror', e => problems.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_INTERNET|Failed to load/.test(m.text()) && problems.push(m.text())); p.on('request', r => r.url().startsWith(URL_) || /^(blob|data):/.test(r.url()) || problems.push('external request ' + r.url())); return p }
const p = watch(await ctx.newPage())
await p.clock.setFixedTime(new Date('2027-01-15T15:00:00Z'))
let step = ''
const test = async (name, fn) => { step = name; await fn(); console.log('ok  ' + name) }
const go = async page => { await p.goto(URL_ + '#/' + page); await p.waitForTimeout(80) }
const home = async (key, v) => { await p.waitForFunction(([k, v]) => document.querySelector(`[data-testid=${k}]`)?.textContent === v, [key, v], { timeout: 4000 }).catch(async () => assert.fail(`${key}: wanted ${v}, got ${await p.getByTestId(key).textContent()}`)) }
const totals = async (net, earned, spent, invested) => { await go('home'); await home('net', net); await home('earned', earned); await home('spent', spent); await home('invested', invested) }
const dlg = p.locator('dialog'), btn = (n, exact = false) => dlg.getByRole('button', { name: n, exact })
const closed = () => dlg.waitFor({ state: 'detached', timeout: 4000 })
const quick = async name => { await p.locator('nav').getByRole('button', { name: 'Quick add' }).click(); await btn(name, true).click() }
const field = l => dlg.getByLabel(l, { exact: true })

try {
  await p.goto(URL_)
  await test('first run asks for a setup file and rejects a bad one', async () => {
    const f = join(tmpdir(), 'bad.json'); await writeFile(f, '{"x":1}')
    await p.locator('input[type=file]').setInputFiles(f)
    await p.getByText('Nothing was changed').waitFor()
    await p.getByRole('button', { name: 'Start with placeholder numbers' }).click()
    await totals('$0.00', '$0.00', '$0.00', '$0.00')
  })
  await test('paycheck, bills, persistence, reversal', async () => {
    await quick('Paycheck'); await field('Payday').fill('2027-01-08'); await btn('Log paycheck').click(); await closed()
    await p.getByRole('checkbox', { name: /Rent/ }).click()
    await p.getByText('Paid Jan 15').waitFor()
    await totals('$1,400.00', '$2,000.00', '$600.00', '$0.00')
    await p.reload(); await home('spent', '$600.00')
    await go('budget'); await p.getByRole('button', { name: /Edit Rent/ }).click()
    await field('Amount').fill('612.34'); await btn('Save bill').click(); await closed()
    await totals('$1,387.66', '$2,000.00', '$612.34', '$0.00')
    await p.getByRole('checkbox', { name: /Rent/ }).click(); await home('spent', '$0.00')
    await p.locator('.toast').getByRole('button', { name: 'Undo' }).click(); await home('spent', '$612.34')
    await p.getByRole('checkbox', { name: /Rent/ }).click(); await home('spent', '$0.00')
  })
  await test('duplicate paycheck is refused in place', async () => {
    await quick('Paycheck'); await field('Payday').fill('2027-01-08'); await btn('Log paycheck').click()
    await dlg.getByText('already logged').waitFor(); await btn('Close').click(); await closed()
  })
  await test('overtime: preview, reserve, confirm, undo', async () => {
    await quick('Overtime'); await field('Overtime take-home').fill('344')
    await dlg.getByText('Tiles 50, 49').waitFor(); await dlg.getByText('$113.33').waitFor()
    await btn('Log pay and reserve tiles').click(); await dlg.getByText('Still to pay').waitFor()
    await btn('Close').click(); await totals('$2,344.00', '$2,344.00', '$0.00', '$0.00')
    await go('overtime'); await p.getByRole('button', { name: /4 tiles to pay/ }).click()
    await btn('Select all').click(); await btn('Confirm 5 payments').click(); await closed()
    await totals('$2,270.00', '$2,344.00', '$74.00', '$40.00')
    await go('overtime'); await p.getByRole('button', { name: /All confirmed/ }).click()
    await dlg.locator('.row', { hasText: 'Tile 50' }).getByRole('button', { name: 'Undo' }).click()
    await dlg.getByText('Still to pay').waitFor(); await btn('Close').click()
    await totals('$2,295.00', '$2,344.00', '$49.00', '$40.00')
    await go('overtime'); await p.getByRole('button', { name: /1 tile to pay/ }).click(); await btn('Edit').click()
    await field('Overtime take-home').fill('500'); await btn('Save changes').click(); await dlg.getByText('already confirmed').waitFor(); await btn('Close').click()
  })
  await test('challenge tiles: pay, edit, reopen', async () => {
    await go('challenges/0')
    await p.getByRole('button', { name: /^Tile 10,/ }).click(); await p.getByRole('button', { name: /^Tile 9,/ }).click()
    await p.getByRole('button', { name: /Review 2 tiles/ }).click(); await field('Where the money came from').selectOption('Side hustle')
    await btn('Confirm $19.00').click(); await closed(); await totals('$2,276.00', '$2,344.00', '$68.00', '$40.00')
    await go('challenges/0'); await p.getByRole('button', { name: /^Tile 10,/ }).click(); await p.getByRole('button', { name: 'Edit details' }).click()
    await field('Paid on').fill('2027-02-01'); await btn('Save changes').click(); await closed(); await totals('$2,286.00', '$2,344.00', '$58.00', '$40.00')
    await go('challenges/0'); await p.getByRole('button', { name: 'Tile 9 Side hustle' }).click(); await btn('Reopen tile').click(); await btn('Yes, reopen tile').click(); await closed()
    await totals('$2,295.00', '$2,344.00', '$49.00', '$40.00')
  })
  await test('SCHD purchase links to a tile and counts once', async () => {
    await quick('Investment'); await field('Ticker').fill('schd'); await field('Total paid').fill('39')
    await dlg.getByText('complete SCHD tile 39').click(); await btn('Log purchase').click(); await closed(); await totals('$2,295.00', '$2,344.00', '$49.00', '$79.00')
    await go('challenges/2'); assert.equal(await p.getByRole('button', { name: 'Tile 39, $39, completed' }).count(), 1)
    await quick('Investment'); await field('Ticker').fill('VOO'); await field('Total paid').fill('120.50'); await field('Shares (optional)').fill('0.25')
    await btn('Log purchase').click(); await closed()
    await go('investments'); await p.locator('.three', { hasText: 'VOO' }).click(); await p.getByText('$482.00 average cost').waitFor()
    await p.locator('.inset').getByRole('button', { name: /SCHD|VOO/ }).click(); await btn('Delete purchase').click(); await btn('Yes, delete purchase').click(); await closed()
    await totals('$2,295.00', '$2,344.00', '$49.00', '$79.00')
  })
  await test('income, expense, transfer, Roth, custom goal', async () => {
    await quick('Income'); await field('Amount').fill('75.25'); await field('Source').selectOption('Content income'); await btn('Log income').click(); await closed()
    await quick('Expense'); await field('Amount').fill('25'); await field('Or type your own category').fill('Pets'); await btn('Log expense').click(); await closed()
    await quick('Transfer'); await field('Amount').fill('300'); await btn('Log transfer').click(); await closed()
    await quick('Roth deposit'); await field('Amount').fill('50'); await btn('Log Roth deposit').click(); await closed()
    await quick('Savings goal'); await field('Goal name').fill('Car'); await field('Target').fill('1000'); await btn('Save goal').click(); await closed()
    await go('goals'); await p.getByRole('button', { name: '+ Deposit' }).click(); await field('Amount').fill('100'); await btn('Log transfer').click(); await closed(); await p.getByText('$100.00 of $1,000.00 · 10%').waitFor()
    await totals('$2,345.25', '$2,419.25', '$74.00', '$79.00')
    await go('cash-flow/Transfers'); await p.getByRole('button', { name: /Credit card payment/ }).click(); await field('Amount').fill('0'); await btn('Save changes').click(); await dlg.getByText('above zero').waitFor()
    await btn('Delete transfer').click(); await btn('Keep it').click(); await btn('Close').click()
    for (const v of ['Income', 'Months', 'Spending']) await p.getByRole('group', { name: 'Breakdown' }).getByRole('button', { name: v }).click()
    await p.getByRole('button', { name: 'February 2027', exact: true }).click(); await p.locator('.month', { hasText: 'February 2027' }).waitFor()
  })
  await test('tasks and habits', async () => {
    await quick('Task'); await field('What needs doing?').fill('Pay phone'); await btn('Add task').click(); await closed()
    await quick('Task'); await field('What needs doing?').fill('Stretch'); await dlg.getByText('Repeat as a habit').click(); await btn('Add task').click(); await closed()
    await go('tasks'); await p.getByRole('checkbox', { name: /Stretch/ }).click(); await p.getByText('1 of 2 done').first().waitFor()
    await p.getByRole('button', { name: 'Next day' }).click(); await p.getByText('0 of 1 done').first().waitFor()
    await p.reload(); await p.getByText('1 of 2 done').first().waitFor()
  })
  await test('assistant answers from records', async () => {
    await go('assistant')
    for (const [q, a] of [['How much have I invested this year?', '$79.00'], ['How much have I invested in VOO?', 'any VOO'], ['When is my next paycheck?', 'January 22'], ['What bills haven’t I paid?', '$662.84'], ['How should I distribute $700 of overtime?', 'preview']]) {
      await p.getByRole('button', { name: q }).click(); await p.locator('.theirs', { hasText: a }).last().waitFor()
    }
    await p.getByLabel('Your question').fill('spending last month'); await p.keyboard.press('Enter'); await p.getByText('No income or spending is recorded for December 2026').waitFor()
  })
  await test('settings: rules, targets, schedule', async () => {
    await go('settings'); await p.getByLabel('Display name').fill('Tester'); await p.getByRole('button', { name: 'Save profile' }).click(); await p.getByText('Profile saved').waitFor()
    await p.locator('.box', { hasText: 'Regular pay defaults' }).getByRole('button', { name: 'Edit', exact: true }).click(); await field('Needs %').fill('50'); await btn('Save defaults').click(); await dlg.getByText('must add up to 100').waitFor(); await field('Life %').fill('15'); await btn('Save defaults').click(); await closed(); await p.getByText('50 / 20 / 15 / 15').waitFor()
    await p.locator('.box', { hasText: 'Overtime rules' }).getByRole('button', { name: 'Edit' }).click(); await btn('+ Savings tile').click(); await dlg.getByText('Fill SCHD').click(); await btn('Save overtime rules').click(); await closed()
    await p.getByRole('button', { name: 'Set target' }).click(); await field('Target for deposits logged here').fill('200'); await btn('Save target').click(); await closed(); await p.getByRole('button', { name: /2027.*\$200\.00/ }).waitFor()
    await p.locator('.box', { hasText: 'Work schedule' }).getByRole('button', { name: 'Edit' }).click(); await btn('Friday').click(); await btn('Save schedule').click(); await closed(); await p.getByText('Day off').waitFor()
  })
  let backup
  await test('backup, erase, restore', async () => {
    await go('settings')
    const [dl] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: /Export full backup/ }).click()])
    backup = await dl.path(); const j = JSON.parse(await readFile(backup, 'utf8')); assert.equal(j.name, 'Tester'); assert.ok(j.entries.length >= 7)
    const [csv] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: /Export spreadsheet/ }).click()])
    assert.match(await readFile(await csv.path(), 'utf8'), /Spending,Pets,25\.00/)
    await p.getByRole('button', { name: /Erase my records/ }).click(); await btn('Erase records').click(); await dlg.getByText('Type ERASE to continue').waitFor(); await field('Type ERASE to confirm').fill('erase'); await btn('Erase records').click(); await closed()
    await totals('$0.00', '$0.00', '$0.00', '$0.00')
    await go('settings'); const f = join(tmpdir(), 'b.json'); await writeFile(f, await readFile(backup)); await p.locator('input[type=file]').setInputFiles(f)
    await btn('Replace my records').click(); await closed(); await totals('$2,345.25', '$2,419.25', '$74.00', '$79.00')
  })
  await test('two tabs stay in step', async () => {
    const q = watch(await ctx.newPage()); await q.clock.setFixedTime(new Date('2027-01-15T15:00:00Z')); await q.goto(URL_ + '#/budget')
    await q.getByRole('checkbox', { name: /Rent/ }).click(); await q.getByText('Paid Jan 15').waitFor(); await q.close()
    await home('spent', '$686.34'); await p.getByRole('checkbox', { name: /Phone/ }).click(); await home('spent', '$736.84')
  })
  await test('hide amounts', async () => {
    await p.getByRole('button', { name: 'Hide amounts' }).click(); assert.doesNotMatch(await p.locator('main').innerText(), /\$\d/)
    await p.reload(); await home('net', '••••'); await p.getByRole('button', { name: 'Show amounts' }).click()
  })
  await test('works offline after first load', async () => {
    await p.evaluate(() => navigator.serviceWorker.ready); await ctx.setOffline(true); await p.reload(); await home('spent', '$736.84')
    await quick('Expense'); await field('Amount').fill('1'); await btn('Log expense').click(); await closed(); await home('spent', '$737.84'); await ctx.setOffline(false)
  })
  await test('no sideways scrolling, unlabelled buttons or small targets at any width', async () => {
    const bad = [], seed = join(tmpdir(), 'b.json')
    await Promise.all([320, 393, 820, 1360].map(async width => {
      const c = await browser.newContext({ viewport: { width, height: 852 } }), q = watch(await c.newPage()), d = q.locator('dialog')
      await q.goto(URL_); await q.locator('input[type=file]').setInputFiles(seed); await q.getByTestId('net').waitFor()
      for (const page of ['home', 'budget', 'cash-flow', 'overtime', 'challenges/1', 'investments', 'tasks', 'goals', 'assistant', 'settings']) {
        await q.goto(URL_ + '#/' + page); await q.waitForTimeout(450)
        bad.push(...await q.evaluate(at => {
          const out = [], w = document.documentElement
          if (w.scrollWidth > w.clientWidth) out.push(at + ' scrolls sideways')
          for (const e of document.querySelectorAll('main button, main .box *, main .hero *')) {
            const r = e.getBoundingClientRect(); if (!r.width) continue
            if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' && !e.closest('svg,.hero,label.checkbox') && !['INPUT', 'SELECT'].includes(e.tagName)) out.push(`${at} overflow ${e.className} "${e.textContent.slice(0, 40)}"`)
            if (e.tagName === 'BUTTON') { if (!(e.textContent.trim() || e.ariaLabel)) out.push(at + ' unlabelled button'); if (r.height < 28) out.push(`${at} small button ${e.textContent}`) }
          }
          return out
        }, `${width} ${page}`))
      }
      await q.goto(URL_ + '#/home')
      for (const n of ['Paycheck', 'Overtime', 'Expense', 'Income', 'Investment', 'Transfer', 'Roth deposit', 'Task', 'Savings goal']) {
        await q.getByRole('button', { name: 'Quick add' }).filter({ visible: true }).click(); await d.getByRole('button', { name: n, exact: true }).click()
        if (await d.evaluate(e => e.scrollWidth > e.clientWidth)) bad.push(`${width} dialog ${n}`)
        await q.keyboard.press('Escape'); await d.waitFor({ state: 'detached' })
      }
      await c.close()
    }))
    assert.deepEqual(bad, [])
  })
  assert.deepEqual(problems, [])
  console.log('\nAll browser checks passed.')
} catch (e) {
  console.error(`FAILED in "${step}"\n`, e.message, problems); await p.screenshot({ path: join(tmpdir(), 'stack-daily-fail.png') }); process.exitCode = 1
} finally { await browser.close(); server.kill() }
