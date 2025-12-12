import React, { useState } from "react";
import { login } from "../../redux/userSlice.js";
import { useDispatch } from "react-redux";
import { LoginUser } from "../../API/user.js";   
import { useNavigate } from "react-router-dom";
import './Login.css'; 

function Login() {
  const [values, setValues] = useState({ email: "", password: "" });
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const result = await LoginUser(values);
      if (result) {
        dispatch(login(result.data));
        navigate("/");
      }
      setValues({ email: "", password: "" });
    } catch (error) {
      console.error(error);
      alert("Invalid credentials, please try again.");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>Welcome Back 👋</h2>
        <p className="login-subtext">Login to your account</p>

        <label>Email</label>
        <input
          type="email"
          name="email"
          value={values.email}
          onChange={handleChange}
          placeholder="Enter your email"
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          value={values.password}
          onChange={handleChange}
          placeholder="Enter your password"
          required
        />

        <button type="submit">Login</button>

        <p className="register-text">
          Don’t have an account?{" "}
          <span onClick={() => navigate("/register")} className="register-link">
            Register
          </span>
        </p>
      </form>
    </div>
  );
}

export default Login;
