import { useEffect, useMemo, useState } from 'react';
import { AiOutlineSun, AiOutlineHome, AiOutlineForm, AiOutlineSolution, AiOutlineStock, AiOutlineSetting, AiOutlineMore } from 'react-icons/ai';
import { FiMoon } from 'react-icons/fi';
import Sidebar from '../components/Sidebar';
import ChatPanel from '../components/ChatPanel';
import AppointmentForm from '../components/AppointmentForm';
import logoLight from '../assets/bdo-black.png';
import logoDark from '../assets/bdo-white.png';
import './Dashboard.css';

export default function Dashboard() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [chatCollapsed, setChatCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [dateStr, setDateStr] = useState('');
  const [timeStr, setTimeStr] = useState('');

  const topBarStyle = useMemo(() => {

    return { position: 'fixed', left: 0, right: 0, top: 0 };
  }, []);

  useEffect(() => {
    const fmt = () => {
      const now = new Date();
      const d = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const t = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      setDateStr(d);
      setTimeStr(t);
    };
    fmt();
    const id = setInterval(fmt, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      setDarkMode(false);
    }
  }, []);

  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const menu = [
    { icon: <AiOutlineHome size={18} />, label: 'Dashboard' },
    { icon: <AiOutlineForm size={18} />, label: 'Registro de citas' },
    { icon: <AiOutlineSolution size={18} />, label: 'Citas' },
    { icon: <AiOutlineStock size={18} />, label: 'Ventas' },
    { icon: <AiOutlineSetting size={18} />, label: 'Configuración' },
  ];

  const [activeChat, setActiveChat] = useState(0);
  const chats = [
    { initials: 'AP', name: 'Ancise Parker', message: 'Kotilla cartine', time: 'Hace 2 min' },
    { initials: 'AM', name: 'Alfa Masech', message: 'Taiwania left 7 min eggs', time: 'Hace 7 min' },
    { initials: 'AB', name: 'Aboninkone', message: 'Somilla cartine', time: 'Hace 12 min' },
  ];

  const [activeTab, setActiveTab] = useState('CHAT');
  const tabs = ['Notas', 'Mensajes'];

  return (
    <div className={`crm ${darkMode ? 'dark' : ''}`}>
      <div className="app-container">
        {/* Sidebar */}
        <Sidebar
          collapsed={sidebarCollapsed}
          activeMenu={activeMenu}
          menu={menu}
          onSelect={setActiveMenu}
        />

        {/* Top bar */}
        <header className="top-bar" style={topBarStyle}>
          <div className="top-left">
            <button className="icon-btn" onClick={() => setSidebarCollapsed(v => !v)} title="Alternar menú">
              {sidebarCollapsed ? '☰' : '☰'}
            </button>
            <div className="brand">
              <img
                src={darkMode ? logoDark : logoLight}
                alt="CRM Logo"
                className="brand-img"
              />
            </div>
            <div className="date-time">
              <span className="chip">{dateStr || '---'}</span>
              <span className="chip">{timeStr || '--:-- --'}</span>
            </div>
          </div>
          <div className="top-right">
            <div className="theme-switch">
              <label className="switch" title={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}>
                <input
                  type="checkbox"
                  checked={!darkMode}
                  onChange={(e) => setDarkMode(!e.target.checked)}
                />
                <span className="slider">
                  <span className="thumb">
                    {darkMode ? <FiMoon size={12} /> : <AiOutlineSun size={12} />}
                  </span>
                </span>
              </label>
            </div>
            <div className="chat-top">
              <span className="chat-title">CHAT</span>
              <button className="icon-btn" onClick={() => setChatCollapsed(v => !v)} title="Alternar chat">
                <AiOutlineMore size={20}/>
              </button>
            </div>
          </div>
        </header>

        {/* Main content: se adapta según menús desplegados */}
        <main
          className="main-content"
          style={{
            marginLeft: sidebarCollapsed ? 0 : 260,
            marginRight: 0,
          }}
        >
          {activeMenu === 'Registro de citas' ? (
            <AppointmentForm />
          ) : (
            <>
              <h1>Bienvenido al CRM</h1>
              <p>Contenido principal de tu aplicación</p>
              <div style={{ marginTop: 120 }}>
                <p>Ejemplos para modificar el color de los tipos de modos existentes.</p>
              </div>
            </>
          )}
        </main>

        {/* Chat panel */}
        <ChatPanel
          collapsed={chatCollapsed}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          tabs={tabs}
          chats={chats}
          activeChat={activeChat}
          setActiveChat={setActiveChat}
        />
      </div>
    </div>
  );
}
