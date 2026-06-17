const express = require('express');
const router = express.Router();
const courseController = require('../controllers/course.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.use(authenticate);

// Public or authenticated routes
router.get('/', courseController.getAllCourses);
router.get('/stats', courseController.getCourseStats);
router.get('/select', courseController.getCoursesForSelect);
router.get('/trainer/:trainerId', courseController.getCoursesByTrainer);
router.get('/:id', courseController.getCourseById);

// Admin-only routes
router.post('/', authorize('ADMIN'), courseController.createCourse);
router.put('/:id', authorize('ADMIN'), courseController.updateCourse);
router.patch('/:id', authorize('ADMIN'), courseController.updateCoursePartial);
router.delete('/:id', authorize('ADMIN'), courseController.deleteCourse);
router.delete('/:id/soft', authorize('ADMIN'), courseController.softDeleteCourse);

module.exports = router;
