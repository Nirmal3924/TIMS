const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');

// In memory fallback or require controllers/services
// For quick, solid implementation let's build controller inline or delegate to db
const { Assignment, Submission, Batch, Student, Trainer } = require('../models');
const AppError = require('../utils/AppError');

// Authenticated gateway
router.use(authenticate);

// ============================================
// READ OPERATIONS
// ============================================

// GET /api/v1/assignments - Fetch all assignments
router.get('/', async (req, res, next) => {
  try {
    const where = {};
    if (req.user.role === 'TRAINER') {
      const trainer = await Trainer.findOne({ where: { userId: req.user.id } });
      if (trainer) {
        where.trainerId = trainer.id;
      }
    }

    const assignments = await Assignment.findAll({
      where,
      include: [
        { model: Batch, as: 'batch', attributes: ['batchCode', 'timing'] },
        { model: Trainer, as: 'trainer', attributes: ['fullName', 'specialization'] },
        { model: Submission, as: 'submissions', attributes: ['id'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      data: assignments
    });
  } catch (error) {
    next(new AppError('Failed to fetch assignments', 500));
  }
});

// GET /api/v1/assignments/:id/submissions - Fetch submissions for an assignment
router.get('/:id/submissions', async (req, res, next) => {
  try {
    const submissions = await Submission.findAll({
      where: { assignmentId: req.params.id },
      include: [
        { model: Student, as: 'student', attributes: ['fullName', 'email'] }
      ],
      order: [['submittedAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      data: submissions
    });
  } catch (error) {
    next(new AppError('Failed to fetch submissions', 500));
  }
});

// ============================================
// WRITE & UPDATE OPERATIONS
// ============================================

// POST /api/v1/assignments - Create new assignment
router.post('/', authorize('ADMIN', 'TRAINER', 'HR'), async (req, res, next) => {
  try {
    const { batchId, title, description, instructions, maxMarks, dueDate } = req.body;

    if (!batchId || !title || !dueDate) {
      return next(new AppError('Batch ID, title, and due date are required', 400));
    }

    // Resolve trainer id from request user
    let trainerId = null;
    if (req.user.role === 'TRAINER') {
      const trainer = await Trainer.findOne({ where: { userId: req.user.id } });
      if (!trainer) {
        return next(new AppError('Trainer profile not found', 404));
      }
      trainerId = trainer.id;
    } else {
      // Admin/HR: assign to a default trainer or the first one in batch
      const batch = await Batch.findByPk(batchId);
      trainerId = batch?.trainerId;
      if (!trainerId) {
        // Fallback trainer
        const fallback = await Trainer.findOne();
        trainerId = fallback?.id;
      }
    }

    if (!trainerId) {
      return next(new AppError('A valid trainer must be assigned to this batch first', 400));
    }

    const assignment = await Assignment.create({
      batchId,
      trainerId,
      title,
      description,
      instructions,
      maxMarks: Number(maxMarks) || 100,
      dueDate: new Date(dueDate),
      status: 'Active'
    });

    res.status(201).json({
      success: true,
      message: 'Assignment created successfully',
      data: assignment
    });
  } catch (error) {
    next(new AppError(error.message || 'Failed to create assignment', 500));
  }
});

// PATCH /api/v1/submissions/:id/grade - Grade a submission
router.patch('/submissions/:id/grade', authorize('ADMIN', 'TRAINER', 'HR'), async (req, res, next) => {
  try {
    const { marks, feedback } = req.body;
    const submission = await Submission.findByPk(req.params.id);

    if (!submission) {
      return next(new AppError('Submission not found', 404));
    }

    submission.marks = Number(marks);
    submission.feedback = feedback;
    submission.status = 'Graded';
    submission.gradedBy = req.user.name || req.user.email;
    submission.gradedAt = new Date();

    await submission.save();

    res.status(200).json({
      success: true,
      message: 'Submission graded successfully',
      data: submission
    });
  } catch (error) {
    next(new AppError('Failed to evaluate submission', 500));
  }
});

// DELETE /api/v1/assignments/:id - Delete assignment
router.delete('/:id', authorize('ADMIN', 'TRAINER', 'HR'), async (req, res, next) => {
  try {
    const assignment = await Assignment.findByPk(req.params.id);

    if (!assignment) {
      return next(new AppError('Assignment not found', 404));
    }

    await assignment.destroy();

    res.status(200).json({
      success: true,
      message: 'Assignment deleted successfully'
    });
  } catch (error) {
    next(new AppError('Failed to delete assignment', 500));
  }
});

// POST /api/v1/assignments/:id/submit - Submit work/MCQ for a classroom project (STUDENT only)
router.post('/:id/submit', authorize('STUDENT'), async (req, res, next) => {
  try {
    const { submissionUrl, attachmentUrl, marks, feedback, status } = req.body;
    const assignmentId = req.params.id;

    // Resolve studentId from the authenticated user
    const student = await Student.findOne({ where: { userId: req.user.id } });
    if (!student) {
      return next(new AppError('Student profile not found', 404));
    }

    const assignment = await Assignment.findByPk(assignmentId);
    if (!assignment) {
      return next(new AppError('Assignment not found', 404));
    }

    // Upsert or create submission
    let submission = await Submission.findOne({
      where: { assignmentId, studentId: student.id }
    });

    if (submission) {
      submission.submissionUrl = submissionUrl || submission.submissionUrl;
      submission.attachmentUrl = attachmentUrl || submission.attachmentUrl;
      submission.submittedAt = new Date();
      submission.status = status || 'Submitted';
      if (marks !== undefined) {
        submission.marks = Number(marks);
        submission.gradedBy = 'AutoGrader';
        submission.gradedAt = new Date();
      }
      if (feedback) {
        submission.feedback = feedback;
      }
      await submission.save();
    } else {
      submission = await Submission.create({
        assignmentId,
        studentId: student.id,
        submissionUrl,
        attachmentUrl,
        status: status || 'Submitted',
        marks: marks !== undefined ? Number(marks) : null,
        feedback: feedback || null,
        gradedBy: marks !== undefined ? 'AutoGrader' : null,
        gradedAt: marks !== undefined ? new Date() : null
      });
    }

    res.status(200).json({
      success: true,
      message: 'Classroom work submitted successfully',
      data: submission
    });
  } catch (error) {
    next(new AppError(error.message || 'Failed to submit classroom project work', 500));
  }
});

module.exports = router;
