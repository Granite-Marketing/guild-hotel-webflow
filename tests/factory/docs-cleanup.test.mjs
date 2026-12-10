// Holds the December 2026 docs clean-up (spec #669) in place: the old lesson, plan and brainstorm
// folders stay gone, notes files stay small, no Markdown link is dead, nothing points at the old
// folders, and the clean-up table stays whole. Every check is a function of a repo root, so each one
// is run on the real repo and on a planted offender in a temporary tree that it must reject.
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const REAL_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const THIS_TEST_PATH = 'tests/factory/docs-cleanup.test.mjs'
const CLEANUP_TABLE_PATH = 'docs/cleanup-2026-12.md'
const OLD_FOLDERS = ['docs/solutions', 'docs/plans', 'docs/brainstorms']
const ROOT_NOTES_LIMIT_BYTES = 8000
const AREA_NOTES_LIMIT_BYTES = 4000
const EXPECTED_TABLE_ROWS = 74
const SKIPPED_DIRECTORIES = new Set(['node_modules', '.git', 'dist'])

/** Repo-relative paths of the files that count: `git ls-files` in a git repo, a filesystem walk otherwise. */
const listFiles = (root) => {
  let relativePaths
  if (existsSync(join(root, '.git'))) {
    relativePaths = execFileSync('git', ['ls-files', '-z'], { cwd: root, maxBuffer: 256 * 1024 * 1024 })
      .toString('utf8')
      .split('\0')
      .filter(Boolean)
  } else {
    relativePaths = []
    const walk = (directory) => {
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        if (SKIPPED_DIRECTORIES.has(entry.name)) continue
        const entryPath = join(directory, entry.name)
        if (entry.isDirectory()) walk(entryPath)
        else relativePaths.push(relative(root, entryPath).split(sep).join('/'))
      }
    }
    walk(root)
  }
  return relativePaths.filter((path) => !path.startsWith('docs/builds/') && existsSync(join(root, path)))
}

const byteSize = (root, path) => statSync(join(root, path)).size

export const checkOldFoldersAbsent = (root) =>
  OLD_FOLDERS.filter((folder) => existsSync(join(root, folder))).map((folder) => `${folder} still exists`)

export const checkRootNotesSize = (root) => {
  const size = byteSize(root, 'CLAUDE.md')
  return size > ROOT_NOTES_LIMIT_BYTES ? [`CLAUDE.md is ${size} bytes, limit ${ROOT_NOTES_LIMIT_BYTES}`] : []
}

export const checkNotesSizes = (root) =>
  listFiles(root)
    .filter(
      (path) =>
        ((path.startsWith('src/') || path.startsWith('scripts/')) && path.endsWith('/CLAUDE.md')) ||
        (path.startsWith('docs/services/') && path.endsWith('.md')),
    )
    .filter((path) => byteSize(root, path) > AREA_NOTES_LIMIT_BYTES)
    .map((path) => `${path} is ${byteSize(root, path)} bytes, limit ${AREA_NOTES_LIMIT_BYTES}`)

