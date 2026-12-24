'use strict'

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { JSDOM } = require('jsdom')

// Vue captures the DOM globals when it is first imported.
const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/' })
for (const name of ['window', 'document', 'Node', 'Element', 'HTMLElement', 'SVGElement', 'Event', 'MouseEvent']) {
  globalThis[name] = dom.window[name]
}
globalThis.self = dom.window

const { createApp, h, nextTick, reactive, resolveComponent } = require('vue')
const plugin = require('../dist/vue-rangedate-picker.js')

function mountPicker(t, props = {}) {
  const events = []
  const state = reactive({ props })
  const container = document.createElement('div')
  document.body.appendChild(container)
  const app = createApp({
    render() {
      return h(resolveComponent('vue-rangedate-picker'), {
        ...state.props,
        onSelected: range => events.push(range)
      })
    }
  })
  app.use(plugin)
  app.mount(container)
  t.after(() => {
    app.unmount()
    container.remove()
  })
  return { app, container, events, state }
}

async function click(element) {
  assert.ok(element, 'Expected an element to click')
  element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  await nextTick()
}

function day(container, monthSelector, value) {
  const days = container.querySelectorAll(`${monthSelector} .calendar_days li`)
  const result = Array.from(days).find(element => element.textContent.trim() === String(value))
  assert.ok(result, `Could not find day ${value} in ${monthSelector}`)
  return result
}

function dateParts(date) {
  return [date.getFullYear(), date.getMonth(), date.getDate()]
}

const december = { startActiveMonth: 11, startActiveYear: 2023 }

test('registers the plugin and renders a supplied range', async t => {
  const range = { start: new Date(2023, 11, 11), end: new Date(2023, 11, 21) }
  const { app, container } = mountPicker(t, { ...december, currentDateRange: range })
  assert.ok(app.component('vue-rangedate-picker'))
  assert.equal(container.querySelector('.input-date').textContent.trim(), '11 Dec 2023 - 21 Dec 2023')
  assert.equal(container.querySelector('.calendar'), null)
  await click(container.querySelector('.input-date'))
  assert.ok(container.querySelector('.calendar'))
  assert.equal(container.querySelector('.calendar-head h2').textContent, 'Choose Dates')
  await click(container.querySelector('.calendar-head .close'))
  assert.equal(container.querySelector('.calendar'), null)
})

test('supports local component registration without installing the plugin', t => {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const app = createApp({ render: () => h(resolveComponent('picker'), december) })
  app.component('picker', plugin)
  app.mount(container)
  t.after(() => {
    app.unmount()
    container.remove()
  })
  assert.ok(container.querySelector('.input-date'))
})

test('selects and applies the dates displayed in the calendar', async t => {
  const { container, events } = mountPicker(t, december)
  await click(container.querySelector('.input-date'))
  await click(day(container, '.calendar_month_left', 10))
  await click(day(container, '.calendar_month_left', 12))
  assert.ok(day(container, '.calendar_month_left', 10).classList.contains('calendar_days_selected'))
  assert.ok(day(container, '.calendar_month_left', 11).classList.contains('calendar_days_in-range'))
  assert.ok(day(container, '.calendar_month_left', 12).classList.contains('calendar_days_selected'))
  await click(container.querySelector('.calendar-btn-apply'))
  assert.equal(events.length, 1)
  assert.deepEqual(dateParts(events[0].start), [2023, 11, 10])
  assert.deepEqual(dateParts(events[0].end), [2023, 11, 12])
  assert.equal(container.querySelector('.input-date').textContent.trim(), '10 Dec 2023 - 12 Dec 2023')
  assert.equal(container.querySelector('.calendar'), null)
})

