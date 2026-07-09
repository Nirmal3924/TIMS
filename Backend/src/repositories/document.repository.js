const { Op } = require('sequelize');
const { Document, VerificationHistory } = require('../models');

class DocumentRepository {
  // Create a new document entry
  async createDocument(data) {
    const doc = await Document.create(data);
    return doc.get({ plain: true });
  }

  // Get a single document by ID with history
  async findDocumentById(id) {
    const doc = await Document.findByPk(id, {
      include: [
        {
          model: VerificationHistory,
          as: 'history',
        }
      ],
      order: [[{ model: VerificationHistory, as: 'history' }, 'performedAt', 'DESC']]
    });
    return doc ? doc.get({ plain: true }) : null;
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
    const offset = (page - 1) * limit;
    const where = {}; // Paranoid is true by default, so deletedAt is handled automatically.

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
      where.fileName = { [Op.iLike]: `%${search}%` };
    }

    const { rows: documents, count: total } = await Document.findAndCountAll({
      where,
      limit,
      offset,
      order: [['uploadedAt', 'DESC']],
    });

    return {
      documents: documents.map(d => d.get({ plain: true })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  // Update a document (e.g. verify, reject, request reupload)
  async updateDocument(id, data) {
    const doc = await Document.findByPk(id);
    if (!doc) return null;
    const updated = await doc.update(data);
    return updated.get({ plain: true });
  }

  // Create verification history log
  async createHistory(data) {
    const history = await VerificationHistory.create(data);
    return history.get({ plain: true });
  }

  // Find verification history for a specific document
  async findHistoryByDocumentId(documentId) {
    const histories = await VerificationHistory.findAll({
      where: { documentId },
      order: [['performedAt', 'DESC']],
    });
    return histories.map(h => h.get({ plain: true }));
  }

  // Get document stats summary
  async getStats(userId = '') {
    const where = {};
    if (userId) {
      where.userId = userId;
    }

    const [total, pending, underReview, verified, rejected, resubmitted] = await Promise.all([
      Document.count({ where }),
      Document.count({ where: { ...where, status: 'PENDING' } }),
      Document.count({ where: { ...where, status: 'UNDER_REVIEW' } }),
      Document.count({ where: { ...where, status: 'VERIFIED' } }),
      Document.count({ where: { ...where, status: 'REJECTED' } }),
      Document.count({ where: { ...where, status: 'RESUBMITTED' } }),
    ]);

    return {
      total,
      pending: pending + underReview,
      verified,
      rejected,
      resubmitted,
    };
  }
}

module.exports = new DocumentRepository();
