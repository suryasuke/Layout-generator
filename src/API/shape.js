import axios from 'axios';    

export const addShape = (shape , id) => {   
console.log('Adding shape:', shape, id);    
return axios.post('http://localhost:5000/shape/add', { shape , id});        
}


export const deleteshape = (userId, index) => {
  return axios.delete('http://localhost:5000/shape/delete', {
    data: { id: userId, shape: index }
  });
};

export const UpdateShape = (shapes, id) => {  
  console.log('Updating shapes:', shapes, id);    
  return axios.put('http://localhost:5000/shape/update', { shapes, id }); 
}

export const getUserValue = (userId) => axios.get(`http://localhost:5000/shape/get/${userId}`);
