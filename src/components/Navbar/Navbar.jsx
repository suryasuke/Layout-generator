import React from 'react';
import './Navbar.css';
import logo from '../../assets/logo-bacus.png';
import HomeIcon from '@mui/icons-material/Home';
import Person2Icon from '@mui/icons-material/Person2';
import LogoutIcon from '@mui/icons-material/Logout';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../redux/userSlice.js';
import { useNavigate } from 'react-router-dom';

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const auth = useSelector((state) => state.user);
  const currentUser = auth?.user?.user;   
 

  const handleLogout = () => {
    dispatch(logout());      
    localStorage.removeItem("user"); 
    navigate('/login');           
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <img src={logo} alt="Bacus Logo" className="navbar-logo" />
        <span className="navbar-company">Layout Generator</span>
      </div>

      {currentUser ? (
        <div className="navbar-links">
          <span className="nav-item">
            Welcome, <strong>{currentUser.username}</strong>
          </span>

          <button className="nav-item logout-btn" onClick={handleLogout}>
            <LogoutIcon className="nav-icon" />
            Logout
          </button>
        </div>
      ) : (
        <div className="navbar-links">
          <a href="/" className="nav-item">
            <HomeIcon className="nav-icon" />
            Dashboard
          </a>

          <a href="/login" className="nav-item">
            <Person2Icon className="nav-icon" />
            Login/Register
          </a>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
