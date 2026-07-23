// Renders a Markdown pass/fail table into the GitHub Actions run summary.
// Reads the Playwright JSON reporter output (results.json) and appends to the
// file named by $GITHUB_STEP_SUMMARY. Dependency-free; safe to run locally by
// pointing GITHUB_STEP_SUMMARY at any writable path.

import { readFileSync, appendFileSync, writeFileSync } from 'node:fs'

const RESULTS = process.env.PW_RESULTS ?? 'results.json'
const SUMMARY = process.env.GITHUB_STEP_SUMMARY
// Standalone copy of the rendered table; the PR-comment step reads this file so
// the comment and the run-page summary always match.
const SUMMARY_FILE = process.env.PW_SUMMARY_FILE ?? 'summary.md'

// Playwright statuses map onto four buckets for the summary.
const ICON = { passed: '✅', failed: '❌', timedOut: '⏱️', flaky: '🟡', skipped: '⚪️' }

function loadReport(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (err) {
    console.error(`ci-summary: could not read ${path}: ${err.message}`)
    return null
  }
}

// Walk suites → specs, collecting one row per spec (i.e. per test case).
function collectSpecs(suite, out = []) {
  for (const spec of suite.specs ?? []) {
    // A spec is `ok` when every retry group ends green. Derive a display status
    // from the spec's tests: failed if any test failed, flaky if it recovered.
    const tests = spec.tests ?? []
    const statuses = tests.map((t) => t.status) // 'expected' | 'unexpected' | 'flaky' | 'skipped'
    let status = 'passed'
    if (statuses.includes('unexpected')) status = 'failed'
    else if (statuses.includes('flaky')) status = 'flaky'
    else if (statuses.length && statuses.every((s) => s === 'skipped')) status = 'skipped'

    const duration = tests
      .flatMap((t) => t.results ?? [])
      .reduce((max, r) => Math.max(max, r.duration ?? 0), 0)

    out.push({ title: spec.title, status, duration })
  }
  for (const child of suite.suites ?? []) collectSpecs(child, out)
  return out
}

function fmtMs(ms) {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}ms`
}

function build(report) {
  const specs = (report.suites ?? []).flatMap((s) => collectSpecs(s))
  const tally = { passed: 0, failed: 0, flaky: 0, skipped: 0 }
  for (const s of specs) tally[s.status === 'timedOut' ? 'failed' : s.status]++

  const total = specs.length
  const allGreen = tally.failed === 0
  const totalMs = specs.reduce((sum, s) => sum + s.duration, 0)

  const lines = []
  lines.push(`## ${allGreen ? '✅' : '❌'} Playwright — ${tally.passed}/${total} passed`)
  lines.push('')
  lines.push(
    `**${tally.passed} passed** · **${tally.failed} failed** · ` +
      `**${tally.flaky} flaky** · **${tally.skipped} skipped** — ${fmtMs(totalMs)} cumulative`,
  )
  lines.push('')
  lines.push('| Result | Test case | Duration |')
  lines.push('| :----: | :-------- | -------: |')
  for (const s of specs) {
    lines.push(`| ${ICON[s.status] ?? '❔'} | ${s.title} | ${fmtMs(s.duration)} |`)
  }
  lines.push('')
  return { md: lines.join('\n'), allGreen }
}

const report = loadReport(RESULTS)
// Emit the markdown to every relevant sink: the standalone file (for the PR
// comment), the GitHub step summary (if in Actions), and stdout.
function emit(md) {
  writeFileSync(SUMMARY_FILE, md + '\n')
  if (SUMMARY) {
    appendFileSync(SUMMARY, md + '\n')
    console.log(`ci-summary: wrote summary to ${SUMMARY} and ${SUMMARY_FILE}`)
  } else {
    console.log(md)
  }
}

if (!report) {
  emit(`## ⚠️ Playwright\n\nNo \`${RESULTS}\` found — the test run may not have produced a report.`)
  process.exit(0)
}

emit(build(report).md)
