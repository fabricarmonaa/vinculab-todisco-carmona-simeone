const json = (res, status, payload) => {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
};

export const ok = (res, data) => json(res, 200, { data });
export const created = (res, data) => json(res, 201, { data });
export const noContent = (res) => {
  res.writeHead(204);
  res.end();
};
export const badRequest = (res, message) => json(res, 400, { error: message });
export const unauthorized = (res, message = 'Unauthorized') => json(res, 401, { error: message });
export const forbidden = (res, message = 'Forbidden') => json(res, 403, { error: message });
export const notFound = (res, message = 'Not found') => json(res, 404, { error: message });
export const serverError = (res, message = 'Unexpected error') => json(res, 500, { error: message });
