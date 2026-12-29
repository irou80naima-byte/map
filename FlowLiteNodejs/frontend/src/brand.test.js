import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('..', import.meta.url));
const sources = readdirSync(join(root, 'src'), { recursive: true })
  .filter((file) => file.endsWith('.jsx'))
  .map((file) => join('src', file));

test('the page title and icon are MapPlan', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  const icon = html.match(/rel="icon"[^>]*href="\/([^"]+)"/)[1];
  assert.match(html, /<title>MapPlan<\/title>/);
  assert.equal(icon, 'mapplan.svg');
  assert.ok(existsSync(join(root, 'public', icon)));
});

test('no screen shows the old product name', () => {
  // Real folder and package names stay: the docs must match what is on disk.
  const keptNames = /FlowLiteNodejs\/|flowlite@1\.0\.0/g;
  const leftovers = ['index.html', ...sources].filter((file) =>
    /flow[ -]?lite/i.test(readFileSync(join(root, file), 'utf8').replace(keptNames, '')));
  assert.deepEqual(leftovers, []);
});
