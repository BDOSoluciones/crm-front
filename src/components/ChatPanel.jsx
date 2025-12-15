import React, { useEffect, useRef, useState } from 'react';

const ChatPanel = ({
  collapsed,
  activeTab,
  setActiveTab,
  tabs = [],
  chats = [],
  activeChat,
  setActiveChat,
}) => {
  const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
  // Ancho redimensionable
  const initialWidth = () => {
    const saved = Number(localStorage.getItem('chatPanelWidth'));
    return saved && saved >= 240 && saved <= 640 ? saved : 320;
  };
  const [width, setWidth] = useState(initialWidth);
  const [resizing, setResizing] = useState(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);
  const widthRef = useRef(width);
  useEffect(() => { widthRef.current = width; }, [width]);

  const onResizeStart = (e) => {
    if (collapsed) return;
    setResizing(true);
    startXRef.current = e.clientX;
    startWidthRef.current = widthRef.current;
    e.preventDefault();
  };

  useEffect(() => {
    if (!resizing) return;
    const onMove = (e) => {
      const dx = startXRef.current - e.clientX; 
      const next = Math.min(640, Math.max(240, startWidthRef.current + dx));
      setWidth(next);
    };
    const onUp = () => {
      setResizing(false);
      localStorage.setItem('chatPanelWidth', String(widthRef.current));
    };
    document.body.style.userSelect = 'none';
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      document.body.style.userSelect = '';
    };
  }, [resizing]);

  // Notas por contacto/usuario
  const contactName = !collapsed && chats && chats[activeChat]?.name ? chats[activeChat].name : '';
  const [notes, setNotes] = useState([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [notesError, setNotesError] = useState('');
  const [noteText, setNoteText] = useState('');
  const [showNoteForm, setShowNoteForm] = useState(false);

  // Gestión de usuarios para la pestaña Mensajes
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null); // usuario del chat

  // Mensajería simple
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState('');
  const [messageText, setMessageText] = useState('');
  const meUserId = 1; // TODO: Reemplazar cuando exista autenticación

  const fetchNotes = async (contact, userId=null) => {
    if (!contact && !userId) return;
    try {
      setNotesLoading(true);
      setNotesError('');
      const qs = userId ? `user_id=${encodeURIComponent(userId)}` : `contact=${encodeURIComponent(contact)}`;
      const res = await fetch(`${API_BASE}/api/notes?${qs}`);
      if (!res.ok) throw new Error(`Error ${res.status}`);
      const data = await res.json();
      setNotes(Array.isArray(data) ? data : []);
    } catch (e) {
      setNotesError('No se pudieron cargar las notas.');
    } finally {
      setNotesLoading(false);
    }
  };

  useEffect(() => {
    if (!collapsed && activeTab === 'Notas') {
      // Preferencia: si hay usuario seleccionado, cargar por user_id
      if (selectedUser && selectedUser.id) {
        fetchNotes(null, selectedUser.id);
      } else if (contactName) {
        fetchNotes(contactName);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collapsed, activeTab, contactName, selectedUser?.id]);

  const saveNote = async () => {
    if (!noteText.trim()) return;
    try {
      setNotesError('');
      const res = await fetch(`${API_BASE}/api/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: noteText.trim(),
          // Enviar user_id si hay usuario seleccionado; si no, usar contactName
          ...(selectedUser && selectedUser.id ? { user_id: selectedUser.id } : { contact: contactName || 'Sin contacto' }),
        }),
      });
      if (!res.ok) throw new Error(`Error ${res.status}`);
      setNoteText('');
      setShowNoteForm(false);
      if (selectedUser && selectedUser.id) await fetchNotes(null, selectedUser.id);
      else await fetchNotes(contactName);
    } catch (e) {
      setNotesError('No se pudo guardar la nota.');
    }
  };

  // Cargar usuarios cuando la pestaña Mensajes esté activa
  const fetchUsers = async () => {
    try {
      setUsersLoading(true);
      setUsersError('');
      const res = await fetch(`${API_BASE}/api/users`);
      if (!res.ok) throw new Error(`Error ${res.status}`);
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (e) {
      setUsersError('No se pudieron cargar los usuarios.');
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    if (!collapsed && activeTab === 'Mensajes') {
      fetchUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collapsed, activeTab]);

  const fetchMessages = async (toUserId) => {
    if (!toUserId) return;
    try {
      setMessagesLoading(true);
      setMessagesError('');
      const res = await fetch(`${API_BASE}/api/messages?from_user_id=${meUserId}&to_user_id=${encodeURIComponent(toUserId)}`);
      if (!res.ok) throw new Error(`Error ${res.status}`);
      const data = await res.json();
      setMessages(Array.isArray(data) ? data : []);
    } catch (e) {
      setMessagesError('No se pudieron cargar los mensajes.');
    } finally {
      setMessagesLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!selectedUser?.id || !messageText.trim()) return;
    try {
      setMessagesError('');
      const res = await fetch(`${API_BASE}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ from_user_id: meUserId, to_user_id: selectedUser.id, content: messageText.trim() }),
      });
      if (!res.ok) throw new Error(`Error ${res.status}`);
      setMessageText('');
      await fetchMessages(selectedUser.id);
    } catch (e) {
      setMessagesError('No se pudo enviar el mensaje.');
    }
  };

  return (
    <aside
      className={`chat-panel ${collapsed ? 'collapsed' : ''} ${resizing ? 'resizing' : ''}`}
      style={{ width }}
    >
      {!collapsed && (
        <div className="resize-handle" onMouseDown={onResizeStart} title="Ajustar ancho" />
      )}
      {!collapsed && (
        <div className="chat-filters">
          <div className="filter-select">
            <label htmlFor="chat-filter">Filtro</label>
            <select
              id="chat-filter"
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value)}
            >
              {tabs.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {!collapsed && (
        activeTab === 'Notas' ? (
          <div className="notes-panel">
            {selectedUser || contactName ? (
              <>
                <div className="notes-header" style={{display:'flex', alignItems:'center', justifyContent:'space-between'}}>
                  <div>
                    Notas de: <strong>{selectedUser ? selectedUser.name : contactName}</strong>
                  </div>
                  <button className="icon-btn" onClick={() => setShowNoteForm(v=>!v)} title="Nueva nota" style={{padding:'6px 10px'}}>
                    {showNoteForm ? 'Cancelar' : '+ Nueva nota'}
                  </button>
                </div>
                {notesLoading ? (
                  <div className="notes-loading">Cargando notas…</div>
                ) : notesError ? (
                  <div className="notes-error">{notesError}</div>
                ) : (
                  <div className="notes-list">
                    {notes.length === 0 ? (
                      <div className="notes-empty">No hay notas todavía.</div>
                    ) : (
                      notes.map((n) => (
                        <div key={n.id} className="note-item">
                          <div className="note-meta">{new Date(n.created_at).toLocaleString()}</div>
                          <div className="note-content">{n.content}</div>
                        </div>
                      ))
                    )}
                  </div>
                )}
                {showNoteForm && (
                  <div className="note-form">
                    <textarea
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Escribe una nota…"
                    />
                    <button onClick={saveNote} disabled={!noteText.trim()}>
                      Guardar nota
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="notes-empty">Selecciona un contacto para ver/crear notas.</div>
            )}
          </div>
        ) : (
          <div style={{display:'flex', flexDirection:'column', height:'100%'}}>
            <div className="chat-list" style={{flex:1}}>
              {usersLoading ? (
                <div className="notes-loading">Cargando usuarios…</div>
              ) : usersError ? (
                <div className="notes-error">{usersError}</div>
              ) : users.length > 0 ? (
                users.map((u) => (
                  <div
                    key={u.id}
                    className={`chat-item ${selectedUser?.id === u.id ? 'active' : ''}`}
                    onClick={() => { setSelectedUser(u); fetchMessages(u.id); }}
                  >
                    <div className="chat-avatar">{(u.name || u.email || '?').substring(0,2).toUpperCase()}</div>
                    <div className="chat-content">
                      <div className="chat-name">{u.name || u.email}</div>
                      <div className="chat-message">{u.email}</div>
                    </div>
                  </div>
                ))
              ) : (
                // Fallback: usar lista estática "chats"
                chats.map((c, i) => (
                  <div
                    key={c.name}
                    className={`chat-item ${activeChat === i ? 'active' : ''}`}
                    onClick={() => setActiveChat(i)}
                  >
                    <div className="chat-avatar">{c.initials}</div>
                    <div className="chat-content">
                      <div className="chat-name">{c.name}</div>
                      <div className="chat-message">{c.message}</div>
                      <div className="chat-time">{c.time}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
            {selectedUser && (
              <div style={{borderTop:'1px solid var(--chat-border)', padding:'8px', background:'var(--bg-tertiary)'}}>
                {messagesLoading ? (
                  <div className="notes-loading">Cargando mensajes…</div>
                ) : messagesError ? (
                  <div className="notes-error">{messagesError}</div>
                ) : (
                  <div style={{maxHeight:200, overflowY:'auto', marginBottom:8, display:'flex', flexDirection:'column', gap:6}}>
                    {messages.length === 0 ? (
                      <div className="notes-empty">No hay mensajes aún con {selectedUser.name}.</div>
                    ) : (
                      messages.map(m => (
                        <div key={m.id} style={{alignSelf: m.from_user_id === meUserId ? 'flex-end' : 'flex-start', background: 'var(--bg-secondary)', border:'1px solid var(--border-color)', borderRadius:8, padding:'6px 8px', maxWidth:'85%'}}>
                          <div style={{fontSize:12, color:'var(--text-tertiary)'}}>{new Date(m.created_at).toLocaleString()}</div>
                          <div style={{fontSize:13, color:'var(--text-primary)'}}>{m.content}</div>
                        </div>
                      ))
                    )}
                  </div>
                )}
                <div style={{display:'flex', gap:8}}>
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e)=>setMessageText(e.target.value)}
                    placeholder={`Mensaje para ${selectedUser.name || selectedUser.email}`}
                    style={{flex:1, padding:'8px 10px', border:'1px solid var(--border-color)', borderRadius:6, background:'var(--bg-secondary)', color:'var(--text-primary)'}}
                  />
                  <button className="icon-btn" onClick={sendMessage} disabled={!messageText.trim()} title="Enviar">
                    Enviar
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      )}
    </aside>
  );
};

export default ChatPanel;
