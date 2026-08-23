import { Router } from 'express';
import { seedController } from '../controllers/seed.controller';

const router = Router();

router.post('/', (req, res) => seedController.seedDatabase(req, res));

export default router;
