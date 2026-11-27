import { Router } from 'express';
import { authenticate } from '../../../src/middleware/authenticate.js';
import { authorize } from '../../../src/middleware/authorize.js';

const router = Router();

router.get('/developer', authenticate, authorize('DEVELOPER'), (req, res) => {
  res.status(200).json({
    message: 'Developer access granted',
    user: req.user,
  });
});

router.get('/administrator', authenticate, authorize('ADMINISTRATOR'), (req, res) => {
  res.status(200).json({
    message: 'Administrator access granted',
    user: req.user,
  });
});

export default router;
