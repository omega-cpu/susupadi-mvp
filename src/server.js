import http from 'node:http';
import { createStore } from './store.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 4455; // 0/unset → default (this workspace exports PORT=0)
const store = createStore();
const app = createApp({ store });

const server = http.createServer(app.handler);
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') console.error(`Port ${PORT} is in use — pick another with PORT=xxxx`);
  else console.error(err);
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`SusuPadi (stub) listening on http://localhost:${PORT}`);
  console.log(`Persistent data: ${store.file}`);
});
