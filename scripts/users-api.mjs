// Dev-only API for user changes and card deletion in src/assets/data.
// Run alongside `npm start`; the Angular dev server proxies /api to this process.
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
 
const usersFile = fileURLToPath(new URL('../src/assets/data/users.json', import.meta.url));
const cardsFile = fileURLToPath(new URL('../src/assets/data/cards.json', import.meta.url));
const port = Number(process.env.USERS_API_PORT ?? 3001);
const maxBodyBytes = 1024 * 1024;
let cardWriteQueue = Promise.resolve();
 
const send = (res, status, body) => {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
};
 
const readBody = (req) =>
  new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBodyBytes) {
        reject(new Error('Request body too large.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
 
const isUsersConfig = (value) =>
  value !== null &&
  typeof value === 'object' &&
  Array.isArray(value.roles) &&
  Array.isArray(value.statuses) &&
  Array.isArray(value.users);
 
createServer(async (req, res) => {
  const cardMatch = /^\/api\/cards\/([^/]+)$/.exec(req.url ?? '');
  if (cardMatch) {
    if (req.method !== 'DELETE') {
      res.setHeader('Allow', 'DELETE');
      return send(res, 405, { message: 'Method not allowed.' });
    }
 
    let id;
    try {
      id = decodeURIComponent(cardMatch[1]);
    } catch {
      return send(res, 400, { message: 'Invalid card ID.' });
    }
 
    cardWriteQueue = cardWriteQueue.then(async () => {
      let tempFile;
      try {
        const cards = JSON.parse(await readFile(cardsFile, 'utf8'));
        if (!Array.isArray(cards)) {
          throw new Error('Expected cards.json to contain an array.');
        }
        const remaining = cards.filter(card => card.id !== id);
        if (remaining.length === cards.length) {
          return send(res, 404, { message: 'Card not found.' });
        }
        tempFile = `${cardsFile}.${randomUUID()}.tmp`;
        await writeFile(tempFile, `${JSON.stringify(remaining, null, 2)}\n`, { flag: 'wx' });
        await rename(tempFile, cardsFile);
        tempFile = undefined;
        res.writeHead(204);
        return res.end();
      } catch (error) {
        console.error('Unable to delete card:', error);
        return send(res, 500, { message: 'Unable to delete card.' });
      } finally {
        if (tempFile) {
          await unlink(tempFile).catch(error => {
            if (error.code !== 'ENOENT') {
              console.error('Unable to clean up temporary cards file:', error);
            }
          });
        }
      }
    });
    await cardWriteQueue;
    return;
  }
 
  if (req.url !== '/api/users') {
    return send(res, 404, { message: 'Not found.' });
  }
 
  if (req.method === 'GET') {
    try {
      const content = await readFile(usersFile, 'utf8');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(content);
    } catch {
      return send(res, 500, { message: 'Unable to read users.json.' });
    }
  }
 
  if (req.method === 'PUT') {
    try {
      const config = JSON.parse(await readBody(req));
      if (!isUsersConfig(config)) {
        return send(res, 400, { message: 'Expected roles, statuses and users arrays.' });
      }
      await writeFile(usersFile, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
      return send(res, 200, { message: 'Saved.' });
    } catch (error) {
      const message = error instanceof SyntaxError ? 'Invalid JSON.' : 'Unable to save users.json.';
      return send(res, 400, { message });
    }
  }
 
  res.setHeader('Allow', 'GET, PUT');
  return send(res, 405, { message: 'Method not allowed.' });
}).listen(port, () => {
  console.log(`Development data API listening on http://localhost:${port}/api`);
});
 
 