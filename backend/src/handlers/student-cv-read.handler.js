import { createReadStream, existsSync } from 'node:fs';
import { getStudentProfileQuery } from '../queries/students/get-student-profile.query.js';
import { notFound, serverError } from '../http/responses.js';

export const downloadCvHandler = async (req, res, studentId) => {
  try {
    const profile = await getStudentProfileQuery(studentId);
    if (!profile || !profile.cv_path) {
      notFound(res, 'CV no encontrado');
      return;
    }
    if (!existsSync(profile.cv_path)) {
      notFound(res, 'Archivo no disponible');
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/pdf' });
    createReadStream(profile.cv_path).pipe(res);
  } catch (error) {
    serverError(res, error.message);
  }
};
