import { badRequest } from '../responses.js';

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export const bodyParser = async (req, res) => new Promise((resolve) => {
  const chunks = [];
  let size = 0;

  req.on('data', (chunk) => {
    size += chunk.length;
    if (size > MAX_SIZE) {
      badRequest(res, 'Payload too large');
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });

  req.on('end', () => {
    if (!chunks.length) {
      resolve({});
      return;
    }
    const raw = Buffer.concat(chunks);
    const contentType = req.headers['content-type'] || '';
    if (contentType.includes('application/json')) {
      try {
        const parsed = JSON.parse(raw.toString('utf-8'));
        resolve(parsed);
      } catch (error) {
        badRequest(res, 'Invalid JSON body');
        resolve(null);
      }
      return;
    }

    resolve({ raw, contentType });
  });
});
