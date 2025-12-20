import { getStudentProfileRead } from '../../repositories/read/student.read.repository.js';

export const getStudentProfileQuery = async (studentId) => getStudentProfileRead(studentId);
