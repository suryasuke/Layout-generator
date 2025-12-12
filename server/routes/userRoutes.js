import express from 'express';  
import { AddUser,getUservalue, Login , verifyUser } from '../controllers/userControllers.js';


const router = express.Router();

router.post('/register', AddUser)
router.post('/verify', verifyUser)
router.get('/:id', getUservalue)  
router.post('/login', Login)   

export default router;  