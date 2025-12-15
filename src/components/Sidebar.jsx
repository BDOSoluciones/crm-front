import React from 'react';

const Sidebar = ({ collapsed, activeMenu, menu, onSelect }) => {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {!collapsed && (
        <>
          <div className="sidebar-header" style={{display:'none'}} />
          <div className="menu-content">
            {menu.map((m) => (
              <div
                key={m.label}
                className={`menu-item ${activeMenu === m.label ? 'active' : ''}`}
                onClick={() => onSelect(m.label)}
              >
                <span className="menu-icon">{m.icon}</span>
                <span className="menu-text">{m.label}</span>
              </div>
            ))}
          </div>

          <div className="sidebar-footer">
            <div className="user-info">
              <div className="user-avatar">U</div>
              <div className="user-details">
                <div className="user-name">Usuario Admin</div>
                <div className="user-email">admin@crm.com</div>
              </div>
            </div>
          </div>
        </>
      )}
    </aside>
  );
};

export default Sidebar;
