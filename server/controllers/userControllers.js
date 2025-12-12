import { db } from "../db/db.js";
import bcrypt from 'bcrypt';  
import jwt from 'jsonwebtoken'; 

const AddUser = async (req, res) => {
  console.log('Received user data (keys only):', Object.keys(req.body));

  if (!req.body || !req.body.username || !req.body.email || !req.body.password) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const hashedPassword = await bcrypt.hash(String(req.body.password), 10);

    
    const response = await db.query(
      'INSERT INTO users (username, email, password) VALUES ($1, $2, $3) RETURNING *',
      [req.body.username, req.body.email, hashedPassword]
    );

    console.log('PG response object:', {
      rowCount: response.rowCount,
      rows: response.rows,
    });

    if (!response || response.rowCount === 0) {
      
      return res.status(500).json({
        error: 'Insert returned no rows',
        details: 'rowCount === 0'
      });
    }

    const user = response.rows[0];
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '1h' }
    );

    console.log('User added successfully:', { id: user.id, username: user.username });
    return res.status(201).json({ message: 'User added successfully', user, token });
  } catch (error) {
    console.error('AddUser catch error ->', {
      message: error.message,
      code: error.code,      
      detail: error.detail,   
      stack: error.stack?.split('\n').slice(0,3).join('\n')
    });
    return res.status(500).json({ error: 'Error adding user', details: error.message });
  }
};


const verifyUser = async (req, res) => {    
    const { token } = req.body; 
    try {   
        const decoded = jwt.verify(token, process.env.JWT_SECRET);   
        console.log("current user" , decoded);   
        res.status(200).json({ valid: true, decoded }); 
    } catch (err) { 
        res.status(401).json({ valid: false, error: 'Invalid token'});     
    }   
};  

const getUservalue = async (req, res) => {  
    const { id } = req.params;  
    console.log('Fetching layouts for user ID:', id);       
    try {   
        const response = await db.query(    
            'SELECT * FROM layouts WHERE user_id = $1',     
            [id]    
        );
        console.log('PG response object for fetching user layouts:', {      
            rowCount: response.rowCount,    
            rows: response.rows,    
        });   
        return res.status(200).json({ layouts: response.rows[0] });    
    }               catch (error) {     
        console.error('Error fetching user layouts:', { 
            message: error.message, 
            code: error.code,       
            detail: error.detail,   
            stack: error.stack?.split('\n').slice(0,3).join('\n')   
        }); 
        return res.status(500).json({ error: 'Error fetching user layouts', details: error.message });          
    }   
};  




const Login = async (req, res) => { 
    const { email, password } = req.body;  
    console.log(req.body)  
    console.log('Login attempt for username/email:', email);     
    try {   

        const response = await db.query(    
            'SELECT * FROM users WHERE username = $1 OR email = $1',    
            [email]  
        );  
        const user = response.rows[0];  
        if (!user) {    
            return res.status(401).json({ error: 'Invalid username or password' });     
        }   
        const isPasswordValid = await bcrypt.compare(password, user.password);  
        if (!isPasswordValid) { 
            return res.status(401).json({ error: 'Invalid username or password' }); 
        }   

        const token = jwt.sign( 
            { userId: user.id, username: user.username },   
            process.env.JWT_SECRET, 
            { expiresIn: '1h' } 
        );  
        res.status(200).json({ message: 'Login successful', token , user});   
    } catch (error) {   
        res.status(500).json({ error: 'Error logging in user', details: error.message });   
    }   
};  

export { AddUser , Login,verifyUser ,getUservalue}; 
