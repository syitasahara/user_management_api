import express from 'express';
import { getUsers, getUserById, updateUser, deleteUser } from '../controllers/userController.js';
import { verifyToken, onlyOwnerOrAdmin } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.get('/', verifyToken, getUsers);
router.get('/:id', verifyToken, getUserById);
router.put('/:id', verifyToken, onlyOwnerOrAdmin, upload.single('avatar'), updateUser);
router.delete('/:id', verifyToken, onlyOwnerOrAdmin, deleteUser);

export default router;
