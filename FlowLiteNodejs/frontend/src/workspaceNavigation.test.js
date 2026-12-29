import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const roots = [new URL('./', import.meta.url), new URL('../../../src/', import.meta.url)];

for (const root of roots) {
  test(`${root.pathname}: documentation is not a workspace sidebar item`, () => {
    const workspace = readFileSync(new URL('pages/Workspace.jsx', root), 'utf8');
    assert.doesNotMatch(workspace, /<NavLink\b[^>]*\bto\s*=\s*(?:\{[^}]*documentation[^}]*\}|["'][^"']*documentation[^"']*["'])/);
    assert.doesNotMatch(workspace, /\bCgFileDocument\b/);
  });

  test(`${root.pathname}: documentation route and content remain available`, () => {
    const router = readFileSync(new URL('main.jsx', root), 'utf8');
    assert.match(router, /path:\s*["']documentation["']/);
    assert.match(router, /path:\s*["']introduction["']/);
    assert.match(readFileSync(new URL('pages/Documentation/Introduction.jsx', root), 'utf8'), /Introduction/);
  });
}
