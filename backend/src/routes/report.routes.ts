import { Router } from 'express';
import { reportController } from '../controllers/report.controller';
import { matchController } from '../controllers/match.controller';

const router = Router();

router.post('/', (req, res) => reportController.create(req, res));
router.get('/', (req, res) => reportController.list(req, res));
router.get('/:id', (req, res) => reportController.getById(req, res));
router.patch('/:id/status', (req, res) => reportController.updateStatus(req, res));
router.get('/:id/matches', (req, res) => matchController.getMatchesForReport(req, res));

export default router;
