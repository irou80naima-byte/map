import express from 'express';
import { register, login, me, logout } from '../controllers/authController.js';
import { getFlows, getFlowById, updateFlow, createFlow, deleteFlow } from '../controllers/flowsController.js';
import { getGroups, getGroupById, updateGroup, createGroup, deleteGroup } from '../controllers/groupsController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/logout', logout);
router.get('/auth/me', requireAuth, me);

// Public read-only access is used by the app's existing share links.
router.get('/flows/:id', getFlowById);

// All workspace data and every write operation are tied to the signed-in user.
router.use(requireAuth);
router.get('/flows', getFlows);
router.post('/flows', createFlow);
router.put('/flows/:id', updateFlow);
router.delete('/flows/:id', deleteFlow);
router.get('/groups', getGroups);
router.get('/groups/:id', getGroupById);
router.post('/groups', createGroup);
router.put('/groups/:id', updateGroup);
router.delete('/groups/:id', deleteGroup);

export default router;
