import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import env from '../../config/env.js';
import { getConnection } from '../../config/db.js';
import { setStudentCv } from '../../repositories/write/student.repository.js';
import { triggerStudentCvUploaded } from '../../events/student-cv-uploaded.event.js';

export const uploadStudentCvCommand = async ({ studentId, buffer, contentType, actorId }) => {
  if (!contentType.includes('application/pdf')) {
    throw new Error('Solo se permiten archivos PDF');
  }

  const targetDir = env.uploadsDir;
  mkdirSync(targetDir, { recursive: true });
  const filePath = join(targetDir, `${studentId}.pdf`);
  writeFileSync(filePath, buffer);

  const conn = await getConnection();
  try {
    await conn.beginTransaction();
    await setStudentCv(conn, studentId, filePath);
    await conn.commit();
    await triggerStudentCvUploaded({ studentId, filePath, actorId });
    return { filePath };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};