const stripCodeFences = (markdown) => markdown.replace(/^(```|~~~)[\s\S]*?^\1/gm, '')

export const checkMarkdownLinks = (root) => {
  const problems = []
  for (const path of listFiles(root).filter((candidate) => candidate.endsWith('.md'))) {
    const text = stripCodeFences(readFileSync(join(root, path), 'utf8'))
    for (const match of text.matchAll(/\[[^\]\n]*\]\(<?([^)\s>]+)>?(?:\s+"[^"]*")?\)/g)) {
      const target = match[1]
      if (/^(https?:|mailto:|tel:|\/|#)/i.test(target)) continue
      const targetPath = decodeURI(target.split('#')[0].split('?')[0])
      if (!targetPath) continue
      if (!existsSync(resolve(root, dirname(path), targetPath))) problems.push(`${path} links to missing ${target}`)
    }
  }
  return problems
}

export const checkOldFolderMentions = (root) => {
  const needles = OLD_FOLDERS.map((folder) => Buffer.from(folder))
  return listFiles(root)
    .filter((path) => path !== CLEANUP_TABLE_PATH && path !== THIS_TEST_PATH)
    .filter((path) => {
      const content = readFileSync(join(root, path))
      return needles.some((needle) => content.includes(needle))
    })
    .map((path) => `${path} mentions an old folder`)
}

export const checkCleanupTable = (root) => {
  const problems = []
  const rows = readFileSync(join(root, CLEANUP_TABLE_PATH), 'utf8')
    .split('\n')
    .map((line) => line.match(/^\| `([^`]+)` \| (.+?) \|/))
    .filter(Boolean)
  if (rows.length !== EXPECTED_TABLE_ROWS) problems.push(`table has ${rows.length} rows, expected ${EXPECTED_TABLE_ROWS}`)
  const seenOldPaths = new Set()
  for (const [, oldPath, destinationCell] of rows) {
    if (seenOldPaths.has(oldPath)) problems.push(`duplicate old path ${oldPath}`)
    seenOldPaths.add(oldPath)
    const destination = destinationCell.replace(/`/g, '').trim()
    if (destination !== 'bin' && destination !== 'outside' && !existsSync(join(root, destination))) {
      problems.push(`${oldPath} points at missing destination ${destination}`)
    }
  }
  return problems
}

/** Writes `files` (repo-relative path to content) into a fresh temporary tree and returns its root. */
const makeTree = (files) => {
  const root = mkdtempSync(join(tmpdir(), 'docs-cleanup-'))
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), content)
  }
  return root
}

const withTree = (files, run) => {
  const root = makeTree(files)
  try {
    return run(root)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

const tableOf = (rowCount, destination = 'bin', duplicateFirst = false) =>
  [
    '| Old path | Destination | Reason |',
    '| --- | --- | --- |',
    ...Array.from({ length: rowCount }, (_, index) => {
      const oldPath = duplicateFirst && index === 1 ? 'docs/solutions/a-0.md' : `docs/solutions/a-${index}.md`
      return `| \`${oldPath}\` | ${destination} | reason |`
    }),
  ].join('\n')

test('the three old folders are gone', () => {
  assert.deepEqual(checkOldFoldersAbsent(REAL_ROOT), [])
})

test('the old-folder check rejects a tree that still has one', () => {
  // MUTATION: restoring docs/plans/ (even with one file) must fail.
  withTree({ 'docs/plans/old-plan.md': 'x' }, (root) => {
    assert.deepEqual(checkOldFoldersAbsent(root), ['docs/plans still exists'])
  })
})

test('the root CLAUDE.md is at most 8,000 bytes', () => {
  assert.deepEqual(checkRootNotesSize(REAL_ROOT), [])
})

test('the root-size check rejects a root CLAUDE.md that grew back', () => {
  // MUTATION: pasting lesson detail back into CLAUDE.md pushes it past 8,000 bytes.
  withTree({ 'CLAUDE.md': 'x'.repeat(ROOT_NOTES_LIMIT_BYTES + 1) }, (root) => {
    assert.equal(checkRootNotesSize(root).length, 1)
  })
  withTree({ 'CLAUDE.md': 'x'.repeat(ROOT_NOTES_LIMIT_BYTES) }, (root) => {
    assert.deepEqual(checkRootNotesSize(root), [])
  })
})

test('area notes and service notes are at most 4,000 bytes', () => {
  assert.deepEqual(checkNotesSizes(REAL_ROOT), [])
})

test('the notes-size check rejects an oversized area or service notes file', () => {
  // MUTATION: an area notes file or a service notes file over 4,000 bytes must fail; an unrelated big doc must not.
  const oversized = 'x'.repeat(AREA_NOTES_LIMIT_BYTES + 1)
  withTree(
    { 'src/utils/CLAUDE.md': oversized, 'docs/services/webflow.md': oversized, 'docs/reference/big.md': oversized },
    (root) => {
      assert.deepEqual(checkNotesSizes(root).map((problem) => problem.split(' ')[0]).sort(), [
        'docs/services/webflow.md',
        'src/utils/CLAUDE.md',
      ])
    },
  )
})

test('no tracked Markdown file has a relative link to a missing path', () => {
  assert.deepEqual(checkMarkdownLinks(REAL_ROOT), [])
})

test('the link check rejects a dead relative link and accepts live, external and anchor links', () => {
  // MUTATION: a link to a file that does not exist (here 2026-10-21.md) must fail.
  withTree(
    {
      'docs/a.md': [
        '[dead](missing.md)',
        '[dead with anchor](missing.md#top)',
        '[live](b.md#section)',
        '[web](https://example.com/x.md)',
        '[mail](mailto:a@b.co)',
        '[anchor](#here)',
        '```',
        '[in a fence](nowhere.md)',
        '```',
      ].join('\n'),
      'docs/b.md': 'b',
    },
    (root) => {
      assert.deepEqual(checkMarkdownLinks(root), [
        'docs/a.md links to missing missing.md',
        'docs/a.md links to missing missing.md#top',
      ])
    },
  )
})

test('no tracked file outside the record mentions an old folder', () => {
  assert.deepEqual(checkOldFolderMentions(REAL_ROOT), [])
})

test('the mention check rejects each old folder name and skips the allowed files', () => {
  // MUTATION: a comment or link naming docs/solutions, docs/plans or docs/brainstorms must fail.
  withTree(
    {
      'src/a.ts': '// see docs/solutions/x.md',
      'docs/b.md': 'see docs/plans/y.md',
      'scripts/c.mjs': '// docs/brainstorms/z.md',
      'docs/clean.md': 'nothing here',
      [CLEANUP_TABLE_PATH]: 'docs/solutions/allowed.md',
      'docs/builds/1/issue.md': 'docs/solutions/allowed.md',
    },
    (root) => {
      assert.deepEqual(checkOldFolderMentions(root).sort(), [
        'docs/b.md mentions an old folder',
        'scripts/c.mjs mentions an old folder',
        'src/a.ts mentions an old folder',
      ])
    },
  )
})

test('the clean-up table has 74 rows, unique old paths and real destinations', () => {
  assert.deepEqual(checkCleanupTable(REAL_ROOT), [])
})

test('the table check rejects a wrong row count, a duplicate old path and a missing destination', () => {
  // MUTATION: dropping a row, repeating an old path, or naming a destination that does not exist must fail.
  withTree({ [CLEANUP_TABLE_PATH]: tableOf(EXPECTED_TABLE_ROWS - 1) }, (root) => {
    assert.deepEqual(checkCleanupTable(root), [`table has ${EXPECTED_TABLE_ROWS - 1} rows, expected ${EXPECTED_TABLE_ROWS}`])
  })
  withTree({ [CLEANUP_TABLE_PATH]: tableOf(EXPECTED_TABLE_ROWS, 'bin', true) }, (root) => {
    assert.deepEqual(checkCleanupTable(root), ['duplicate old path docs/solutions/a-0.md'])
  })
  withTree({ [CLEANUP_TABLE_PATH]: tableOf(EXPECTED_TABLE_ROWS, '`docs/reference/nope.md`') }, (root) => {
    assert.equal(checkCleanupTable(root).length, EXPECTED_TABLE_ROWS)
  })
  withTree({ [CLEANUP_TABLE_PATH]: tableOf(EXPECTED_TABLE_ROWS, 'outside') }, (root) => {
    assert.deepEqual(checkCleanupTable(root), [])
  })
})
