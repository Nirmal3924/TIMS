const reportRepository = require('../repositories/report.repository');

const buildFilters = (query = {}) => ({
  search: query.search,
  status: query.status,
  course: query.course,
  batch: query.batch,
  trainerId: query.trainerId,
  studentId: query.studentId,
  feeType: query.feeType,
  courseId: query.courseId,
  startDate: query.startDate || query.from,
  endDate: query.endDate || query.to,
});

const sendAnalytics = (res, message, data, filters) => {
  res.status(200).json({
    success: true,
    message,
    data,
    meta: {
      filters: reportRepository.normalizeFilters(filters),
      generatedAt: new Date().toISOString(),
    },
  });
};

class ReportController {
  async getDashboardSummary(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const data = await reportRepository.getDashboardSummary(filters);
      sendAnalytics(res, 'Dashboard summary retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getOperationalSummary(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const data = await reportRepository.getOperationalSummary(filters);
      sendAnalytics(res, 'Operational report retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getStudentAnalytics(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const data = await reportRepository.getStudentSummary(filters);
      sendAnalytics(res, 'Student analytics retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getStudentAdmissionTrend(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const months = Number(req.query.months) || 12;
      const data = await reportRepository.getStudentTrend(filters, months);
      sendAnalytics(res, 'Student admission trend retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getFeeAnalytics(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const data = await reportRepository.getFeeSummary(filters);
      sendAnalytics(res, 'Fee analytics retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getFeeAgingAnalytics(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const data = await reportRepository.getFeeAgingReport(filters);
      sendAnalytics(res, 'Fee aging report retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getRevenueTrend(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const months = Number(req.query.months) || 12;
      const data = await reportRepository.getRevenueTrend(filters, months);
      sendAnalytics(res, 'Revenue trend retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getAttendanceAnalytics(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const data = await reportRepository.getAttendanceSummary(filters);
      sendAnalytics(res, 'Attendance analytics retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getAttendanceByBatchAnalytics(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const data = await reportRepository.getAttendanceByBatch(filters);
      sendAnalytics(res, 'Batch attendance analytics retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getProjectAnalytics(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const data = await reportRepository.getProjectSummary(filters);
      sendAnalytics(res, 'Project analytics retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getProjectEvaluationAnalytics(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const data = await reportRepository.getProjectEvaluationSummary(filters);
      sendAnalytics(res, 'Project evaluation analytics retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getCertificateAnalytics(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const data = await reportRepository.getCertificateSummary(filters);
      sendAnalytics(res, 'Certificate analytics retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getTopCoursesByEnrollment(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const limit = Number(req.query.limit) || 10;
      const data = await reportRepository.getTopCoursesByEnrollment(limit);
      sendAnalytics(res, 'Top courses by enrollment retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getBatchPerformance(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const data = await reportRepository.getBatchPerformance(filters);
      sendAnalytics(res, 'Batch performance report retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  // ============================================
  // ANALYTICAL TRACKING CONTROLLERS
  // ============================================

  async getStudentPerformanceTracker(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      if (req.params.studentId) {
        filters.studentId = req.params.studentId;
      }
      const data = await reportRepository.getStudentPerformanceTracker(filters);
      sendAnalytics(res, 'Student performance tracker retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getCourseCompletionAnalytics(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const data = await reportRepository.getCourseCompletionAnalytics(filters);
      sendAnalytics(res, 'Course completion analytics retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getTrainerEfficiencyReport(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      if (req.params.trainerId) {
        filters.trainerId = req.params.trainerId;
      }
      const data = await reportRepository.getTrainerEfficiencyReport(filters);
      sendAnalytics(res, 'Trainer efficiency report retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }

  async getRealTimeAttendanceTracker(req, res, next) {
    try {
      const date = req.query.date || new Date();
      const data = await reportRepository.getRealTimeAttendanceTracker(date);
      sendAnalytics(res, 'Real-time attendance tracker retrieved', data, {});
    } catch (error) {
      next(error);
    }
  }

  async getFeeCollectionForecast(req, res, next) {
    try {
      const filters = buildFilters(req.query);
      const data = await reportRepository.getFeeCollectionForecast(filters);
      sendAnalytics(res, 'Fee collection forecast retrieved', data, filters);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ReportController();
