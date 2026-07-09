const documentRepository = require('../repositories/document.repository');
const AppError = require('../utils/AppError');
const fs = require('fs');
const path = require('path');
const { Student, Trainer } = require('../models');


class DocumentService {
  // Helpers to resolve user profiles
  _getProfileId(user) {
    if (user.role === 'STUDENT') return user.studentProfileId || user.id;
    if (user.role === 'TRAINER') return user.trainerProfileId || user.id;
    return user.id;
  }

  // Upload new document
  async uploadDocument(file, documentType, user) {
    try {
      if (!file) {
        throw new AppError('File upload failed', 400);
      }

      const profileId = this._getProfileId(user);
      const userType = user.role;

      // Soft delete existing active document of the same type if it exists
      const existingDocs = await documentRepository.findDocuments({
        userId: profileId,
        documentType,
        limit: 1,
      });

      if (existingDocs.documents.length > 0) {
        const oldDoc = existingDocs.documents[0];
        await documentRepository.updateDocument(oldDoc.id, {
          deletedAt: new Date(),
        });
      }

      const fileUrl = `/uploads/documents/${file.filename}`;

      const document = await documentRepository.createDocument({
        userId: profileId,
        userType,
        documentType,
        fileName: file.originalname,
        fileUrl,
        fileSize: file.size,
        mimeType: file.mimetype,
        status: 'PENDING',
      });

      // Create history entry
      await documentRepository.createHistory({
        documentId: document.id,
        action: 'UPLOAD',
        oldStatus: 'PENDING',
        newStatus: 'PENDING',
        remarks: 'Initial document upload',
        performedBy: user.id,
      });

      return {
        success: true,
        data: document,
        message: 'Document uploaded successfully',
      };
    } catch (error) {
      if (file && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path); // delete file on failure
      }
      throw error;
    }
  }

  // Re-upload a rejected document
  async reuploadDocument(documentId, file, user) {
    try {
      if (!file) {
        throw new AppError('File upload failed', 400);
      }

      const document = await documentRepository.findDocumentById(documentId);
      if (!document) {
        throw new AppError('Document not found', 404);
      }

      const profileId = this._getProfileId(user);
      if (document.userId !== profileId) {
        throw new AppError('Unauthorized: You can only re-upload your own documents.', 403);
      }

      const oldStatus = document.status;
      const fileUrl = `/uploads/documents/${file.filename}`;

      // Update document record
      const updatedDoc = await documentRepository.updateDocument(documentId, {
        fileName: file.originalname,
        fileUrl,
        fileSize: file.size,
        mimeType: file.mimetype,
        status: 'RESUBMITTED',
        remarks: null, // Clear rejected remarks
      });

      // Log to history
      await documentRepository.createHistory({
        documentId,
        action: 'REUPLOAD',
        oldStatus,
        newStatus: 'RESUBMITTED',
        remarks: 'Document resubmitted for verification',
        performedBy: user.id,
      });

      return {
        success: true,
        data: updatedDoc,
        message: 'Document resubmitted successfully',
      };
    } catch (error) {
      if (file && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      throw error;
    }
  }

  // Verify Document (Verify)
  async verifyDocument(documentId, remarks = '', user) {
    const document = await documentRepository.findDocumentById(documentId);
    if (!document) {
      throw new AppError('Document not found', 404);
    }

    const oldStatus = document.status;

    const updated = await documentRepository.updateDocument(documentId, {
      status: 'VERIFIED',
      remarks,
      verifiedBy: user.id,
      verifiedAt: new Date(),
    });

    await documentRepository.createHistory({
      documentId,
      action: 'VERIFY',
      oldStatus,
      newStatus: 'VERIFIED',
      remarks: remarks || 'Document verified',
      performedBy: user.id,
    });

    return {
      success: true,
      data: updated,
      message: 'Document verified successfully',
    };
  }

  // Reject Document
  async rejectDocument(documentId, remarks, user) {
    const document = await documentRepository.findDocumentById(documentId);
    if (!document) {
      throw new AppError('Document not found', 404);
    }

    const oldStatus = document.status;

    const updated = await documentRepository.updateDocument(documentId, {
      status: 'REJECTED',
      remarks,
      verifiedBy: user.id,
      verifiedAt: new Date(),
    });

    await documentRepository.createHistory({
      documentId,
      action: 'REJECT',
      oldStatus,
      newStatus: 'REJECTED',
      remarks,
      performedBy: user.id,
    });

    return {
      success: true,
      data: updated,
      message: 'Document rejected successfully',
    };
  }

  // Request Document Re-upload
  async requestReupload(documentId, remarks, user) {
    const document = await documentRepository.findDocumentById(documentId);
    if (!document) {
      throw new AppError('Document not found', 404);
    }

    const oldStatus = document.status;

    const updated = await documentRepository.updateDocument(documentId, {
      status: 'UNDER_REVIEW',
      remarks,
      verifiedBy: user.id,
      verifiedAt: new Date(),
    });

    await documentRepository.createHistory({
      documentId,
      action: 'REQUEST_REUPLOAD',
      oldStatus,
      newStatus: 'UNDER_REVIEW',
      remarks,
      performedBy: user.id,
    });

    return {
      success: true,
      data: updated,
      message: 'Document re-upload requested successfully',
    };
  }

  // Get single document by ID
  async getDocumentById(id, user) {
    const document = await documentRepository.findDocumentById(id);
    if (!document) {
      throw new AppError('Document not found', 404);
    }

    // Role check: Students and Trainers can only view their own documents
    if (user.role === 'STUDENT' || user.role === 'TRAINER') {
      const profileId = this._getProfileId(user);
      if (document.userId !== profileId) {
        throw new AppError('Unauthorized access to document details', 403);
      }
    }

    // Fetch user details
    let userDetails = null;
    if (document.userType === 'STUDENT') {
      const student = await Student.findByPk(document.userId, {
        attributes: ['fullName', 'email', 'studentId'],
      });
      userDetails = student ? student.get({ plain: true }) : null;
    } else if (document.userType === 'TRAINER') {
      const trainer = await Trainer.findByPk(document.userId, {
        attributes: ['fullName', 'email', 'trainerId'],
      });
      userDetails = trainer ? trainer.get({ plain: true }) : null;
    }

    return {
      success: true,
      data: {
        ...document,
        userProfile: userDetails,
      },
    };
  }

  // Get all documents with role-based visibility
  async getAllDocuments(filters, user) {
    const queryFilters = { ...filters };

    // If Student or Trainer, restrict to own profile documents
    if (user.role === 'STUDENT' || user.role === 'TRAINER') {
      queryFilters.userId = this._getProfileId(user);
      queryFilters.userType = user.role;
    }

    const result = await documentRepository.findDocuments(queryFilters);

    // Fetch matching user profiles for each document
    const enrichedDocuments = await Promise.all(
      result.documents.map(async (doc) => {
        let userDetails = null;
        try {
          if (doc.userType === 'STUDENT') {
            const student = await Student.findByPk(doc.userId, {
              attributes: ['fullName', 'email', 'studentId'],
            });
            userDetails = student ? student.get({ plain: true }) : null;
          } else if (doc.userType === 'TRAINER') {
            const trainer = await Trainer.findByPk(doc.userId, {
              attributes: ['fullName', 'email', 'trainerId'],
            });
            userDetails = trainer ? trainer.get({ plain: true }) : null;
          }
        } catch (err) {
          console.error(`Failed to fetch profile for document ${doc.id}:`, err);
        }
        return {
          ...doc,
          userProfile: userDetails,
        };
      })
    );

    return {
      success: true,
      data: enrichedDocuments,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    };
  }

  // Get document history audit logs
  async getDocumentHistory(documentId, user) {
    const document = await documentRepository.findDocumentById(documentId);
    if (!document) {
      throw new AppError('Document not found', 404);
    }

    if (user.role === 'STUDENT' || user.role === 'TRAINER') {
      const profileId = this._getProfileId(user);
      if (document.userId !== profileId) {
        throw new AppError('Unauthorized access to document history', 403);
      }
    }

    const history = await documentRepository.findHistoryByDocumentId(documentId);
    return {
      success: true,
      data: history,
    };
  }

  // Get stats summary
  async getStats(user) {
    let profileId = '';
    if (user.role === 'STUDENT' || user.role === 'TRAINER') {
      profileId = this._getProfileId(user);
    }

    const stats = await documentRepository.getStats(profileId);
    return {
      success: true,
      data: stats,
    };
  }
}

module.exports = new DocumentService();
