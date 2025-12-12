import express from 'express';
import { db } from './db/db.js';
import userRoutes from './routes/userRoutes.js';  
import layoutrouters from './routes/layoutrouters.js';  
    
import cors from 'cors';  
const app = express();  

app.use(cors({
  origin: "http://localhost:3000", 
}));

try{
db.connect();
console.log('Database connected successfully'); 
}catch(err){
console.error('Database connection error', err);        
}

app.use(express.urlencoded({ extended: true }));    
app.use(express.json());    

app.use('/users' , userRoutes)
app.use('/shape', layoutrouters);

const PORT = 5000;  
app.use(express.json());

app.listen(PORT, () => {    
    console.log(`Server is running on port ${PORT}`);   
}); 