const express = require('express');
const router = express.Router();
const trainerController = require('../controllers/trainer.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { validateBody } = require('../middleware/validate.middleware');
const { evaluateProjectSchema } = require('../validations/project.validation');

router.use(authenticate);

const {
  createTrainerSchema,
  updateTrainerSchema,
  updateTrainerProfileSchema
} = require('../validations/trainer.validation');
const uploadProfile = require('../config/multer.profile.config');

// Routes for trainer CRUD (Accessible by ADMIN and HR)
router.get('/', authorize('ADMIN', 'HR'), trainerController.getAllTrainers);
router.get('/profile', authorize('TRAINER'), trainerController.getTrainerProfile);
router.put('/profile', authorize('TRAINER'), validateBody(updateTrainerProfileSchema), trainerController.updateTrainerProfile);
router.post('/profile/photo', authorize('TRAINER'), uploadProfile.single('photo'), trainerController.updateTrainerProfilePhoto);

router.get('/:id', authorize('ADMIN', 'HR'), trainerController.getTrainerById);
router.post('/', authorize('ADMIN', 'HR'), validateBody(createTrainerSchema), trainerController.createTrainer);
router.put('/:id', authorize('ADMIN', 'HR'), validateBody(updateTrainerSchema), trainerController.updateTrainer);
router.patch('/:id', authorize('ADMIN', 'HR'), validateBody(updateTrainerSchema), trainerController.updateTrainer);
router.delete('/:id', authorize('ADMIN', 'HR'), trainerController.deleteTrainer);

// Trainer-specific routes (accessible by ADMIN and TRAINER)
router.get('/batches/:trainerId', authorize('ADMIN', 'TRAINER'), trainerController.getTrainerBatches);
router.get('/projects/:trainerId', authorize('ADMIN', 'TRAINER'), trainerController.getTrainerProjects);
router.post('/projects/evaluate', authorize('ADMIN', 'TRAINER'), validateBody(evaluateProjectSchema), trainerController.evaluateProject);
router.patch('/enrollments/:enrollmentId/grade', authorize('ADMIN', 'TRAINER'), trainerController.updateEnrollmentGrade);

module.exports = router;
