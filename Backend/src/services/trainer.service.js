const trainerRepository = require('../repositories/trainer.repository');
const attendanceRepository = require('../repositories/attendance.repository');
const studentNoteRepository = require('../repositories/studentNote.repository');
const batchNoteRepository = require('../repositories/batchNote.repository');
const { getPrisma } = require('../config/db');
const AppError = require('../utils/AppError');

const prisma = getPrisma();

class TrainerService {
  // Get trainer's batches for attendance sheets dropdown matrix
  async getTrainerBatches(trainerId) {
    try {
      const batches = await trainerRepository.getTrainerBatches(trainerId);
      
      return {
        success: true,
        data: batches,
      };
    } catch (error) {
      throw new AppError('Failed to fetch trainer batches', 500);
    }
  }

  // Evaluate project
  async evaluateProject(projectId, evaluationData) {
    try {
      // Check if project exists
      const existingProject = await trainerRepository.getProjectById(projectId);
      
      if (!existingProject) {
        throw new AppError('Project not found', 404);
      }

      // Validate score if provided
      if (evaluationData.score !== undefined && (evaluationData.score < 0 || evaluationData.score > 100)) {
        throw new AppError('Score must be between 0 and 100', 400);
      }

      const project = await trainerRepository.evaluateProject(projectId, evaluationData);
      
      return {
        success: true,
        data: project,
        message: 'Project evaluated successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to evaluate project', 500);
    }
  }

  // Get trainer's projects for evaluation
  async getTrainerProjects(trainerId, status) {
    try {
      const projects = await trainerRepository.getTrainerProjects(trainerId, status);
      
      return {
        success: true,
        data: projects,
      };
    } catch (error) {
      throw new AppError('Failed to fetch projects', 500);
    }
  }

  // ============================================
  // TRAINER CRUD OPERATIONS
  // ============================================

  async getAllTrainers() {
    try {
      const trainers = await trainerRepository.getAllTrainers();
      return {
        success: true,
        data: trainers,
      };
    } catch (error) {
      throw new AppError('Failed to retrieve trainers', 500);
    }
  }

  async getTrainerById(id) {
    const trainer = await trainerRepository.getTrainerById(id);
    if (!trainer) {
      throw new AppError('Trainer not found', 404);
    }
    return {
      success: true,
      data: trainer,
    };
  }

  async createTrainer(data) {
    const emailExists = await trainerRepository.existsByEmail(data.email);
    if (emailExists) {
      throw new AppError('Email address is already registered', 400);
    }
    const trainer = await trainerRepository.createTrainer(data);
    return {
      success: true,
      data: trainer,
      message: 'Trainer registered successfully',
    };
  }

  async updateTrainer(id, data) {
    const trainer = await trainerRepository.getTrainerById(id);
    if (!trainer) {
      throw new AppError('Trainer not found', 404);
    }
    if (data.email && data.email !== trainer.email) {
      const emailExists = await trainerRepository.existsByEmail(data.email);
      if (emailExists) {
        throw new AppError('Email address is already registered by another trainer', 400);
      }
    }

    // Sanitize incoming data to exclude read-only fields
    const updatePayload = { ...data };
    delete updatePayload.id;
    delete updatePayload.trainerId;
    delete updatePayload.createdAt;
    delete updatePayload.updatedAt;
    delete updatePayload.userId;

    const updated = await trainerRepository.updateTrainer(id, updatePayload);
    return {
      success: true,
      data: updated,
      message: 'Trainer updated successfully',
    };
  }

  async deleteTrainer(id) {
    const trainer = await trainerRepository.getTrainerById(id);
    if (!trainer) {
      throw new AppError('Trainer not found', 404);
    }
    await trainerRepository.deleteTrainer(id);
    return {
      success: true,
      message: 'Trainer deleted successfully',
    };
  }

  // ============================================
  // MY STUDENTS SCREEN OPERATIONS
  // ============================================

