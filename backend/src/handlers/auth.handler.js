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
  if (!body?.email || !body?.password || !body?.studentName || !body?.dni || !body?.schoolId) {
    badRequest(res, 'Datos incompletos');
    return;
  }
  try {
    const result = await registerStudentCommand({
      email: body.email,
      password: body.password,
      studentName: body.studentName,
      dni: body.dni,
      schoolId: body.schoolId,
      phone: body.phone || null,
    });
    created(res, result);
  } catch (error) {
    serverError(res, error.message);
  }
};
