import { test, expect } from '@playwright/test';
import process from 'node:process';

test('optional node description is independent, multiline, and persisted', async ({ page }, testInfo) => {
  const production = testInfo.project.name === 'production';
  let saved = {
    id: 'description-test', name: 'Description review', updatedAt: 1, edges: [],
    nodes: [
      { id: 'image', type: 'uploadImage', position: { x: 400, y: 100 }, style: { width: 360, height: 430 },
        data: { label: 'Upload Image', color: 'orange', url: '/fixture-image.svg' } },
      { id: 'shape', type: 'rectangle', position: { x: 950, y: 100 },
        data: { label: 'Second node', color: 'gray', description: 'Existing description' } },
    ],
  };
  await page.route('**/fixture-image.svg', route => route.fulfill({
    contentType: 'image/svg+xml',
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="360" height="430"><rect width="360" height="430" fill="#e5e7eb"/></svg>',
  }));
  if (production) {
    await page.route('**/api/auth/me', route => route.fulfill({ json: { user: { id: 1, name: 'Review user' } } }));
    await page.route('**/api/flows/description-test', async route => {
      if (route.request().method() === 'PUT') saved = { ...saved, ...route.request().postDataJSON() };
      await route.fulfill({ json: saved });
    });
  } else {
    await page.addInitScript(flow => {
      if (!localStorage.getItem('flow_lite_projects')) localStorage.setItem('flow_lite_projects', JSON.stringify([flow]));
    }, saved);
  }
  let opened = false;
  const open = async () => {
    if (opened) await page.reload();
    else await page.goto(production ? '/#/editor/description-test' : '/editor/description-test');
    opened = true;
    await page.locator('.react-flow__node[data-id="image"]').click();
  };
  const readSaved = async () => production ? saved : page.evaluate(() => JSON.parse(localStorage.getItem('flow_lite_projects'))[0]);
  const description = page.getByRole('textbox', { name: 'Description', exact: true });
  await open();
  if (process.env.PROOF_DIR && process.env.PROOF_STAGE === 'before') {
    await page.screenshot({ path: `${process.env.PROOF_DIR}/${testInfo.project.name}-before.png`, clip: { x: 58, y: 68, width: 278, height: 520 } });
  }
  // Legacy nodes without the new property remain editable, with an optional empty field.
  await expect(description).toHaveValue('');
  await expect(description).toHaveAttribute('rows', '3');
  await expect(description).not.toHaveAttribute('required', '');
  const order = await page.locator('textarea').evaluateAll(fields => fields.map(field => field.id));
  expect(order.indexOf('node-description')).toBe(1);
  const value = 'تفاصيل النص\nSecond line <b>plain text</b>';
  await description.fill(value);
  await expect(description).toHaveValue(value);
  await description.press('End');
  await description.pressSequentially('!');
  await expect(description).toHaveValue(`${value}!`);
  await description.press('Backspace');
  await expect(description).toHaveValue(value);
  await expect.poll(async () => (await readSaved()).nodes[0].data.description).toBe(value);
  const data = (await readSaved()).nodes[0].data;
  expect(data).toMatchObject({ label: 'Upload Image', url: '/fixture-image.svg', color: 'orange' });
  if (process.env.PROOF_DIR && process.env.PROOF_STAGE === 'after') {
    await description.blur();
    await page.screenshot({ path: `${process.env.PROOF_DIR}/${testInfo.project.name}-after.png`, clip: { x: 58, y: 68, width: 278, height: 520 } });
  }
  // Selection changes must not leak one node's description into another.
  await page.locator('.react-flow__node[data-id="shape"]').click();
  await expect(description).toHaveValue('Existing description');
  await page.locator('.react-flow__node[data-id="image"]').click();
  await expect(description).toHaveValue(value);
  // Reload through the frontend's actual save/load path.
  await open();
  await expect(description).toHaveValue(value);
  await description.fill('');
  await expect.poll(async () => (await readSaved()).nodes[0].data.description).toBe('');
  await open();
  await expect(description).toHaveValue('');
  expect((await readSaved()).nodes[1].data.description).toBe('Existing description');
});
