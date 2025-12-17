import { loginCommand } from '../auth/login.command.js';
import { registerStudentCommand } from '../commands/students/register.command.js';
import { badRequest, created, ok, serverError } from '../http/responses.js';

export const loginHandler = async (req, res, body) => {
  if (!body?.email || !body?.password) {
    badRequest(res, 'Email y contraseña son requeridos');
    return;
  }
  try {
    const result = await loginCommand({ email: body.email, password: body.password });
    ok(res, result);
  } catch (error) {
    serverError(res, error.message);
  }
};

export const registerStudentHandler = async (req, res, body) => {
  if (!body?.email || !body?.password || !body?.fullName) {
    badRequest(res, 'Datos incompletos');
    return;
  }
  try {
    const result = await registerStudentCommand({
      email: body.email,
      password: body.password,
      fullName: body.fullName,
      phone: body.phone || null,
      portfolioUrl: body.portfolioUrl || null,
    });
    created(res, result);
  } catch (error) {
    serverError(res, error.message);
  }
};
