import http from 'node:http';
import env from './config/env.js';
import { router } from './http/router.js';

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }
  await router(req, res);
});

server.listen(env.port, () => {
  // eslint-disable-next-line no-console
  console.log(`HTTP server listening on ${env.port}`);
});
