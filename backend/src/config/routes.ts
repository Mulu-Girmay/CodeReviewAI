import { Router } from 'express';
import auditRouter from '../modules/audit/audit.routes.js';
import authRouter from '../modules/auth/auth.routes.js';
import reviewRouter from '../modules/reviews/review.routes.js';
import userRouter from '../modules/users/user.routes.js';

const apiRouter = Router();
apiRouter.use('/auth', authRouter);
apiRouter.use('/reviews', reviewRouter);
apiRouter.use('/users', userRouter);
apiRouter.use('/audit-logs', auditRouter);
apiRouter.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'API is running',
  });
});

export default apiRouter;