  // Get all students enrolled in trainer's batches
  async getTrainerStudents(trainerId, filters = {}) {
    const { search = '', status = '', attendanceRange = '' } = filters;

    // Get all enrollments for batches assigned to the trainer
    const enrollments = await prisma.enrollment.findMany({
      where: {
        batch: {
          trainerId: trainerId,
        },
      },
      include: {
        student: true,
        batch: {
          include: {
            course: true,
          },
        },
      },
    });

    const studentsList = [];
    for (const enrollment of enrollments) {
      const student = enrollment.student;
      if (!student) continue;

      // Search filters
      const matchesSearch = !search || 
        student.fullName.toLowerCase().includes(search.toLowerCase()) ||
        student.studentId.toLowerCase().includes(search.toLowerCase());
      
      const matchesStatus = !status || status === 'All' || student.status === status;

      if (!matchesSearch || !matchesStatus) continue;

      // Get attendance stats
      const stats = await attendanceRepository.getStudentAttendanceStats(student.id);

      // Attendance range filters
      let matchesRange = true;
      if (attendanceRange === 'low') {
        matchesRange = stats.percentage < 75;
      } else if (attendanceRange === 'medium') {
        matchesRange = stats.percentage >= 75 && stats.percentage <= 85;
      } else if (attendanceRange === 'high') {
        matchesRange = stats.percentage > 85;
      }

      if (!matchesRange) continue;

      studentsList.push({
        id: student.id,
        studentId: student.studentId,
        fullName: student.fullName,
        email: student.email,
        phone: student.phone,
        photo: student.photo,
        status: student.status,
        batch: {
          id: enrollment.batch.id,
          batchCode: enrollment.batch.batchCode,
          courseName: enrollment.batch.course.name,
        },
        attendancePercentage: stats.percentage,
        presentCount: stats.present,
        absentCount: stats.absent,
        lateCount: stats.late,
      });
    }

    return {
      success: true,
      data: studentsList,
    };
  }

