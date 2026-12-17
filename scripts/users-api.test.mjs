import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { copyFile, mkdir, mkdtemp, readFile, rmdir, unlink, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
 
let root;
let child;
let baseUrl;
 
before(async () => {
  root = await mkdtemp(join(tmpdir(), 'carddemo-api-test-'));
  await mkdir(join(root, 'scripts'));
  await mkdir(join(root, 'src', 'assets', 'data'), { recursive: true });
  await copyFile(fileURLToPath(new URL('./users-api.mjs', import.meta.url)), join(root, 'scripts', 'users-api.mjs'));
  await writeFile(join(root, 'src', 'assets', 'data', 'cards.json'), JSON.stringify([
    { id: 'expired', expiresOn: '01/20' },
    { id: 'current', expiresOn: '12/99' },
    { id: 'other', expiresOn: '12/99' },
  ]));
  await writeFile(join(root, 'src', 'assets', 'data', 'users.json'), '{"roles":[],"statuses":[],"users":[]}');
 
  const socket = createServer();
  socket.listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const port = socket.address().port;
  await new Promise((resolve, reject) => socket.close(error => error ? reject(error) : resolve()));
 
  child = spawn(process.execPath, [join(root, 'scripts', 'users-api.mjs')], {
    env: { ...process.env, USERS_API_PORT: String(port) }, stdio: ['ignore', 'pipe', 'pipe'],
  });
  await Promise.race([
    once(child.stdout, 'data'),
    once(child, 'exit').then(([code]) => { throw new Error(`API exited before startup: ${code}`); }),
  ]);
  baseUrl = `http://127.0.0.1:${port}`;
});
 
after(async () => {
  if (child && child.exitCode === null) {
    child.kill();
    await once(child, 'exit');
  }
  if (root) {
    await unlink(join(root, 'scripts', 'users-api.mjs'));
    await unlink(join(root, 'src', 'assets', 'data', 'cards.json'));
    await unlink(join(root, 'src', 'assets', 'data', 'users.json'));
    await rmdir(join(root, 'scripts'));
    await rmdir(join(root, 'src', 'assets', 'data'));
    await rmdir(join(root, 'src', 'assets'));
    await rmdir(join(root, 'src'));
    await rmdir(root);
  }
});
 
test('deletes expired and current cards persistently and preserves other API behavior', async () => {
  const responses = await Promise.all(['expired', 'current'].map(id =>
    fetch(`${baseUrl}/api/cards/${id}`, { method: 'DELETE' })
  ));
  assert.deepEqual(responses.map(response => response.status), [204, 204]);
  const cards = JSON.parse(await readFile(join(root, 'src', 'assets', 'data', 'cards.json'), 'utf8'));
  assert.deepEqual(cards.map(card => card.id), ['other']);
  assert.equal((await fetch(`${baseUrl}/api/cards/expired`, { method: 'DELETE' })).status, 404);
  assert.equal((await fetch(`${baseUrl}/api/cards/other`)).status, 405);
  assert.equal((await fetch(`${baseUrl}/api/users`)).status, 200);
});
 
test('reports invalid card data without deleting and accepts a later retry', async () => {
  const cardsPath = join(root, 'src', 'assets', 'data', 'cards.json');
  await writeFile(cardsPath, 'invalid JSON');
  assert.equal((await fetch(`${baseUrl}/api/cards/other`, { method: 'DELETE' })).status, 500);
  assert.equal(await readFile(cardsPath, 'utf8'), 'invalid JSON');
  await writeFile(cardsPath, JSON.stringify([{ id: 'other' }]));
  assert.equal((await fetch(`${baseUrl}/api/cards/other`, { method: 'DELETE' })).status, 204);
  assert.deepEqual(JSON.parse(await readFile(cardsPath, 'utf8')), []);
});
 
 