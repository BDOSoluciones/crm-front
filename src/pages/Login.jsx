import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Bubbles from '../components/Bubbles';
import MotivationalQuote from '../components/MotivationalQuote';
import logo from '../assets/BDO-ICON-WHITE.png';
import './Login.css';

const Login = () => {
  const [formData, setFormData] = useState({ user: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Lógica de login aquí
    navigate('/dashboard');
  };

  return (
    <div className="login-page">
      <Bubbles />
      <div className="login-container">
        <MotivationalQuote />
        
        <div className="login-panel">
          <div className="login-logo">
            <img src={logo} alt="Logo" className="login-logo" />
          </div>
          <h1 className="login-title">¡Bienvenido nuevamente!</h1>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="user">Usuario</label>
              <input 
                type="text" 
                id="user"
                value={formData.user}
                onChange={(e) => setFormData({...formData, user: e.target.value})}
                placeholder="Usuario" 
                required 
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Contraseña</label>
              <input 
                type="password" 
                id="password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="Password" 
                required 
              />
            </div> 
            <button type="submit" className="login-btn">Iniciar Sesión</button>
          </form>
          
          <div className="login-footer">
            <a href="#">¿Olvidaste tu contraseña?</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;