import { badRequest, created, forbidden, serverError } from '../http/responses.js';
import { uploadStudentCvCommand } from '../commands/students/upload-cv.command.js';

export const uploadCvHandler = async (req, res, body, studentId) => {
  if (!body?.raw || !body?.contentType) {
    badRequest(res, 'Archivo PDF requerido');
    return;
  }
  if (Number(studentId) !== Number(req.user?.ownerId)) {
    forbidden(res, 'Solo puedes subir tu propio CV');
    return;
  }
  try {
    const result = await uploadStudentCvCommand({
      studentId,
      buffer: body.raw,
      contentType: body.contentType,
      actorId: req.user?.sub,
    });
    created(res, { location: result.filePath });
  } catch (error) {
    serverError(res, error.message);
  }
};
