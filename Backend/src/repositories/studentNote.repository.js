const { getPrisma } = require('../config/db');

const prisma = getPrisma();

class StudentNoteRepository {
  async createNote(studentId, trainerId, noteText) {
    return prisma.studentNote.create({
      data: {
        studentId,
        trainerId,
        note: noteText,
      },
    });
  }

  async getNotesByStudent(studentId) {
    return prisma.studentNote.findMany({
      where: {
        studentId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        trainer: {
          select: {
            fullName: true,
          },
        },
      },
    });
  }

  async deleteNote(noteId) {
    return prisma.studentNote.delete({
      where: {
        id: noteId,
      },
    });
  }

  async getNoteById(noteId) {
    return prisma.studentNote.findUnique({
      where: {
        id: noteId,
      },
    });
  }
}

module.exports = new StudentNoteRepository();
