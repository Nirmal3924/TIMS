const projectService = require('../services/project.service');
const AppError = require('../utils/AppError');

class ProjectController {
  // ============================================
  // STATISTICS & ANALYTICS
  // ============================================

  // Get project statistics
  async getProjectStats(req, res, next) {
    try {
      const result = await projectService.getProjectStats();
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Get projects by course statistics
  async getProjectsByCourseStats(req, res, next) {
    try {
      const result = await projectService.getProjectsByCourseStats();
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Get submission trend
  async getSubmissionTrend(req, res, next) {
    try {
      const { months = 12 } = req.query;
      const result = await projectService.getSubmissionTrend(parseInt(months));
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Get average marks by course
  async getAverageMarksByCourse(req, res, next) {
    try {
      const result = await projectService.getAverageMarksByCourse();
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Get top performing students
  async getTopPerformingStudents(req, res, next) {
    try {
      const { limit = 10 } = req.query;
      const result = await projectService.getTopPerformingStudents(parseInt(limit));
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Get student project statistics
  async getStudentProjectStats(req, res, next) {
    try {
      const { studentId } = req.params;
      const result = await projectService.getStudentProjectStats(studentId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Get projects requiring evaluation
  async getProjectsRequiringEvaluation(req, res, next) {
    try {
      const result = await projectService.getProjectsRequiringEvaluation();
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // READ OPERATIONS
  // ============================================

  // Get all projects
  async getAllProjects(req, res, next) {
    try {
      const { page = 1, limit = 10, search = '', status = 'All', courseId = '', studentId = '' } = req.query;
      const result = await projectService.getAllProjects(
        page,
        limit,
        search,
        status,
        courseId,
        studentId
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Advanced search
  async advancedSearch(req, res, next) {
    try {
      const result = await projectService.advancedSearch(req.query);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Get pending projects
  async getPendingProjects(req, res, next) {
    try {
      const result = await projectService.getPendingProjects();
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Get evaluated projects
  async getEvaluatedProjects(req, res, next) {
    try {
      const result = await projectService.getEvaluatedProjects();
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Get projects by student
  async getProjectsByStudent(req, res, next) {
    try {
      const { studentId } = req.params;
      const result = await projectService.getProjectsByStudent(studentId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Get projects by course
  async getProjectsByCourse(req, res, next) {
    try {
      const { courseId } = req.params;
      const result = await projectService.getProjectsByCourse(courseId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Get projects by status
  async getProjectsByStatus(req, res, next) {
    try {
      const { status } = req.params;
      const result = await projectService.getProjectsByStatus(status);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Get projects by date range
  async getProjectsByDateRange(req, res, next) {
    try {
      const result = await projectService.getProjectsByDateRange(
        req.query.startDate,
        req.query.endDate
      );
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Get project by ID
  async getProjectById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await projectService.getProjectById(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // CREATE OPERATIONS
  // ============================================

  // Create new project
  async createProject(req, res, next) {
    try {
      const result = await projectService.createProject(req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Bulk create projects
  async bulkCreateProjects(req, res, next) {
    try {
      const result = await projectService.bulkCreateProjects(req.body.projectsData || []);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // UPDATE OPERATIONS
  // ============================================

  // Update project
  async updateProject(req, res, next) {
    try {
      const { id } = req.params;
      const result = await projectService.updateProject(id, req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Update project partially
  async updateProjectPartial(req, res, next) {
    try {
      const { id } = req.params;
      const result = await projectService.updateProject(id, req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Update project status
  async updateProjectStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const result = await projectService.updateProjectStatus(id, status);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Evaluate project
  async evaluateProject(req, res, next) {
    try {
      const { id } = req.params;
      const { marks, feedback } = req.body;
      const evaluatedBy = req.user?.id;
      const result = await projectService.evaluateProject(id, marks, feedback, evaluatedBy);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Update project URLs
  async updateProjectUrls(req, res, next) {
    try {
      const { id } = req.params;
      const { githubUrl, liveUrl } = req.body;
      const result = await projectService.updateProjectUrls(id, githubUrl, liveUrl);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Bulk update status
  async bulkUpdateStatus(req, res, next) {
    try {
      const { ids, status } = req.body;
      const result = await projectService.bulkUpdateStatus(ids, status);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // DELETE OPERATIONS
  // ============================================

  // Delete project
  async deleteProject(req, res, next) {
    try {
      const { id } = req.params;
      const result = await projectService.deleteProject(id);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Bulk delete projects
  async bulkDeleteProjects(req, res, next) {
    try {
      const { ids } = req.body;
      const result = await projectService.bulkDeleteProjects(ids);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // VALIDATION
  // ============================================

  // Validate project title
  async validateProjectTitle(req, res, next) {
    try {
      const { title } = req.params;
      const { studentId } = req.query;
      const result = await projectService.validateProjectTitle(title, studentId);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // EXPORT
  // ============================================

  // Export as CSV
  async exportCSV(req, res, next) {
    try {
      const result = await projectService.exportCSV(req.query);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Export as Excel
  async exportExcel(req, res, next) {
    try {
      const result = await projectService.exportExcel(req.query);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // Export as PDF
  async exportPDF(req, res, next) {
    try {
      const result = await projectService.exportPDF(req.query);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProjectController();
