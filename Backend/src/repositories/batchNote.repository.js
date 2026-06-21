const { getPrisma } = require('../config/db');

const prisma = getPrisma();

class BatchNoteRepository {
  async createNote(batchId, trainerId, noteText) {
    return prisma.batchNote.create({
      data: {
        batchId,
        trainerId,
        note: noteText,
      },
    });
  }

  async getNotesByBatch(batchId) {
    return prisma.batchNote.findMany({
      where: {
        batchId,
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
    return prisma.batchNote.delete({
      where: {
        id: noteId,
      },
    });
  }

  async getNoteById(noteId) {
    return prisma.batchNote.findUnique({
      where: {
        id: noteId,
      },
    });
  }
}

module.exports = new BatchNoteRepository();