test('selects and highlights a range crossing the year boundary', async t => {
  const { container, events } = mountPicker(t, december)
  await click(container.querySelector('.input-date'))
  await click(day(container, '.calendar_month_left', 31))
  await click(day(container, '.calendar_month_right', 2))
  assert.ok(day(container, '.calendar_month_left', 31).classList.contains('calendar_days_selected'))
  assert.ok(day(container, '.calendar_month_right', 1).classList.contains('calendar_days_in-range'))
  assert.ok(day(container, '.calendar_month_right', 2).classList.contains('calendar_days_selected'))
  await click(container.querySelector('.calendar-btn-apply'))
  assert.deepEqual(dateParts(events[0].start), [2023, 11, 31])
  assert.deepEqual(dateParts(events[0].end), [2024, 0, 2])
  assert.equal(container.querySelector('.input-date').textContent.trim(), '31 Dec 2023 - 02 Jan 2024')
})

test('highlights supplied date ranges by local calendar day even when they include times', async t => {
  const { container } = mountPicker(t, {
    ...december,
    currentDateRange: {
      start: new Date(2023, 11, 30, 12, 30),
      end: new Date(2024, 0, 2, 23, 59, 59)
    }
  })
  await click(container.querySelector('.input-date'))
  assert.ok(day(container, '.calendar_month_left', 30).classList.contains('calendar_days_selected'))
  assert.ok(day(container, '.calendar_month_left', 31).classList.contains('calendar_days_in-range'))
  assert.ok(day(container, '.calendar_month_right', 1).classList.contains('calendar_days_in-range'))
  assert.ok(day(container, '.calendar_month_right', 2).classList.contains('calendar_days_selected'))
})

test('built-in presets display and emit the intended local dates', async t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date(2024, 0, 15, 12) })
  const { container, events } = mountPicker(t, december)
  const cases = [
    ['Today', [2024, 0, 15], [2024, 0, 15], '15 Jan 2024 - 15 Jan 2024'],
    ['This Month', [2024, 0, 1], [2024, 0, 31], '01 Jan 2024 - 31 Jan 2024'],
    ['Last Month', [2023, 11, 1], [2023, 11, 31], '01 Dec 2023 - 31 Dec 2023']
  ]
  for (const [label, start, end, display] of cases) {
    await click(container.querySelector('.input-date'))
    const preset = Array.from(container.querySelectorAll('.calendar_preset-ranges'))
      .find(item => item.textContent.trim() === label)
    await click(preset)
    assert.equal(container.querySelector('.input-date').textContent.trim(), display)
    await click(container.querySelector('.calendar-btn-apply'))
    const selected = events.at(-1)
    assert.deepEqual(dateParts(selected.start), start)
    assert.deepEqual(dateParts(selected.end), end)
  }
  assert.equal(events.length, cases.length)
})

test('aligns January weekdays across the year boundary and navigates both ways', async t => {
  const { container } = mountPicker(t, december)
  await click(container.querySelector('.input-date'))
  assert.equal(container.querySelector('.calendar_month_left .months-text').textContent.trim(), 'December 2023')
  assert.equal(container.querySelector('.calendar_month_right .months-text').textContent.trim(), 'January 2024')
  const januaryFirstRow = Array.from(container.querySelector('.calendar_month_right .calendar_days').children)
  assert.equal(januaryFirstRow[0].textContent.trim(), '')
  assert.equal(januaryFirstRow[1].textContent.trim(), '1')
  await click(container.querySelector('.calendar_month_right .right'))
  assert.equal(container.querySelector('.calendar_month_left .months-text').textContent.trim(), 'January 2024')
  assert.equal(container.querySelector('.calendar_month_right .months-text').textContent.trim(), 'February 2024')
  await click(container.querySelector('.calendar_month_left .left'))
  assert.equal(container.querySelector('.calendar_month_left .months-text').textContent.trim(), 'December 2023')
  assert.equal(container.querySelector('.calendar_month_right .months-text').textContent.trim(), 'January 2024')
})

