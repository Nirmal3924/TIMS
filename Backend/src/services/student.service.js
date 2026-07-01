const studentRepository = require('../repositories/student.repository');
const AppError = require('../utils/AppError');

class StudentService {
  // Get all students
  async getAllStudents(page = 1, limit = 10, search = '', status = '') {
    try {
      const result = await studentRepository.getAllStudents(
        parseInt(page),
        parseInt(limit),
        search,
        status
      );
      
      return {
        success: true,
        data: result.students,
        pagination: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
      };
    } catch (error) {
      throw new AppError('Failed to fetch students', 500);
    }
  }

  // Get student by ID
  async getStudentById(id) {
    try {
      const student = await studentRepository.getStudentById(id);
      
      if (!student) {
        throw new AppError('Student not found', 404);
      }
      
      return {
        success: true,
        data: student,
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch student', 500);
    }
  }

  // Create new student
  async createStudent(studentData) {
    try {
      // Check if email already exists
      const existingStudent = await studentRepository.getAllStudents(1, 1, studentData.email);
      
      if (existingStudent.students.length > 0) {
        throw new AppError('Student with this email already exists', 400);
      }

      // Generate student ID
      const stats = await studentRepository.getStudentStats();
      const studentId = `STU${String(stats.total + 1).padStart(3, '0')}`;

      const student = await studentRepository.createStudent({
        ...studentData,
        studentId,
      });

      return {
        success: true,
        data: student,
        message: 'Student created successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create student', 500);
    }
  }

  // Update student
  async updateStudent(id, updateData) {
    try {
      const student = await studentRepository.getStudentById(id);
      
      if (!student) {
        throw new AppError('Student not found', 404);
      }

      const updatedStudent = await studentRepository.updateStudent(id, updateData);

      return {
        success: true,
        data: updatedStudent,
        message: 'Student updated successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update student', 500);
    }
  }

  // Delete student
  async deleteStudent(id) {
    try {
      const student = await studentRepository.getStudentById(id);
      
      if (!student) {
        throw new AppError('Student not found', 404);
      }

      await studentRepository.deleteStudent(id);

      return {
        success: true,
        message: 'Student deleted successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to delete student', 500);
    }
  }

  // Get student statistics
  async getStudentStats() {
    try {
      const stats = await studentRepository.getStudentStats();
      
      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      throw new AppError('Failed to fetch student statistics', 500);
    }
  }

  // Get students by batch
  async getStudentsByBatch(batch) {
    try {
      const students = await studentRepository.getStudentsByBatch(batch);
      
      return {
        success: true,
        data: students,
      };
    } catch (error) {
      throw new AppError('Failed to fetch students by batch', 500);
    }
  }

  // Get students by course
  async getStudentsByCourse(course) {
    try {
      const students = await studentRepository.getStudentsByCourse(course);
      
      return {
        success: true,
        data: students,
      };
    } catch (error) {
      throw new AppError('Failed to fetch students by course', 500);
    }
  }

  // Bulk delete students
  async bulkDeleteStudents(ids) {
    try {
      const result = await studentRepository.bulkDeleteStudents(ids);
      
      return {
        success: true,
        message: `${result.count} students deleted successfully`,
      };
    } catch (error) {
      throw new AppError('Failed to bulk delete students', 500);
    }
  }

  // Update student status
  async updateStudentStatus(id, status) {
    try {
      const student = await studentRepository.getStudentById(id);
      
      if (!student) {
        throw new AppError('Student not found', 404);
      }

      const updatedStudent = await studentRepository.updateStudentStatus(id, status);

      return {
        success: true,
        data: updatedStudent,
        message: 'Student status updated successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update student status', 500);
    }
  }

  // ============================================
  // STUDENT PORTAL PERSONAL METHODS
  // ============================================

  // Get student's personal fees
  async getMyFees(studentId) {
    try {
      const fees = await studentRepository.getMyFees(studentId);
      const stats = await studentRepository.getMyFeesStats(studentId);
      
      return {
        success: true,
        data: { fees, stats },
      };
    } catch (error) {
      throw new AppError('Failed to fetch fees', 500);
    }
  }

  // Get student's personal attendance
  async getMyAttendance(studentId, year, month) {
    try {
      const attendance = await studentRepository.getMyAttendance(studentId, year, month);
      const stats = await studentRepository.getMyAttendanceStats(studentId, year, month);
      
      return {
        success: true,
        data: { attendance, stats },
      };
    } catch (error) {
      throw new AppError('Failed to fetch attendance', 500);
    }
  }

  // Get student's personal certificates
  async getMyCertificates(studentId) {
    try {
      const certificates = await studentRepository.getMyCertificates(studentId);
      
      return {
        success: true,
        data: certificates,
      };
    } catch (error) {
      throw new AppError('Failed to fetch certificates', 500);
    }
  }

  // Get student's personal projects
  async getMyProjects(studentId) {
    try {
      const projects = await studentRepository.getMyProjects(studentId);
      
      return {
        success: true,
        data: projects,
      };
    } catch (error) {
      throw new AppError('Failed to fetch projects', 500);
    }
  }

  // Create student's personal project
  async createMyProject(studentId, projectData) {
    try {
      const project = await studentRepository.createMyProject(studentId, projectData);
      
      return {
        success: true,
        data: project,
        message: 'Project submitted successfully',
      };
    } catch (error) {
      throw new AppError('Failed to submit project', 500);
    }
  }

  // Generate dynamic premium certificate PDF
  async generateCertificatePDF(enrollment) {
    const PDFDocument = require('pdfkit');
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 0, size: 'A4', layout: 'landscape' });
        const buffers = [];

