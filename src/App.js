import { BrowserRouter as BroweserrRouter, Routes, Route } from 'react-router-dom'; 
import './App.css';
import Navbar from './components/Navbar/Navbar.jsx';
import Home from './pages/Home/Home.jsx';     
import Login from './pages/Login/Login.jsx';
import Register from './pages/Register/Register.jsx';
import ClickSpark from './ui/ClickSpark.jsx';

function App() {

  return (
<ClickSpark
  sparkColor='#000000ff'
  sparkSize={10}
  sparkRadius={15}
  sparkCount={8}
  duration={400}
>
   <div className="App">
      <BroweserrRouter>
      <Navbar/> 
        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/Login" element={<Login/>} />  
          <Route path="/Register" element={<Register/>} />   
        </Routes>
      </BroweserrRouter>  
    </div>
</ClickSpark>
   
  );
}

export default App;
