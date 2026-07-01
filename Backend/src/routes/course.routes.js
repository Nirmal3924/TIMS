const express = require('express');
const router = express.Router();
const courseController = require('../controllers/course.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// Public routes (no authentication required)
router.get('/', courseController.getAllCourses);

// Authenticated routes
router.get('/stats', authenticate, courseController.getCourseStats);
router.get('/select', authenticate, courseController.getCoursesForSelect);
router.get('/trainer/:trainerId', authenticate, courseController.getCoursesByTrainer);

// Parameterized routes (placed last)
router.get('/:id', courseController.getCourseById);

// Admin and HR routes
router.post('/', authenticate, authorize('ADMIN', 'HR'), courseController.createCourse);
router.put('/:id', authenticate, authorize('ADMIN', 'HR'), courseController.updateCourse);
router.patch('/:id', authenticate, authorize('ADMIN', 'HR'), courseController.updateCoursePartial);
router.delete('/:id', authenticate, authorize('ADMIN', 'HR'), courseController.deleteCourse);
router.delete('/:id/soft', authenticate, authorize('ADMIN', 'HR'), courseController.softDeleteCourse);

module.exports = router;
