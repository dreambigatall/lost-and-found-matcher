import { Router } from 'express';
import { matchController } from '../controllers/match.controller';

const router = Router();

router.get('/', (req, res) => matchController.getGlobalMatches(req, res));

export default router;