test('applies a custom preset and emits its dates', async t => {
  const presetRange = { start: new Date(2023, 11, 5), end: new Date(2023, 11, 15) }
  const { container, events } = mountPicker(t, {
    ...december,
    presetRanges: { trip: () => ({ label: 'Trip', dateRange: presetRange }) }
  })
  await click(container.querySelector('.input-date'))
  const preset = container.querySelector('.calendar_preset-ranges')
  assert.equal(preset.textContent.trim(), 'Trip')
  await click(preset)
  assert.ok(preset.classList.contains('active-preset'))
  assert.equal(container.querySelector('.input-date').textContent.trim(), '05 Dec 2023 - 15 Dec 2023')
  await click(container.querySelector('.calendar-btn-apply'))
  assert.equal(events.length, 1)
  assert.deepEqual(dateParts(events[0].start), [2023, 11, 5])
  assert.deepEqual(dateParts(events[0].end), [2023, 11, 15])
})

test('shows consecutive months for a preset spanning a year', async t => {
  const range = { start: new Date(2023, 10, 30), end: new Date(2024, 0, 2) }
  const { container } = mountPicker(t, {
    ...december,
    presetRanges: { holiday: { label: 'Holiday', dateRange: range } }
  })
  await click(container.querySelector('.input-date'))
  await click(container.querySelector('.calendar_preset-ranges'))
  assert.equal(container.querySelector('.calendar_month_left .months-text').textContent.trim(), 'November 2023')
  assert.equal(container.querySelector('.calendar_month_right .months-text').textContent.trim(), 'December 2023')
})

test('updates the displayed range when the parent changes the prop', async t => {
  const { container, state } = mountPicker(t, {
    ...december,
    currentDateRange: { start: new Date(2023, 11, 2), end: new Date(2023, 11, 3) }
  })
  assert.equal(container.querySelector('.input-date').textContent.trim(), '02 Dec 2023 - 03 Dec 2023')
  state.props.currentDateRange = { start: new Date(2024, 0, 2), end: new Date(2024, 0, 4) }
  await nextTick()
  assert.equal(container.querySelector('.input-date').textContent.trim(), '02 Jan 2024 - 04 Jan 2024')
})

test('renders localized labels, custom styles and right-to-left layout', async t => {
  const { container } = mountPicker(t, {
    ...december,
    i18n: 'ID',
    righttoleft: 'true',
    captions: { title: 'Pilih tanggal', ok_button: 'Terapkan' },
    styles: { daysWeeks: 'custom-weekdays' }
  })
  await click(container.querySelector('.input-date'))
  assert.ok(container.querySelector('.calendar-right-to-left'))
  assert.equal(container.querySelector('.calendar-head h2').textContent, 'Pilih tanggal')
  assert.equal(container.querySelector('.calendar-btn-apply').textContent, 'Terapkan')
  assert.equal(container.querySelector('.calendar_month_right .months-text').textContent.trim(), 'Januari 2024')
  assert.equal(container.querySelector('.custom-weekdays li').textContent, 'Min')
})

test('compact mode shows presets and switches to the calendar for date selection', async t => {
  const { container, events } = mountPicker(t, { ...december, compact: 'true' })
  assert.ok(container.querySelector('.calendar-mobile'))
  assert.equal(container.querySelector('.calendar_month_left'), null)
  assert.ok(container.querySelector('.calendar_preset-ranges'))
  await click(container.querySelector('.input-date'))
  assert.ok(container.querySelector('.calendar_month_left'))
  assert.equal(container.querySelector('.calendar_preset-ranges'), null)
  await click(day(container, '.calendar_month_left', 10))
  await click(day(container, '.calendar_month_left', 12))
  assert.equal(container.querySelector('.calendar_month_left'), null)
  assert.ok(container.querySelector('.calendar_preset-ranges'))
  await click(container.querySelector('.calendar-btn-apply'))
  assert.equal(events.length, 1)
  assert.deepEqual(dateParts(events[0].start), [2023, 11, 10])
  assert.deepEqual(dateParts(events[0].end), [2023, 11, 12])
  assert.ok(container.querySelector('.calendar-mobile'))
})
