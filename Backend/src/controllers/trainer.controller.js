const trainerService = require('../services/trainer.service');
const AppError = require('../utils/AppError');

class TrainerController {
  // GET /api/v1/trainers/batches/:trainerId - Get trainer's batches for attendance sheets dropdown matrix
  async getTrainerBatches(req, res, next) {
    try {
      const { trainerId } = req.params;
      const result = await trainerService.getTrainerBatches(trainerId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/trainers/projects/evaluate - Evaluate a project
  async evaluateProject(req, res, next) {
    try {
      const { projectId, score, feedback, status } = req.body;
      const { id: evaluatedBy } = req.user;

      if (!projectId) {
        throw new AppError('Project ID is required', 400);
      }

      const evaluationData = {
        score,
        feedback,
        status,
        evaluatedBy,
      };

      const result = await trainerService.evaluateProject(projectId, evaluationData);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/trainers/projects - Get trainer's projects for evaluation
  async getTrainerProjects(req, res, next) {
    try {
      const { trainerId } = req.params;
      const { status } = req.query;
      const result = await trainerService.getTrainerProjects(trainerId, status);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // TRAINER CRUD OPERATIONS
  // ============================================

  async getAllTrainers(req, res, next) {
    try {
      const result = await trainerService.getAllTrainers();
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getTrainerById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await trainerService.getTrainerById(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async createTrainer(req, res, next) {
    try {
      const result = await trainerService.createTrainer(req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateTrainer(req, res, next) {
    try {
      const { id } = req.params;
      const result = await trainerService.updateTrainer(id, req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteTrainer(req, res, next) {
    try {
      const { id } = req.params;
      const result = await trainerService.deleteTrainer(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // GET /api/v1/trainers/profile
  async getTrainerProfile(req, res, next) {
    try {
      const { getPrisma } = require('../config/db');
      const prisma = getPrisma();
      const trainer = await prisma.trainer.findUnique({
        where: { userId: req.user.id }
      });

      if (!trainer) {
        return res.status(404).json({
          success: false,
          message: 'Trainer profile not found'
        });
      }

      res.status(200).json({
        success: true,
        data: {
          id: trainer.id,
          trainerId: trainer.trainerId,
          fullName: trainer.fullName,
          email: trainer.email,
          phone: trainer.phone,
          specialization: trainer.specialization,
          experience: trainer.experience,
          qualification: trainer.qualification,
          bio: trainer.bio || "",
          photo: trainer.photo || "",
          status: trainer.status,
          joiningDate: trainer.joiningDate,
          gender: trainer.gender || "",
          dateOfBirth: trainer.dateOfBirth || null,
          address: trainer.address || "",
          city: trainer.city || "",
          state: trainer.state || "",
          country: trainer.country || "",
          pincode: trainer.pincode || "",
          emergencyContact: trainer.emergencyContact || "",
          bloodGroup: trainer.bloodGroup || "",
          department: trainer.department || "",
          designation: trainer.designation || "",
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // PUT /api/v1/trainers/profile
  async updateTrainerProfile(req, res, next) {
    try {
      const { getPrisma } = require('../config/db');
      const prisma = getPrisma();
      const trainer = await prisma.trainer.findUnique({
        where: { userId: req.user.id }
      });

      if (!trainer) {
        return res.status(404).json({
          success: false,
          message: 'Trainer profile not found'
        });
      }

      const updated = await prisma.trainer.update({
        where: { id: trainer.id },
        data: {
          phone: req.body.phone !== undefined ? req.body.phone : trainer.phone,
          dateOfBirth: req.body.dateOfBirth !== undefined ? (req.body.dateOfBirth ? new Date(req.body.dateOfBirth) : null) : trainer.dateOfBirth,
          gender: req.body.gender !== undefined ? req.body.gender : trainer.gender,
          address: req.body.address !== undefined ? req.body.address : trainer.address,
          city: req.body.city !== undefined ? req.body.city : trainer.city,
          state: req.body.state !== undefined ? req.body.state : trainer.state,
          country: req.body.country !== undefined ? req.body.country : trainer.country,
          pincode: req.body.pincode !== undefined ? req.body.pincode : trainer.pincode,
          emergencyContact: req.body.emergencyContact !== undefined ? req.body.emergencyContact : trainer.emergencyContact,
          bloodGroup: req.body.bloodGroup !== undefined ? req.body.bloodGroup : trainer.bloodGroup,
          bio: req.body.bio !== undefined ? req.body.bio : trainer.bio,
        }
      });

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: updated
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /api/v1/trainers/profile/photo
  async updateTrainerProfilePhoto(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded.'
        });
      }

      const { getPrisma } = require('../config/db');
      const prisma = getPrisma();
      const trainer = await prisma.trainer.findUnique({
        where: { userId: req.user.id }
      });

      if (!trainer) {
        return res.status(404).json({
          success: false,
          message: 'Trainer profile not found'
        });
      }

      const relativePath = `/uploads/profile-images/${req.file.filename}`;

      await prisma.trainer.update({
        where: { id: trainer.id },
        data: { photo: relativePath }
      });

      res.status(200).json({
        success: true,
        message: 'Profile photo uploaded successfully',
        data: {
          photo: relativePath
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // PATCH /api/v1/trainers/enrollments/:enrollmentId/grade
  async updateEnrollmentGrade(req, res, next) {
    try {
      const { enrollmentId } = req.params;
      const { grade, progress, remarks } = req.body;
      const { getPrisma } = require('../config/db');
      const prisma = getPrisma();

      if (!enrollmentId) {
        throw new AppError('Enrollment ID is required', 400);
      }

      // Check if enrollment exists
      const enrollment = await prisma.enrollment.findUnique({
        where: { id: enrollmentId },
        include: { batch: true }
      });

      if (!enrollment) {
        throw new AppError('Enrollment not found', 404);
      }

      // If user is trainer, verify they own the batch
      if (req.user.role === 'TRAINER') {
        const trainer = await prisma.trainer.findUnique({
          where: { userId: req.user.id }
        });
        if (!trainer || (enrollment.batch && enrollment.batch.trainerId !== trainer.id)) {
          throw new AppError('You do not have permission to grade this enrollment.', 403);
        }
      }

      const updateData = {};
      if (grade !== undefined) updateData.grade = grade;
      if (progress !== undefined) updateData.progress = Number(progress);
      if (remarks !== undefined) updateData.remarks = remarks;

      const updated = await prisma.enrollment.update({
        where: { id: enrollmentId },
        data: updateData
      });

      res.status(200).json({
        success: true,
        message: 'Enrollment grade updated successfully',
        data: updated
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TrainerController();