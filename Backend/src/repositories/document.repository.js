const { getPrisma } = require('../config/db');

const prisma = getPrisma();

class DocumentRepository {
  // Create a new document entry
  async createDocument(data) {
    return prisma.document.create({
      data,
    });
  }

  // Get a single document by ID with history
  async findDocumentById(id) {
    return prisma.document.findUnique({
      where: { id },
      include: {
        history: {
          orderBy: { performedAt: 'desc' },
        },
      },
    });
  }

  // Find documents with filters, pagination, and sorting
  async findDocuments({
    page = 1,
    limit = 10,
    search = '',
    status = '',
    documentType = '',
    userType = '',
    userId = '',
  }) {
    const skip = (page - 1) * limit;
    const where = {
      deletedAt: null,
    };

    if (status && status !== 'All') {
      where.status = status;
    }
    if (documentType) {
      where.documentType = documentType;
    }
    if (userType) {
      where.userType = userType;
    }
    if (userId) {
      where.userId = userId;
    }

    if (search) {
      where.fileName = { contains: search, mode: 'insensitive' };
    }

    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where,
        skip,
        take: limit,
        orderBy: { uploadedAt: 'desc' },
      }),
      prisma.document.count({ where }),
    ]);

    return {
      documents,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Update a document (e.g. verify, reject, request reupload)
  async updateDocument(id, data) {
    return prisma.document.update({
      where: { id },
      data,
    });
  }

  // Create verification history log
  async createHistory(data) {
    return prisma.verificationHistory.create({
      data,
    });
  }

  // Find verification history for a specific document
  async findHistoryByDocumentId(documentId) {
    return prisma.verificationHistory.findMany({
      where: { documentId },
      orderBy: { performedAt: 'desc' },
    });
  }

  // Get document stats summary
  async getStats(userId = '') {
    const where = { deletedAt: null };
    if (userId) {
      where.userId = userId;
    }

    const [total, pending, underReview, verified, rejected, resubmitted] = await Promise.all([
      prisma.document.count({ where }),
      prisma.document.count({ where: { ...where, status: 'PENDING' } }),
      prisma.document.count({ where: { ...where, status: 'UNDER_REVIEW' } }),
      prisma.document.count({ where: { ...where, status: 'VERIFIED' } }),
      prisma.document.count({ where: { ...where, status: 'REJECTED' } }),
      prisma.document.count({ where: { ...where, status: 'RESUBMITTED' } }),
    ]);

    return {
      total,
      pending: pending + underReview, // Treat Under Review as Pending verification count
      verified,
      rejected,
      resubmitted,
    };
  }
}

module.exports = new DocumentRepository();