        doc.on('data', (chunk) => buffers.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(buffers)));

        const width = 841.89; // landscape A4 width
        const height = 595.28; // landscape A4 height

        // 1. Draw Subtly Styled Watermark / Decorative laurel lines background
        doc.save();
        doc.strokeColor('#cbd5e1').lineWidth(0.25).opacity(0.15);
        for (let i = 0; i < height; i += 25) {
          doc.moveTo(40, i).lineTo(width - 40, i).stroke();
        }
        for (let j = 0; j < width; j += 25) {
          doc.moveTo(j, 40).lineTo(j, height - 40).stroke();
        }
        doc.restore();

        // 2. Double Borders (Navy Blue + Gold)
        // Outer Navy Border
        doc.rect(20, 20, width - 40, height - 40).lineWidth(4).strokeColor('#0f172a').stroke();
        // Inner Gold Border
        doc.rect(28, 28, width - 56, height - 56).lineWidth(1.5).strokeColor('#d97706').stroke();
        // Inner Accent Border
        doc.rect(34, 34, width - 68, height - 68).lineWidth(0.5).strokeColor('#cbd5e1').stroke();

        // 3. Elegant Geometric Corner Ornaments (Diamond Markers)
        const drawDiamond = (cx, cy, size) => {
          doc.save();
          doc.fillColor('#d97706');
          doc.moveTo(cx, cy - size);
          doc.lineTo(cx + size, cy);
          doc.lineTo(cx, cy + size);
          doc.lineTo(cx - size, cy);
          doc.closePath();
          doc.fill();
          
          doc.fillColor('#0f172a');
          doc.moveTo(cx, cy - size/2);
          doc.lineTo(cx + size/2, cy);
          doc.lineTo(cx, cy + size/2);
          doc.lineTo(cx - size/2, cy);
          doc.closePath();
          doc.fill();
          doc.restore();
        };

        drawDiamond(28, 28, 6);
        drawDiamond(width - 28, 28, 6);
        drawDiamond(28, height - 28, 6);
        drawDiamond(width - 28, height - 28, 6);

        // 4. Header: Logo, Academy Name & Decorative Divider
        // Decorative vector logo badge (Shield icon)
        doc.save();
        doc.fillColor('#0f172a').circle(width/2, 55, 16).fill();
        doc.fillColor('#d97706').circle(width/2, 55, 12).fill();
        doc.fillColor('#ffffff').fontSize(10).font('Times-Bold').text('T', width/2 - 5, 51, { width: 10, align: 'center' });
        doc.restore();

        // Branding
        doc.fillColor('#0f172a').fontSize(14).font('Times-Bold').text('TIMS ACADEMY', 50, 78, { width: width - 100, align: 'center' });
        doc.fillColor('#1e3a8a').fontSize(8).font('Helvetica-Bold').text('TRAINING & INTERNSHIP MANAGEMENT SYSTEM', 50, 94, { width: width - 100, align: 'center', characterSpacing: 1.5 });
        
        // Divider line
        doc.strokeColor('#d97706').lineWidth(0.75).moveTo(width/2 - 60, 107).lineTo(width/2 + 60, 107).stroke();

        // 5. Title
        doc.fillColor('#0f172a').fontSize(26).font('Times-Bold').text('CERTIFICATE OF COMPLETION', 50, 124, { width: width - 100, align: 'center', characterSpacing: 1 });

        // Presentation text
        doc.fillColor('#64748b').fontSize(10).font('Helvetica-Oblique').text('This Certificate is Proudly Presented To', 50, 165, { width: width - 100, align: 'center' });

        // 6. Recipient Section (Student Name)
        const studentName = enrollment.student?.fullName || 'Jane Student';
        doc.fillColor('#0f172a').fontSize(38).font('Times-Bold').text(studentName, 50, 188, { width: width - 100, align: 'center' });

        // Course Section
        doc.fillColor('#64748b').fontSize(10).font('Helvetica').text('For successfully completing the', 50, 246, { width: width - 100, align: 'center' });

        // 7. Premium Course Name Ribbon
        const ribbonWidth = 440;
        const ribbonHeight = 32;
        const rx = width/2 - ribbonWidth/2;
        const ry = 265;
        doc.save();
        doc.fillColor('#0f172a').roundedRect(rx, ry, ribbonWidth, ribbonHeight, 4).fill();
        doc.strokeColor('#d97706').lineWidth(1.5).roundedRect(rx, ry, ribbonWidth, ribbonHeight, 4).stroke();
        
        const courseName = enrollment.course?.name || 'Full Stack Web Development';
        doc.fillColor('#ffffff').fontSize(12).font('Helvetica-Bold').text(courseName, rx, ry + 10, { width: ribbonWidth, align: 'center' });
        doc.restore();

        // Achievement Text
        doc.fillColor('#475569').fontSize(10).font('Helvetica').text('with outstanding dedication, commitment, and academic excellence throughout the program.', 50, 315, { width: width - 100, align: 'center' });

        // 8. Dynamic Information Blocks
        const infoY = 352;
        const formatInfoDate = (date) => {
          if (!date) return 'N/A';
          return new Date(date).toLocaleDateString('en-IN', {
            day: '2-digit', month: 'long', year: 'numeric'
          });
        };

        const completionDate = formatInfoDate(enrollment.completedAt || enrollment.updatedAt);
        const issueDate = formatInfoDate(new Date());
        
        let certNo = `CERT-2026-${String(enrollment.id || '').slice(0, 6).toUpperCase()}`;
        
        // Helper to draw clean info blocks
        const drawInfoBlock = (title, val, x, iconName) => {
          doc.save();
          // Draw a small outline calendar/doc icon
          doc.strokeColor('#cbd5e1').lineWidth(1);
          if (iconName === 'calendar') {
            doc.rect(x + 50, infoY + 2, 10, 10).stroke();
            doc.moveTo(x + 53, infoY + 2).lineTo(x + 53, infoY).stroke();
            doc.moveTo(x + 57, infoY + 2).lineTo(x + 57, infoY).stroke();
          } else {
            doc.rect(x + 50, infoY + 2, 10, 12).stroke();
            doc.moveTo(x + 53, infoY + 5).lineTo(x + 57, infoY + 5).stroke();
            doc.moveTo(x + 53, infoY + 8).lineTo(x + 57, infoY + 8).stroke();
          }
          
          doc.fillColor('#64748b').fontSize(7).font('Helvetica-Bold').text(title, x, infoY + 18, { width: 110, align: 'center' });
          doc.fillColor('#0f172a').fontSize(8).font('Helvetica-Bold').text(val, x, infoY + 28, { width: 110, align: 'center' });
          doc.restore();
        };

        drawInfoBlock('COMPLETION DATE', completionDate, 150, 'calendar');
        drawInfoBlock('ISSUE DATE', issueDate, 365, 'calendar');
        drawInfoBlock('CERTIFICATE NUMBER', certNo, 580, 'document');

        // 9. Bottom Section: Verification Card & Signature
        const bottomY = 435;
        const certId = `TIMS-2026-${String(enrollment.id).slice(0, 6).toUpperCase()}`;

        // Verification Card (Left)
        doc.save();
        doc.fillColor('#f8f5ed').roundedRect(50, bottomY, 220, 75, 4).fill();
        doc.strokeColor('#e2e8f0').lineWidth(0.5).roundedRect(50, bottomY, 220, 75, 4).stroke();
        
        // QR placeholder
        doc.rect(60, bottomY + 10, 55, 55).strokeColor('#cbd5e1').lineWidth(0.5).stroke();
        doc.fillColor('#94a3b8').fontSize(5).font('Helvetica-Bold').text('Scan to Verify', 60, bottomY + 48, { width: 55, align: 'center' });
        
        // Verification Details
        doc.fillColor('#0f172a').fontSize(8).font('Helvetica-Bold').text('Verification ID:', 125, bottomY + 15);
        doc.fillColor('#d97706').fontSize(8).font('Helvetica-Bold').text(certId, 125, bottomY + 28);
        doc.fillColor('#64748b').fontSize(6).font('Helvetica').text('Verify at: timsacademy.com/verify', 125, bottomY + 46);
        doc.restore();

        // Right side: Official Seal
        doc.save();
        doc.fillColor('#d97706').circle(width - 320, bottomY + 36, 24).fill();
        doc.strokeColor('#ffffff').lineWidth(1).circle(width - 320, bottomY + 36, 20).stroke();
        doc.fillColor('#ffffff').fontSize(5).font('Helvetica-Bold').text('OFFICIAL\nSEAL', width - 340, bottomY + 31, { width: 40, align: 'center' });
        doc.restore();

        // Right side: Signature Block
        doc.save();
        doc.strokeColor('#94a3b8').lineWidth(1).moveTo(width - 250, bottomY + 30).lineTo(width - 70, bottomY + 30).stroke();
        // Cursive Director Name placeholder
        doc.fillColor('#1e3b8a').fontSize(14).font('Times-Italic').text('Praveen Kumar', width - 250, bottomY + 12, { width: 180, align: 'center' });
        doc.fillColor('#0f172a').fontSize(9).font('Times-Bold').text('Praveen Kumar', width - 250, bottomY + 36, { width: 180, align: 'center' });
        doc.fillColor('#64748b').fontSize(8).font('Helvetica').text('Director, TIMS Academy', width - 250, bottomY + 48, { width: 180, align: 'center' });
        doc.restore();

        // 10. Footer Section
        doc.fillColor('#94a3b8').fontSize(7).font('Helvetica').text('This is a digitally generated certificate and does not require a physical signature.', 50, 545, { width: width - 100, align: 'center' });
        doc.text('Support: support@timsacademy.com   |   Website: www.timsacademy.com   |   © TIMS Academy', 50, 555, { width: width - 100, align: 'center' });

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}

module.exports = new StudentService();
