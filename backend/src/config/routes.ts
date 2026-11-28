import { Router } from 'express';
import authRouter from '../modules/auth/auth.routes';
import reviewRouter from '../modules/reviews/review.routes.js';

const apiRouter = Router();
apiRouter.use('/auth', authRouter);
apiRouter.use('/reviews', reviewRouter);
apiRouter.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'API is running',
  });
});

export default apiRouter;
