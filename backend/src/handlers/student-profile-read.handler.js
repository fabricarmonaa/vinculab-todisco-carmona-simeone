import { getStudentProfileQuery } from '../queries/students/get-student-profile.query.js';
import { notFound, ok, serverError } from '../http/responses.js';

export const studentProfileReadHandler = async (req, res, studentId) => {
  try {
    const profile = await getStudentProfileQuery(studentId);
    if (!profile) {
      notFound(res, 'Perfil no encontrado');
      return;
    }
    ok(res, profile);
  } catch (error) {
    serverError(res, error.message);
  }
};
