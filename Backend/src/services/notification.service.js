const { Notification, Student, Enrollment, Assignment, Submission, AssignmentEvaluation, User, Trainer, Batch } = require('../models');

class NotificationService {
  async createNotification(userId, title, message, type, link = '', metadata = null) {
    try {
      return await Notification.create({
        userId,
        title,
        message,
        type,
        isRead: false,
        link,
        metadata: metadata ? JSON.stringify(metadata) : null
      });
    } catch (error) {
      console.error('Failed to create notification record:', error.message);
    }
  }

  async notifyAssignmentPublished(assignmentId) {
    try {
      const assignment = await Assignment.findByPk(assignmentId);
      if (!assignment) return;

      // Find all active students in the batch
      const enrollments = await Enrollment.findAll({
        where: { batchId: assignment.batchId, status: 'Active' },
        include: [{ model: Student, as: 'student', attributes: ['userId'] }]
      });

      const title = 'New Assignment Published';
      const message = `A new assignment "${assignment.title}" has been published. Due date: ${new Date(assignment.dueDate).toLocaleDateString()}.`;
      const type = 'ASSIGNMENT_PUBLISHED';
      const link = `/assignments/student/${assignment.id}`;

      for (const e of enrollments) {
        if (e.student && e.student.userId) {
          await this.createNotification(e.student.userId, title, message, type, link, { assignmentId });
        }
      }
    } catch (error) {
      console.error('Error in notifyAssignmentPublished:', error.message);
    }
  }

  async notifySubmissionReceived(submissionId) {
    try {
      const submission = await Submission.findByPk(submissionId, {
        include: [
          { model: Assignment, as: 'assignment' },
          { model: Student, as: 'student' }
        ]
      });
      if (!submission || !submission.assignment) return;

      // Find trainer user account ID
      const trainer = await Trainer.findByPk(submission.assignment.trainerId);
      if (!trainer || !trainer.userId) return;

      const title = 'New Assignment Submission';
      const message = `Student ${submission.student.fullName} has submitted the assignment "${submission.assignment.title}".`;
      const type = 'SUBMISSION_RECEIVED';
      const link = `/assignments/submissions/${submission.id}`;

      await this.createNotification(trainer.userId, title, message, type, link, { submissionId });
    } catch (error) {
      console.error('Error in notifySubmissionReceived:', error.message);
    }
  }

  async notifyEvaluationCompleted(evaluationId) {
    try {
      const evaluation = await AssignmentEvaluation.findByPk(evaluationId, {
        include: [{ 
          model: Submission, 
          as: 'submission', 
          include: [
            { model: Assignment, as: 'assignment' },
            { model: Student, as: 'student' }
          ]
        }]
      });
      if (!evaluation || !evaluation.submission) return;

      const studentUserId = evaluation.submission.student.userId;
      if (!studentUserId) return;

      const title = 'Assignment Evaluated';
      const message = `Your submission for "${evaluation.submission.assignment.title}" has been graded. Grade: ${evaluation.grade}.`;
      const type = 'EVALUATION_COMPLETED';
      const link = `/assignments/student/${evaluation.submission.assignment.id}`;

      await this.createNotification(studentUserId, title, message, type, link, { evaluationId });
    } catch (error) {
      console.error('Error in notifyEvaluationCompleted:', error.message);
    }
  }

  async notifyDueTomorrow() {
    try {
      const tomorrowStart = new Date();
      tomorrowStart.setDate(tomorrowStart.getDate() + 1);
      tomorrowStart.setHours(0, 0, 0, 0);

      const tomorrowEnd = new Date(tomorrowStart);
      tomorrowEnd.setHours(23, 59, 59, 999);

      const { Op } = require('sequelize');
      const assignments = await Assignment.findAll({
        where: {
          dueDate: {
            [Op.between]: [tomorrowStart, tomorrowEnd]
          },
          status: 'Published'
        }
      });

      for (const assignment of assignments) {
        const enrollments = await Enrollment.findAll({
          where: { batchId: assignment.batchId, status: 'Active' },
          include: [{ model: Student, as: 'student', attributes: ['userId'] }]
        });

        const title = 'Assignment Due Tomorrow';
        const message = `Reminder: Assignment "${assignment.title}" is due tomorrow.`;
        const type = 'ASSIGNMENT_DUE_REMINDER';
        const link = `/assignments/student/${assignment.id}`;

        for (const e of enrollments) {
          if (e.student && e.student.userId) {
            // Check if student already submitted
            const submitted = await Submission.count({
              where: { assignmentId: assignment.id, studentId: e.student.id }
            });
            if (submitted === 0) {
              await this.createNotification(e.student.userId, title, message, type, link, { assignmentId: assignment.id });
            }
          }
        }
      }
    } catch (error) {
      console.error('Error in notifyDueTomorrow:', error.message);
    }
  }
}

module.exports = new NotificationService();
