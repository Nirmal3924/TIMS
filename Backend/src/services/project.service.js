const projectRepository = require('../repositories/project.repository');
const AppError = require('../utils/AppError');

class ProjectService {
  // ============================================
  // READ OPERATIONS
  // ============================================

  // Get all projects with pagination and filters
  async getAllProjects(page, limit, search, status, courseId, studentId) {
    try {
      const result = await projectRepository.getAllProjects(
        parseInt(page),
        parseInt(limit),
        search,
        status,
        courseId,
        studentId
      );

      return {
        success: true,
        data: result.projects,
        pagination: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
      };
    } catch (error) {
      throw new AppError('Failed to fetch projects', 500);
    }
  }

  // Get project by ID
  async getProjectById(id) {
    try {
      const project = await projectRepository.getProjectById(id);

      if (!project) {
        throw new AppError('Project not found', 404);
      }

      return {
        success: true,
        data: project,
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to fetch project', 500);
    }
  }

  // Get projects by student
  async getProjectsByStudent(studentId) {
    try {
      const projects = await projectRepository.getProjectsByStudent(studentId);

      return {
        success: true,
        data: projects,
      };
    } catch (error) {
      throw new AppError('Failed to fetch projects', 500);
    }
  }

  // Get projects by course
  async getProjectsByCourse(courseId) {
    try {
      const projects = await projectRepository.getProjectsByCourse(courseId);

      return {
        success: true,
        data: projects,
      };
    } catch (error) {
      throw new AppError('Failed to fetch projects', 500);
    }
  }

  // Get pending projects
  async getPendingProjects() {
    try {
      const projects = await projectRepository.getPendingProjects();

      return {
        success: true,
        data: projects,
      };
    } catch (error) {
      throw new AppError('Failed to fetch pending projects', 500);
    }
  }

  // Get evaluated projects
  async getEvaluatedProjects() {
    try {
      const projects = await projectRepository.getEvaluatedProjects();

      return {
        success: true,
        data: projects,
      };
    } catch (error) {
      throw new AppError('Failed to fetch evaluated projects', 500);
    }
  }

  // Advanced search
  async advancedSearch(filters) {
    try {
      const projects = await projectRepository.advancedSearch(filters);

      return {
        success: true,
        data: projects,
      };
    } catch (error) {
      throw new AppError('Failed to search projects', 500);
    }
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create new project
  async createProject(projectData) {
    try {
      // Check if project title already exists for this student
      if (projectData.title && projectData.studentId) {
        const exists = await projectRepository.existsByTitle(
          projectData.title,
          projectData.studentId
        );

        if (exists) {
          throw new AppError('Project with this title already exists', 400);
        }
      }

      const project = await projectRepository.createProject(projectData);

      return {
        success: true,
        data: project,
        message: 'Project created successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to create project', 500);
    }
  }

  // Bulk create projects
  async bulkCreateProjects(projectsData) {
    try {
      const result = await projectRepository.bulkCreateProjects(projectsData);

      return {
        success: true,
        data: result,
        message: 'Projects created successfully',
      };
    } catch (error) {
      throw new AppError('Failed to bulk create projects', 500);
    }
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update project
  async updateProject(id, updateData) {
    try {
      // Check if project exists
      const existingProject = await projectRepository.getProjectById(id);

      if (!existingProject) {
        throw new AppError('Project not found', 404);
      }

      const project = await projectRepository.updateProject(id, updateData);

      return {
        success: true,
        data: project,
        message: 'Project updated successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update project', 500);
    }
  }

  // Update project status
  async updateProjectStatus(id, status) {
    try {
      const existingProject = await projectRepository.getProjectById(id);

      if (!existingProject) {
        throw new AppError('Project not found', 404);
      }

      const project = await projectRepository.updateProjectStatus(id, status);

      return {
        success: true,
        data: project,
        message: 'Project status updated successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update project status', 500);
    }
  }

  // Evaluate project
  async evaluateProject(id, marks, feedback, evaluatedBy) {
    try {
      const existingProject = await projectRepository.getProjectById(id);

      if (!existingProject) {
        throw new AppError('Project not found', 404);
      }

      const project = await projectRepository.evaluateProject(
        id,
        marks,
        feedback,
        evaluatedBy
      );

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

  // Update project URLs
  async updateProjectUrls(id, githubUrl, liveUrl) {
    try {
      const existingProject = await projectRepository.getProjectById(id);

      if (!existingProject) {
        throw new AppError('Project not found', 404);
      }

      const project = await projectRepository.updateProjectUrls(
        id,
        githubUrl,
        liveUrl
      );

      return {
        success: true,
        data: project,
        message: 'Project URLs updated successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to update project URLs', 500);
    }
  }

  // Bulk update status
  async bulkUpdateStatus(ids, status) {
    try {
      const result = await projectRepository.bulkUpdateStatus(ids, status);

      return {
        success: true,
        data: result,
        message: 'Project statuses updated successfully',
      };
    } catch (error) {
      throw new AppError('Failed to bulk update project statuses', 500);
    }
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete project
  async deleteProject(id) {
    try {
      const existingProject = await projectRepository.getProjectById(id);

      if (!existingProject) {
        throw new AppError('Project not found', 404);
      }

      await projectRepository.deleteProject(id);

      return {
        success: true,
        message: 'Project deleted successfully',
      };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Failed to delete project', 500);
    }
  }

  // Bulk delete projects
  async bulkDeleteProjects(ids) {
    try {
      await projectRepository.bulkDeleteProjects(ids);

      return {
        success: true,
        message: 'Projects deleted successfully',
      };
    } catch (error) {
      throw new AppError('Failed to bulk delete projects', 500);
    }
  }

  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Get project statistics
  async getProjectStats() {
    try {
      const stats = await projectRepository.getProjectStats();

      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      throw new AppError('Failed to fetch project statistics', 500);
    }
  }

  // Get projects by course statistics
  async getProjectsByCourseStats() {
    try {
      const stats = await projectRepository.getProjectsByCourseStats();

      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      throw new AppError('Failed to fetch project statistics', 500);
    }
  }

  // Get submission trend
  async getSubmissionTrend(months) {
    try {
      const trend = await projectRepository.getSubmissionTrend(months);

      return {
        success: true,
        data: trend,
      };
    } catch (error) {
      throw new AppError('Failed to fetch submission trend', 500);
    }
  }

  // Get average marks by course
  async getAverageMarksByCourse() {
    try {
      const data = await projectRepository.getAverageMarksByCourse();

      return {
        success: true,
        data: data,
      };
    } catch (error) {
      throw new AppError('Failed to fetch average marks', 500);
    }
  }

  // Get top performing students
  async getTopPerformingStudents(limit) {
    try {
      const students = await projectRepository.getTopPerformingStudents(limit);

      return {
        success: true,
        data: students,
      };
    } catch (error) {
      throw new AppError('Failed to fetch top students', 500);
    }
  }

  // Get student project statistics
  async getStudentProjectStats(studentId) {
    try {
      const stats = await projectRepository.getStudentProjectStats(studentId);

      return {
        success: true,
        data: stats,
      };
    } catch (error) {
      throw new AppError('Failed to fetch student statistics', 500);
    }
  }

  // Get projects requiring evaluation
  async getProjectsRequiringEvaluation() {
    try {
      const projects = await projectRepository.getProjectsRequiringEvaluation();

      return {
        success: true,
        data: projects,
      };
    } catch (error) {
      throw new AppError('Failed to fetch projects', 500);
    }
  }

  // Validate project title
  async validateProjectTitle(title, studentId) {
    try {
      const exists = await projectRepository.existsByTitle(title, studentId);

      return {
        success: true,
        data: { exists },
      };
    } catch (error) {
      throw new AppError('Failed to validate project title', 500);
    }
  }

  // ============================================
  // EXPORT FUNCTIONS (PLACEHOLDERS)
  // ============================================

  async exportCSV(filters) {
    try {
      // This is a placeholder - actual implementation would generate CSV
      const projects = await projectRepository.advancedSearch(filters);

      return {
        success: true,
        data: projects,
        message: 'CSV export functionality coming soon',
      };
    } catch (error) {
      throw new AppError('Failed to export CSV', 500);
    }
  }

  async exportExcel(filters) {
    try {
      const projects = await projectRepository.advancedSearch(filters);

      return {
        success: true,
        data: projects,
        message: 'Excel export functionality coming soon',
      };
    } catch (error) {
      throw new AppError('Failed to export Excel', 500);
    }
  }

  async exportPDF(filters) {
    try {
      const projects = await projectRepository.advancedSearch(filters);

      return {
        success: true,
        data: projects,
        message: 'PDF export functionality coming soon',
      };
    } catch (error) {
      throw new AppError('Failed to export PDF', 500);
    }
  }

  downloadFile(blob, filename) {
    // This is a placeholder - would be used client-side
    return { success: true, message: 'File download coming soon' };
  }
}

module.exports = new ProjectService();
