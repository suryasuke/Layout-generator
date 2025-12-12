
import axios from 'axios';

export const AddUser = (data) => {
  return axios.post('http://localhost:5000/users/register', data);
};


export const LoginUser = (data) => {
  return axios.post('http://localhost:5000/users/login', data); 
};


export const verifyUser = (payload) => axios.post('http://localhost:5000/users/verify', payload);

export const getUserDetails = (token) => {
  return axios.get('http://localhost:5000/users/details', { headers: { Authorization: `Bearer ${token}` }});
};

export const getUserValue = (id)=>{
return axios.get(`http://localhost:5000/users/${id}`);  
}

export const addShape = (shape) => axios.post('/shape', { shape });    