  // Get full student details, timeline, and remarks
  async getTrainerStudentProfile(trainerId, studentId) {
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        enrollments: {
          include: {
            batch: {
              include: {
                course: true,
              },
            },
          },
        },
      },
    });

    if (!student) {
      throw new AppError('Student not found', 404);
    }

    const stats = await attendanceRepository.getStudentAttendanceStats(studentId);
    const timeline = await attendanceRepository.getAttendanceByStudent(studentId);
    const notes = await studentNoteRepository.getNotesByStudent(studentId);

    return {
      success: true,
      data: {
        id: student.id,
        studentId: student.studentId,
        fullName: student.fullName,
        email: student.email,
        phone: student.phone,
        college: student.college,
        photo: student.photo,
        address: student.address,
        city: student.city,
        state: student.state,
        pincode: student.pincode,
        status: student.status,
        batch: student.enrollments[0]?.batch ? {
          id: student.enrollments[0].batch.id,
          batchCode: student.enrollments[0].batch.batchCode,
          courseName: student.enrollments[0].batch.course.name,
          startDate: student.enrollments[0].batch.startDate,
          endDate: student.enrollments[0].batch.endDate,
        } : null,
        attendanceStats: stats,
        timeline,
        notes,
      },
    };
  }

  // Add notes/remarks to student profile
  async addStudentNote(trainerId, studentId, noteText) {
    if (!noteText) {
      throw new AppError('Note text is required', 400);
    }
    const note = await studentNoteRepository.createNote(studentId, trainerId, noteText);
    return {
      success: true,
      message: 'Note added successfully',
      data: note,
    };
  }

  // Delete note
  async deleteStudentNote(trainerId, studentId, noteId) {
    const note = await studentNoteRepository.getNoteById(noteId);
    if (!note) {
      throw new AppError('Note not found', 404);
    }
    if (note.trainerId !== trainerId) {
      throw new AppError('Unauthorized to delete this note', 403);
    }
    await studentNoteRepository.deleteNote(noteId);
    return {
      success: true,
      message: 'Note deleted successfully',
    };
  }

  // Export individual report
  async exportStudentReport(studentId, format, res) {
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) {
      throw new AppError('Student not found', 404);
    }
    const records = await attendanceRepository.getAttendanceByStudent(studentId);

    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=student_attendance_${student.studentId}.csv`);
      
      let csv = 'Date,Status,Remarks,Batch Code\n';
      for (const record of records) {
        const recordDate = new Date(record.date).toLocaleDateString('en-IN');
        const line = [
          `"${recordDate}"`,
          `"${record.status}"`,
          `"${(record.remarks || '').replace(/"/g, '""')}"`,
          `"${record.batch?.batchCode || 'N/A'}"`
        ].join(',');
        csv += line + '\n';
      }
      return res.status(200).send(csv);
    } else if (format === 'pdf') {
      const PDFDocument = require('pdfkit');
      const doc = new PDFDocument({ margin: 40 });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=student_attendance_${student.studentId}.pdf`);
      doc.pipe(res);

      doc.fontSize(20).text('Student Attendance Report', { align: 'center' });
      doc.moveDown(1);

      doc.fontSize(12).text(`Student Name: ${student.fullName}`);
      doc.text(`Student ID: ${student.studentId}`);
      doc.text(`Email: ${student.email}`);
      doc.moveDown(1);

      // Draw table header
      doc.fontSize(10).font('Helvetica-Bold');
      doc.text('Date', 40, 150, { width: 100 });
      doc.text('Status', 160, 150, { width: 100 });
      doc.text('Batch Code', 280, 150, { width: 120 });
      doc.text('Remarks', 420, 150, { width: 140 });

      doc.moveTo(40, 165).lineTo(560, 165).stroke();
      doc.font('Helvetica');

      let y = 175;
      for (const record of records) {
        if (y > 700) {
          doc.addPage();
          y = 50;
        }
        const recordDate = new Date(record.date).toLocaleDateString('en-IN');
        doc.text(recordDate, 40, y, { width: 100 });
        doc.text(record.status, 160, y, { width: 100 });
        doc.text(record.batch?.batchCode || 'N/A', 280, y, { width: 120 });
        doc.text(record.remarks || '', 420, y, { width: 140 });
        y += 20;
      }
      doc.end();
    } else {
      throw new AppError('Invalid format requested', 400);
    }
  }

  // ============================================
  // BATCH OPERATIONS FOR TRAINER
  // ============================================

  async getTrainerBatchDetails(trainerId, batchId) {
    const batch = await prisma.batch.findUnique({
      where: { id: batchId },
      include: {
        course: true,
        enrollments: {
          include: {
            student: true,
          },
        },
      },
    });

    if (!batch) {
      throw new AppError('Batch not found', 404);
    }

    if (batch.trainerId !== trainerId) {
      throw new AppError('Access denied to this batch', 403);
    }

    // Get attendance stats for each student in this batch
    const students = [];
    let batchTotalAttendancePct = 0;
    let enrolledStudentsCount = 0;

    for (const enrollment of batch.enrollments) {
      const student = enrollment.student;
      if (!student) continue;

      const stats = await attendanceRepository.getStudentAttendanceStats(student.id);
      students.push({
        id: student.id,
        studentId: student.studentId,
        fullName: student.fullName,
        email: student.email,
        phone: student.phone,
        photo: student.photo,
        status: student.status,
        enrollmentStatus: enrollment.status,
        enrollmentDate: enrollment.enrollmentDate,
        attendancePercentage: stats.percentage,
        presentCount: stats.present,
        absentCount: stats.absent,
        lateCount: stats.late,
      });

      batchTotalAttendancePct += stats.percentage;
      enrolledStudentsCount++;
    }

    const averageAttendance = enrolledStudentsCount > 0 
      ? Math.round(batchTotalAttendancePct / enrolledStudentsCount) 
      : 0;

    // Get active session status
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const activeSession = await prisma.attendanceSession.findFirst({
      where: {
        batchId: batchId,
        date: {
          gte: today,
        },
      },
    });

    // Calculate low attendance warnings (< 75%)
    const lowAttendanceStudents = students.filter(s => s.attendancePercentage < 75);

    // Dynamic mock schedule info
    const schedule = {
      timing: batch.timing || 'N/A',
      daysOfWeek: batch.daysOfWeek || 'N/A',
      status: batch.status,
      roomNumber: batch.roomNumber || 'N/A',
    };

    return {
      success: true,
      data: {
        id: batch.id,
        name: batch.name || batch.course.name,
        batchCode: batch.batchCode,
        status: batch.status,
        startDate: batch.startDate,
        endDate: batch.endDate,
        maxStudents: batch.maxStudents,
        currentStudents: enrolledStudentsCount,
        course: {
          id: batch.course.id,
          name: batch.course.name,
          code: batch.course.code,
        },
        stats: {
          averageAttendance,
          lowAttendanceCount: lowAttendanceStudents.length,
        },
        students,
        lowAttendanceStudents,
        schedule,
        activeSession: activeSession ? {
          id: activeSession.id,
          status: activeSession.status,
          createdAt: activeSession.createdAt,
        } : null,
      },
    };
  }

  async getBatchNotes(trainerId, batchId) {
    const notes = await batchNoteRepository.getNotesByBatch(batchId);
    return {
      success: true,
      data: notes,
    };
  }

  async addBatchNote(trainerId, batchId, noteText) {
    const batch = await prisma.batch.findUnique({ where: { id: batchId } });
    if (!batch) {
      throw new AppError('Batch not found', 404);
    }
    if (batch.trainerId !== trainerId) {
      throw new AppError('Unauthorized to add note to this batch', 403);
    }

    const note = await batchNoteRepository.createNote(batchId, trainerId, noteText);
    return {
      success: true,
      message: 'Batch note added successfully',
      data: note,
    };
  }

  async deleteBatchNote(trainerId, batchId, noteId) {
    const note = await batchNoteRepository.getNoteById(noteId);
    if (!note) {
      throw new AppError('Note not found', 404);
    }
    if (note.trainerId !== trainerId) {
      throw new AppError('Unauthorized to delete this note', 403);
    }

    await batchNoteRepository.deleteNote(noteId);
    return {
      success: true,
      message: 'Batch note deleted successfully',
    };
  }
}

module.exports = new TrainerService();