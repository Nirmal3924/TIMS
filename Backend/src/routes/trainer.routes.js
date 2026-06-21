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

// My Students operations (accessible by ADMIN and TRAINER)
router.get('/:trainerId/students', authorize('ADMIN', 'TRAINER'), trainerController.getTrainerStudents);
router.get('/:trainerId/students/:studentId', authorize('ADMIN', 'TRAINER'), trainerController.getTrainerStudentProfile);
router.post('/:trainerId/students/:studentId/notes', authorize('ADMIN', 'TRAINER'), trainerController.addStudentNote);
router.delete('/:trainerId/students/:studentId/notes/:noteId', authorize('ADMIN', 'TRAINER'), trainerController.deleteStudentNote);
router.get('/:trainerId/students/:studentId/export/:format', authorize('ADMIN', 'TRAINER'), trainerController.exportStudentReport);

// My Batch operations (accessible by ADMIN and TRAINER)
router.get('/:trainerId/batches/:batchId/details', authorize('ADMIN', 'TRAINER'), trainerController.getTrainerBatchDetails);
router.get('/:trainerId/batches/:batchId/notes', authorize('ADMIN', 'TRAINER'), trainerController.getBatchNotes);
router.post('/:trainerId/batches/:batchId/notes', authorize('ADMIN', 'TRAINER'), trainerController.addBatchNote);
router.delete('/:trainerId/batches/:batchId/notes/:noteId', authorize('ADMIN', 'TRAINER'), trainerController.deleteBatchNote);

module.exports = router;
