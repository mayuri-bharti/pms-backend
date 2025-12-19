import express from 'express';
import { createUserController, getUsersController,updateUserController } from '../controllres/userController.js';

const router = express.Router();

router.post('/', createUserController);
router.get('/', getUsersController);
router.put('/:id', updateUserController);


export default router;
