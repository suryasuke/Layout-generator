import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { login } from '../../redux/userSlice.js';
import './Register.css';
import { useNavigate } from 'react-router-dom';
import { AddUser } from '../../API/user.js';

function Register() {
  const dispatch = useDispatch();
  const storedUser = useSelector((state) => state.user.user);
  console.log('storedUser ->', storedUser ? storedUser : '');

  const [values, setValues] = useState({
    username: '',
    email: '',
    password: '',
  });

  useEffect(() => {
  console.log('storedUser full ->', storedUser);
  if (storedUser) {
    setValues(storedUser);
  }
}, [storedUser]);

  const navigate = useNavigate();

  useEffect(() => {
    if (storedUser) {
      
      setValues({
        username: storedUser.username || '',
        email: storedUser.email || '',
        password: storedUser.password || '',
      });
    }
  }, [storedUser]);

  const RegisterUser = async (e) => {
    e.preventDefault();

   
    console.log('Register payload ->', values);

    try {
      
      const payload = {
        username: values.username,
        email: values.email,
        password: values.password,
      };

      const result = await AddUser(payload);
      console.log(result, "in the register page");
      
      if (result) {
       
        console.log('API returned ->', result.data);
        dispatch(login(result.data));
        navigate('/');
      }

      setValues({
        username: '',
        email: '',
        password: '',
      });

    } catch (error) {
      console.error(error);
      alert("Server error");
    }
  };

  const handlechange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="register-container">
      <form onSubmit={RegisterUser} className="register-form">
        <h2>Register</h2>
        
        <input 
          name="username" 
          onChange={handlechange} 
          value={values.username} 
          placeholder="Name" 
          className="register-input" 
        />
        
        <input 
          name="email" 
          onChange={handlechange} 
          value={values.email} 
          placeholder="Email" 
          className="register-input" 
          type="email" 
        />
        
        <input 
          name="password" 
          onChange={handlechange} 
          value={values.password} 
          placeholder="Password" 
          className="register-input" 
          type="password" 
        />

        <button type="submit" className="register-button">Register</button>
        <button type="button" className="register-button" onClick={()=>navigate('/login')}>Go to login</button>
      </form>
    </div>
  );
}

export default Register;
