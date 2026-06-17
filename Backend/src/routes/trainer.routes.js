const express = require('express');
const router = express.Router();
const trainerController = require('../controllers/trainer.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const { validateBody } = require('../middleware/validate.middleware');
const { evaluateProjectSchema } = require('../validations/project.validation');

router.use(authenticate);

// Admin-only routes for trainer CRUD
const pending = (action) => (req, res) =>
  res.status(501).json({
    success: false,
    message: `Trainer endpoint "${action}" is pending controller implementation.`,
    type: 'MODULE_NOT_IMPLEMENTED',
  });

router.get('/', authorize('ADMIN'), pending('list'));
router.get('/:id', authorize('ADMIN'), pending('getById'));
router.post('/', authorize('ADMIN'), pending('create'));
router.put('/:id', authorize('ADMIN'), pending('update'));
router.patch('/:id', authorize('ADMIN'), pending('patch'));
router.delete('/:id', authorize('ADMIN'), pending('delete'));

// Trainer-specific routes (accessible by ADMIN and TRAINER)
router.get('/batches/:trainerId', authorize('ADMIN', 'TRAINER'), trainerController.getTrainerBatches);
router.get('/projects/:trainerId', authorize('ADMIN', 'TRAINER'), trainerController.getTrainerProjects);
router.post('/projects/evaluate', authorize('ADMIN', 'TRAINER'), validateBody(evaluateProjectSchema), trainerController.evaluateProject);

module.exports = router;
