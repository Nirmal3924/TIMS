const leaveRepository = require('../repositories/leave.repository');
const AppError = require('../utils/AppError');
const fs = require('fs');
const path = require('path');

const getDatesInRange = (startDate, endDate) => {
  const dates = [];
  let curr = new Date(startDate);
  // Normalize time to midnight to avoid timezone mismatches
  curr.setHours(0, 0, 0, 0);
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);

  while (curr <= end) {
    dates.push(new Date(curr));
    curr.setDate(curr.getDate() + 1);
  }
  return dates;
};

class LeaveService {
  _getProfileId(user) {
    if (user.role === 'STUDENT') return user.studentProfileId || user.id;
    if (user.role === 'TRAINER') return user.trainerProfileId || user.id;
    if (user.role === 'HR') return user.hrProfileId || user.id;
    return user.id;
  }

  async applyLeave(data, file, user) {
    try {
      const profileId = this._getProfileId(user);
      const prisma = require('../config/db').getPrisma();
      
      let name = user.name || user.email;
      let batchId = data.batchId || null;

      // Look up detailed profile name
      if (user.role === 'STUDENT') {
        const student = await prisma.student.findUnique({
          where: { id: profileId },
          select: { fullName: true, batch: true }, // batch holds batch code, but we need batch ID. Let's lookup batch ID
        });
        if (student) {
          name = student.fullName;
          // Find batch ID by matching batch code
          const batchRecord = await prisma.batch.findFirst({
            where: { batchCode: student.batch },
            select: { id: true },
          });
          if (batchRecord) {
            batchId = batchRecord.id;
          }
        }
      } else if (user.role === 'TRAINER') {
        const trainer = await prisma.trainer.findUnique({
          where: { id: profileId },
          select: { fullName: true },
        });
        if (trainer) {
          name = trainer.fullName;
        }
      } else if (user.role === 'HR') {
        const hrProfile = await prisma.hrProfile.findUnique({
          where: { id: profileId },
          select: { fullName: true },
        });
        if (hrProfile) {
          name = hrProfile.fullName;
        }
      }

      const attachmentUrl = file ? `/uploads/leaves/${file.filename}` : null;

      const leave = await leaveRepository.createRequest({
        name,
        role: user.role === 'STUDENT' ? 'Student' : user.role === 'TRAINER' ? 'Trainer' : user.role === 'HR' ? 'HR' : 'Staff',
        userId: profileId,
        batchId,
        departmentId: data.departmentId || null,
        leaveType: data.leaveType,
        startDate: data.startDate,
        endDate: data.endDate,
        reason: data.reason,
        attachmentUrl,
        status: 'PENDING',
      });

      return {
        success: true,
        data: leave,
        message: 'Leave request submitted successfully',
      };
    } catch (error) {
      if (file && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      throw error;
    }
  }

  async reviewLeave(id, reviewData, reviewerUser) {
    const leave = await leaveRepository.findRequestById(id);
    if (!leave) {
      throw new AppError('Leave request not found', 404);
    }

    if (leave.status === 'APPROVED' || leave.status === 'REJECTED') {
      throw new AppError(`Leave request is already ${leave.status}`, 400);
    }

    // Role and self-review validation
    const reviewerProfileId = this._getProfileId(reviewerUser);
    if (leave.userId === reviewerProfileId) {
      throw new AppError('You cannot review your own leave request', 403);
    }

    if (reviewerUser.role === 'HR') {
      if (leave.role !== 'Student' && leave.role !== 'Trainer') {
        throw new AppError('HR is only authorized to review Student and Trainer leave requests', 403);
      }
    }

    const updated = await leaveRepository.updateRequest(id, {
      status: reviewData.status,
      remarks: reviewData.remarks || null,
      approvedBy: reviewerUser.name || reviewerUser.email || 'HR Manager',
      approvedAt: new Date(),
    });

    // Auto mark attendance if approved for Student
    if (reviewData.status === 'APPROVED' && leave.role === 'Student' && leave.batchId) {
      const dates = getDatesInRange(leave.startDate, leave.endDate);
      const prisma = require('../config/db').getPrisma();

      await Promise.all(
        dates.map(async (date) => {
          try {
            await prisma.attendance.upsert({
              where: {
                studentId_date: {
                  studentId: leave.userId,
                  date: date,
                },
              },
              update: {
                status: 'EXCUSED',
                remarks: 'Approved Leave: ' + (reviewData.remarks || leave.reason),
              },
              create: {
                studentId: leave.userId,
                batchId: leave.batchId,
                date: date,
                status: 'EXCUSED',
                remarks: 'Approved Leave: ' + (reviewData.remarks || leave.reason),
              },
            });
          } catch (err) {
            console.error(`Failed to upsert attendance for date ${date}:`, err);
          }
        })
      );

      // Notify Trainer of student leave approval
      try {
        const batch = await prisma.batch.findUnique({
          where: { id: leave.batchId },
          include: {
            trainer: true,
          },
        });
        if (batch && batch.trainer && batch.trainer.userId) {
          const communicationRepository = require('../repositories/communication.repository');
          await communicationRepository.createNotification({
            userId: batch.trainer.userId,
            title: 'Student Leave Approved',
            message: `Leave request for ${leave.name} has been approved from ${new Date(leave.startDate).toLocaleDateString('en-IN')} to ${new Date(leave.endDate).toLocaleDateString('en-IN')}.`,
            type: 'event_notification',
            link: '/trainer/leaves',
          });
        }
      } catch (err) {
        console.error('Failed to notify trainer of student leave approval:', err);
      }
    }

    return {
      success: true,
      data: updated,
      message: `Leave request ${reviewData.status.toLowerCase()} successfully`,
    };
  }

  async getLeaveRequestById(id, user) {
    const leave = await leaveRepository.findRequestById(id);
    if (!leave) {
      throw new AppError('Leave request not found', 404);
    }

    // Role check: Student and Trainer can only view their own requests
    if (user.role === 'STUDENT' || user.role === 'TRAINER') {
      const profileId = this._getProfileId(user);
      if (leave.userId !== profileId) {
        throw new AppError('Unauthorized access to leave request details', 403);
      }
    }

    return {
      success: true,
      data: leave,
    };
  }

  async getLeaveRequests(filters, user) {
    const queryFilters = { ...filters };

    // Map role filter casings from frontend
    if (queryFilters.role) {
      const upperRole = queryFilters.role.toUpperCase();
      if (upperRole === 'STUDENT') {
        queryFilters.role = 'Student';
      } else if (upperRole === 'TRAINER') {
        queryFilters.role = 'Trainer';
      } else if (upperRole === 'HR') {
        queryFilters.role = 'HR';
      } else if (upperRole === 'STAFF') {
        queryFilters.role = 'Staff';
      }
    }

    // Role restriction
    if (user.role === 'STUDENT' || user.role === 'TRAINER') {
      queryFilters.userId = this._getProfileId(user);
    }

    const result = await leaveRepository.findRequests(queryFilters);
    return {
      success: true,
      data: result.leaves,
      pagination: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    };
  }

  async getStats(user) {
    let userId = '';
    if (user.role === 'STUDENT' || user.role === 'TRAINER') {
      userId = this._getProfileId(user);
    }

    const stats = await leaveRepository.getStats(userId);
    return {
      success: true,
      data: stats,
    };
  }
}

module.exports = new LeaveService();
