import express from 'express';  
import { addshape , deleteShape , updateShape} from '../controllers/layoutcontrollers.js'; 
import { getShapesForUser } from '../controllers/layoutcontrollers.js'; 


const router = express.Router();    


router.post('/add', addshape);
router.get('/shape/get/:id', getShapesForUser);
router.delete('/delete', deleteShape);
router.put('/update', updateShape);


export default router;  