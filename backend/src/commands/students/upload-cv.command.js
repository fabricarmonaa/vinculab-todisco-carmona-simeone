import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import env from '../../config/env.js';
import { getConnection } from '../../config/db.js';
import { upsertCurriculum } from '../../repositories/write/student.repository.js';
import { triggerStudentCvUploaded } from '../../events/student-cv-uploaded.event.js';

// Saves a PDF CV on disk and keeps curriculum/read models synchronized
export const uploadStudentCvCommand = async ({ studentId, buffer, contentType }) => {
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
    await upsertCurriculum(conn, studentId, filePath);
    await conn.commit();
    await triggerStudentCvUploaded({ studentId, filePath });
    return { filePath };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};
