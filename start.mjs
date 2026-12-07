import {createServer} from 'node:http';
import {mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import worker from './server/worker.mjs';
import {discovery, migrateDiscovery} from './server/discovery.mjs';
import {demoId, demoEmail, environment, openDatabase, initialize} from './server/local-db.mjs';

const practice = process.argv.includes('--practice');
const portOption = process.argv.slice(2).find(arg => arg.startsWith('--port='));
const port = Number(portOption?.slice(7) ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Choose a port between 1 and 65535.');
const folder = new URL('./local-data/', import.meta.url);
if (!practice) mkdirSync(folder, {recursive: true});
const db = openDatabase(practice ? ':memory:' : fileURLToPath(new URL('field-desk.sqlite', folder)));
const env = environment(db);
await initialize(db, env);
migrateDiscovery(db);
const server = createServer(async (incoming, outgoing) => {
  try {
    const host = incoming.headers.host;
    if (!['localhost:' + port, '127.0.0.1:' + port].includes(host)) {
      outgoing.writeHead(403).end('Use the localhost address printed in the terminal.'); return;
    }
    if (!['GET','POST','HEAD'].includes(incoming.method)) {
      outgoing.writeHead(405, {allow:'GET, HEAD, POST'}).end(); return;
    }
    const chunks = [];
    let size = 0;
    for await (const chunk of incoming) {
      size += chunk.length;
      const limit = incoming.url.startsWith('/api/atlas/') ? 1850000 : 64000;
      if (size > limit) { outgoing.writeHead(413).end('Request too large'); return; }
      chunks.push(chunk);
    }
    const headers = new Headers({'oai-authenticated-user-id':demoId, 'oai-authenticated-user-email':demoEmail});
    for (const key of ['content-type','origin']) {
      if (incoming.headers[key]) headers.set(key, incoming.headers[key]);
    }
    const request = new Request('http://' + host + incoming.url, {
      method: incoming.method, headers, body: chunks.length ? Buffer.concat(chunks) : undefined
    });
    const response = await discovery(request, db) ?? await worker.fetch(request, env);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error('Request failed:', error.message);
    if (!outgoing.headersSent) outgoing.writeHead(500);
    outgoing.end('Local server could not complete this request.');
  }
});
server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? 'Port in use. Try node start.mjs --port=' + (port === 65535 ? 3000 : port + 1) : error.message);
  db.close(); process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  console.log('C2C Field Desk   http://localhost:' + port);
  console.log(practice ? 'Practice board. Restart to restore the three fictional requests.' : 'Request board saved to local-data/field-desk.sqlite.');
  console.log('Press Ctrl+C to stop.');
});
function stop() { server.close(() => db.close()); }
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
