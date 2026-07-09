const batchRepository = require('../repositories/batch.repository');
const AppError = require('../utils/AppError');
const { sequelize, Trainer, Enrollment, Batch } = require('../models');

class BatchService {
  // Get all batches with pagination and filters
  async getAllBatches(page, limit, search, status, courseId, user) {
    try {
      const result = await batchRepository.getAllBatches(
        parseInt(page),
        parseInt(limit),
        search,
        status,
        courseId,
        user
      );
      
      return {
        success: true,
        data: result.batches,
        pagination: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
      };
    } catch (error) {
      throw new AppError('Failed to fetch batches', 500);
    }
  }

  // Get batch by ID
  async getBatchById(id, user) {
    try {
      const batch = await batchRepository.getBatchById(id);
      
      if (!batch) {
        throw new AppError('Batch not found', 404);
      }

      // Role-based read check
      if (user) {
        if (user.role === 'TRAINER') {
          const trainer = await Trainer.findOne({ where: { userId: user.id } });
          const trainerProfileId = user.trainerProfileId || trainer?.id;
          if (batch.trainerId !== trainerProfileId) {
            throw new AppError('You do not have permission to view this batch.', 403);
          }
        } else if (user.role === 'STUDENT') {
          const isEnrolled = batch.enrollments?.some(e => e.studentId === user.studentProfileId);
          if (!isEnrolled) {
            throw new AppError('You do not have permission to view this batch.', 403);
          }
        }
      }
      
      return {
        success: true,
        data: batch,
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch batch details', 500);
    }
  }

  // Create a new batch
  async createBatch(batchData) {
    try {
      // Check if batch code already exists
      const existsByCode = await batchRepository.existsByCode(batchData.batchCode);
      
      if (existsByCode) {
        throw new AppError('Batch code already exists', 400);
      }

      const batch = await batchRepository.createBatch(batchData);
      
      return {
        success: true,
        data: batch,
        message: 'Batch created successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create batch', 500);
    }
  }

  // Update a batch
  async updateBatch(id, updateData) {
    try {
      // Check if batch exists
      const existingBatch = await batchRepository.getBatchById(id);
      if (!existingBatch) {
        throw new AppError('Batch not found', 404);
      }

      // Check code uniqueness
      if (updateData.batchCode && updateData.batchCode !== existingBatch.batchCode) {
        const existsByCode = await batchRepository.existsByCode(updateData.batchCode);
        if (existsByCode) {
          throw new AppError('Batch code already exists', 400);
        }
      }

      const batch = await batchRepository.updateBatch(id, updateData);
      
      return {
        success: true,
        data: batch,
        message: 'Batch updated successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update batch', 500);
    }
  }

  // Delete a batch
  async deleteBatch(id) {
    try {
      const existingBatch = await batchRepository.getBatchById(id);
      if (!existingBatch) {
        throw new AppError('Batch not found', 404);
      }

      await batchRepository.deleteBatch(id);
      
      return {
        success: true,
        message: 'Batch deleted successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to delete batch', 500);
    }
  }

  // Soft delete a batch
  async softDeleteBatch(id) {
    try {
      const existingBatch = await batchRepository.getBatchById(id);
      if (!existingBatch) {
        throw new AppError('Batch not found', 404);
      }

      const batch = await batchRepository.softDeleteCourse(id); // sets Cancelled
      
      return {
        success: true,
        data: batch,
        message: 'Batch status updated to Cancelled successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to cancel batch', 500);
    }
  }

  // Assign trainer to batch
  async assignTrainer(id, trainerId) {
    try {
      const existingBatch = await batchRepository.getBatchById(id);
      if (!existingBatch) {
        throw new AppError('Batch not found', 404);
      }

      const batch = await batchRepository.updateBatchTrainer(id, trainerId);
      
      // Update all existing enrollments in this batch to have the new trainerId
      await Enrollment.update(
        { trainerId },
        { where: { batchId: id } }
      );

      return {
        success: true,
        data: batch,
        message: 'Trainer assigned to batch successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to assign trainer', 500);
    }
  }

  // Assign students to batch
  async assignStudents(id, studentIds) {
    try {
      const batch = await batchRepository.getBatchById(id);
      if (!batch) {
        throw new AppError('Batch not found', 404);
      }

      const availableSeats = batch.maxStudents - batch.currentStudents;
      
      // Filter out students already in the batch
      const existingStudentIdsInBatch = batch.enrollments?.map(e => e.studentId) || [];
      const newStudentIds = studentIds.filter(sid => !existingStudentIdsInBatch.includes(sid));

      if (newStudentIds.length > availableSeats) {
        throw new AppError(`Cannot assign students. Capacity exceeded. Available seats: ${availableSeats}`, 400);
      }

      // Transaction to handle all student assignments safely
      await sequelize.transaction(async (t) => {
        for (const studentId of newStudentIds) {
          // Check if enrollment to course exists
          const existingEnrollment = await Enrollment.findOne({
            where: {
              studentId,
              courseId: batch.courseId,
            },
            transaction: t
          });

          if (existingEnrollment) {
            // Update existing enrollment
            await Enrollment.update(
              {
                batchId: id,
                trainerId: batch.trainerId,
                status: 'Active',
              },
              {
                where: { id: existingEnrollment.id },
                transaction: t
              }
            );
          } else {
            // Create new enrollment
            await Enrollment.create(
              {
                studentId,
                courseId: batch.courseId,
                batchId: id,
                trainerId: batch.trainerId,
                status: 'Active',
              },
              { transaction: t }
            );
          }
        }

        // Update batch student count
        if (newStudentIds.length > 0) {
          const batchRecord = await Batch.findByPk(id, { transaction: t });
          if (batchRecord) {
            await batchRecord.increment('currentStudents', { by: newStudentIds.length, transaction: t });
          }
        }
      });

      const updatedBatch = await batchRepository.getBatchById(id);

      return {
        success: true,
        data: updatedBatch,
        message: `${newStudentIds.length} students assigned to batch successfully`,
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(`Failed to assign students: ${error.message}`, 500);
    }
  }

  // Remove student from batch
  async removeStudent(id, studentId) {
    try {
      const batch = await batchRepository.getBatchById(id);
      if (!batch) {
        throw new AppError('Batch not found', 404);
      }

      // Find the student's enrollment in this batch
      const enrollment = await Enrollment.findOne({
        where: {
          studentId,
          batchId: id,
        },
      });

      if (!enrollment) {
        throw new AppError('Student is not assigned to this batch', 400);
      }

      await sequelize.transaction(async (t) => {
        // Disassociate the student from the batch by setting batchId/trainerId to null
        await Enrollment.update(
          {
            batchId: null,
            trainerId: null,
          },
          {
            where: { id: enrollment.id },
            transaction: t
          }
        );

        // Decrement student count
        const batchRecord = await Batch.findByPk(id, { transaction: t });
        if (batchRecord) {
          await batchRecord.decrement('currentStudents', { by: 1, transaction: t });
        }
      });

      const updatedBatch = await batchRepository.getBatchById(id);

      return {
        success: true,
        data: updatedBatch,
        message: 'Student removed from batch successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to remove student from batch', 500);
    }
  }

  // Update batch status
  async updateBatchStatus(id, status) {
    try {
      const existingBatch = await batchRepository.getBatchById(id);
      if (!existingBatch) {
        throw new AppError('Batch not found', 404);
      }

      const batch = await batchRepository.updateBatchStatus(id, status);

      return {
        success: true,
        data: batch,
        message: 'Batch status updated successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update batch status', 500);
    }
  }

  // Get batch statistics
  async getBatchStats() {
    try {
      const stats = await batchRepository.getBatchStats();
      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      throw new AppError('Failed to fetch batch statistics', 500);
    }
  }

  // Get batches by course statistics
  async getBatchesByCourseStats() {
    try {
      const stats = await batchRepository.getBatchesByCourseStats();
      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      throw new AppError('Failed to fetch batches by course stats', 500);
    }
  }

  // Get enrollment trend
  async getEnrollmentTrend(months) {
    try {
      const trend = await batchRepository.getEnrollmentTrend(months);
      return {
        success: true,
        data: trend,
      };
    } catch (error) {
      throw new AppError('Failed to fetch enrollment trend', 500);
    }
  }

  // Get average students per batch
  async getAverageStudentsPerBatch() {
    try {
      const average = await batchRepository.getAverageStudentsPerBatch();
      return {
        success: true,
        data: average,
      };
    } catch (error) {
      throw new AppError('Failed to fetch average batch size', 500);
    }
  }

  // Get capacity utilization
  async getCapacityUtilization() {
    try {
      const utilization = await batchRepository.getCapacityUtilization();
      return {
        success: true,
        data: utilization,
      };
    } catch (error) {
      throw new AppError('Failed to fetch capacity utilization', 500);
    }
  }

  // Get active batches
  async getActiveBatches() {
    try {
      const batches = await batchRepository.getActiveBatches();
      return {
        success: true,
        data: batches,
      };
    } catch (error) {
      throw new AppError('Failed to fetch active batches', 500);
    }
  }

  // Get upcoming batches
  async getUpcomingBatches() {
    try {
      const batches = await batchRepository.getUpcomingBatches();
      return {
        success: true,
        data: batches,
      };
    } catch (error) {
      throw new AppError('Failed to fetch upcoming batches', 500);
    }
  }

  // Get ongoing batches
  async getOngoingBatches() {
    try {
      const batches = await batchRepository.getOngoingBatches();
      return {
        success: true,
        data: batches,
      };
    } catch (error) {
      throw new AppError('Failed to fetch ongoing batches', 500);
    }
  }

  // Get completed batches
  async getCompletedBatches() {
    try {
      const batches = await batchRepository.getCompletedBatches();
      return {
        success: true,
        data: batches,
      };
    } catch (error) {
      throw new AppError('Failed to fetch completed batches', 500);
    }
  }

  // Get batches with available seats
  async getBatchesWithAvailableSeats() {
    try {
      const batches = await batchRepository.getBatchesWithAvailableSeats();
      return {
        success: true,
        data: batches,
      };
    } catch (error) {
      throw new AppError('Failed to fetch batches with available seats', 500);
    }
  }

  // Get batches by course
  async getBatchesByCourse(courseId) {
    try {
      const batches = await batchRepository.getBatchesByCourse(courseId);
      return {
        success: true,
        data: batches,
      };
    } catch (error) {
      throw new AppError('Failed to fetch batches by course', 500);
    }
  }

  // Get batches by trainer
  async getBatchesByTrainer(trainerId) {
    try {
      const batches = await batchRepository.getBatchesByTrainer(trainerId);
      return {
        success: true,
        data: batches,
      };
    } catch (error) {
      throw new AppError('Failed to fetch batches by trainer', 500);
    }
  }

  // Get batches by date range
  async getBatchesByDateRange(startDate, endDate) {
    try {
      const batches = await batchRepository.getBatchesByDateRange(startDate, endDate);
      return {
        success: true,
        data: batches,
      };
    } catch (error) {
      throw new AppError('Failed to fetch batches by date range', 500);
    }
  }

  // Get batch by code
  async getBatchByCode(batchCode) {
    try {
      const batch = await batchRepository.getBatchByCode(batchCode);
      if (!batch) {
        throw new AppError('Batch not found', 404);
      }
      return {
        success: true,
        data: batch,
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch batch by code', 500);
    }
  }

  // Get next batch code
  async getNextBatchCode() {
    try {
      const nextCode = await batchRepository.getNextBatchCode();
      return {
        success: true,
        data: nextCode,
      };
    } catch (error) {
      throw new AppError('Failed to generate next batch code', 500);
    }
  }
}

module.exports = new BatchService();
