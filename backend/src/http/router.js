import { parse } from 'node:url';
import { bodyParser } from './middlewares/bodyParser.js';
import { requireAuth } from './middlewares/auth.js';
import { notFound } from './responses.js';
import { loginHandler, registerStudentHandler } from '../handlers/auth.handler.js';
import { offersReadHandler } from '../handlers/offers-read.handler.js';
import { createOfferHandler } from '../handlers/offers-write.handler.js';
import { createApplicationHandler } from '../handlers/applications-write.handler.js';
import { studentProfileReadHandler } from '../handlers/student-profile-read.handler.js';
import { uploadCvHandler } from '../handlers/student-cv.handler.js';
import { downloadCvHandler } from '../handlers/student-cv-read.handler.js';

const routes = [
  { method: 'POST', pattern: /^\/auth\/login$/, handler: loginHandler, parseBody: true },
  { method: 'POST', pattern: /^\/auth\/register$/, handler: registerStudentHandler, parseBody: true },
  { method: 'GET', pattern: /^\/offers$/, handler: offersReadHandler },
  { method: 'POST', pattern: /^\/offers$/, handler: createOfferHandler, parseBody: true, roles: ['COMPANY'] },
  { method: 'POST', pattern: /^\/offers\/(?<offerId>\d+)\/applications$/, handler: createApplicationHandler, parseBody: true, roles: ['STUDENT'] },
  { method: 'GET', pattern: /^\/students\/(?<studentId>\d+)\/profile$/, handler: studentProfileReadHandler, roles: ['STUDENT', 'COMPANY', 'SCHOOL'] },
  { method: 'GET', pattern: /^\/students\/(?<studentId>\d+)\/cv$/, handler: downloadCvHandler, roles: ['STUDENT', 'COMPANY', 'SCHOOL'] },
  { method: 'POST', pattern: /^\/students\/(?<studentId>\d+)\/cv$/, handler: uploadCvHandler, parseBody: true, roles: ['STUDENT'] },
];

export const router = async (req, res) => {
  const { pathname } = parse(req.url, true);
  const route = routes.find((item) => item.method === req.method && item.pattern.test(pathname));
  if (!route) {
    notFound(res);
    return;
  }

  const match = pathname.match(route.pattern);
  const params = match?.groups || {};

  if (route.roles) {
    const authResult = await requireAuth(route.roles)(req, res);
    if (!authResult) {
      return;
    }
  }

  let body = {};
  if (route.parseBody) {
    body = await bodyParser(req, res);
    if (body === null) {
      return;
    }
  }

  if (route.handler.length === 4) {
    const [paramKey] = Object.keys(params);
    await route.handler(req, res, body, params[paramKey]);
    return;
  }
  if (route.handler.length === 3) {
    const [paramKey] = Object.keys(params);
    await route.handler(req, res, params[paramKey]);
    return;
  }
  await route.handler(req, res, body);
};
