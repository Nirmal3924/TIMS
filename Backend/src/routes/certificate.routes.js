const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth.middleware');

const pending = (action) => (req, res) =>
  res.status(501).json({
    success: false,
    message: `Certificate endpoint "${action}" is pending controller implementation.`,
    type: 'MODULE_NOT_IMPLEMENTED',
  });

router.use(authenticate);
router.use(authorize('ADMIN', 'TRAINER'));

router.get('/', pending('list'));
router.get('/:id', pending('getById'));
router.post('/', authorize('ADMIN'), pending('issue'));
router.patch('/:id', authorize('ADMIN'), pending('update'));
router.delete('/:id', authorize('ADMIN'), pending('revoke'));

module.exports = router;
