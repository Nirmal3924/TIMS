const express = require('express');
const router = express.Router();
const trainerController = require('../controllers/trainer.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { validateBody } = require('../middleware/validate.middleware');
const { evaluateProjectSchema } = require('../validations/project.validation');

router.use(authenticate);

const { createTrainerSchema, updateTrainerSchema } = require('../validations/trainer.validation');

// Routes for trainer CRUD (Accessible by ADMIN and HR)
router.get('/', authorize('ADMIN', 'HR'), trainerController.getAllTrainers);
router.get('/:id', authorize('ADMIN', 'HR'), trainerController.getTrainerById);
router.post('/', authorize('ADMIN', 'HR'), validateBody(createTrainerSchema), trainerController.createTrainer);
router.put('/:id', authorize('ADMIN', 'HR'), validateBody(updateTrainerSchema), trainerController.updateTrainer);
router.patch('/:id', authorize('ADMIN', 'HR'), validateBody(updateTrainerSchema), trainerController.updateTrainer);
router.delete('/:id', authorize('ADMIN', 'HR'), trainerController.deleteTrainer);

// Trainer-specific routes (accessible by ADMIN and TRAINER)
router.get('/batches/:trainerId', authorize('ADMIN', 'TRAINER'), trainerController.getTrainerBatches);
router.get('/projects/:trainerId', authorize('ADMIN', 'TRAINER'), trainerController.getTrainerProjects);
router.post('/projects/evaluate', authorize('ADMIN', 'TRAINER'), validateBody(evaluateProjectSchema), trainerController.evaluateProject);

module.exports = router;
