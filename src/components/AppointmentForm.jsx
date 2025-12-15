import React, { useState } from 'react';
import { FaUser, FaUsers, FaSave, FaTrash } from 'react-icons/fa';

const AppointmentForm = () => {
  const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

  const [form, setForm] = useState({
    external_id: '',
    group_name: '',
    name: '',
    address: '',
    colonia: '',
    cp: '',
    no_ext: '',
    no_int: '',
    municipio: '',
    phone: '',
    reference_name: '',
    reference_phone: '',
    appointment_date: '',
    appointment_time: '',
    observation: '',
    comments: '',
    result: '',
    amount: '',
    promissory_type: 'individual',
    group_size: 1,
  });
  // Soporte para individual (objetos simples) y grupal (arrays por persona)
  const [files, setFiles] = useState({
    pagare: null,
    pagare2: null,
    ine: null,
    credit_request: null,
    comprobante: null,
    group: { pagare_grupal: null, credit_request_grupal: null, ine: [], comprobante: [] },
  });
  // Datos por persona en modo grupal
  const [members, setMembers] = useState([]);
  const ensureMemberSize = (n) => {
    setMembers(prev => {
      const arr = [...prev];
      while (arr.length < n) arr.push({ name:'', phone:'', cp:'', no_ext:'', no_int:'', colonia:'', municipio:'', amount:'', reference_name:'', reference_phone:'' });
      if (arr.length > n) arr.length = n;
      return arr;
    });
  };
  const updateMember = (idx, patch) => setMembers(prev => prev.map((m,i)=> i===idx ? { ...m, ...patch } : m));
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [colonias, setColonias] = useState([]);
  const [municipio, setMunicipio] = useState('');
  const [estado, setEstado] = useState('');
  const [postalLoading, setPostalLoading] = useState(false);
  const [postalError, setPostalError] = useState('');

  const handleChange = (e) => {
    const { name, value, files: fileList, type, dataset } = e.target;
    if (type === 'file') {
      if (name === 'group_pagare') {
        setFiles(prev => ({ ...prev, group: { ...prev.group, pagare_grupal: fileList && fileList[0] ? fileList[0] : null } }));
        return;
      }
      if (name === 'group_credit_request') {
        setFiles(prev => ({ ...prev, group: { ...prev.group, credit_request_grupal: fileList && fileList[0] ? fileList[0] : null } }));
        return;
      }
      if (dataset.memberIndex !== undefined) {
        const idx = parseInt(dataset.memberIndex, 10);
        const key = name; // ine | comprobante
        setFiles(prev => {
          const next = { ...prev, group: { ...prev.group, ine: [...prev.group.ine], comprobante: [...prev.group.comprobante] } };
          const arr = key === 'ine' ? next.group.ine : next.group.comprobante;
          arr[idx] = fileList && fileList[0] ? fileList[0] : null;
          return next;
        });
        return;
      }
      setFiles(prev => ({ ...prev, [name]: fileList && fileList[0] ? fileList[0] : null }));
    } else {
      let v = value;
      if (name === 'group_size') {
        const n = Math.max(1, Math.min(10, parseInt(value || '1', 10)));
        v = String(n);
        // Ajustar arrays al nuevo tamaño
        setFiles(prev => {
          const pad = (arr) => { const copy = [...arr]; copy.length = n; return copy; };
          return { ...prev, group: { ...prev.group, ine: pad(prev.group.ine), comprobante: pad(prev.group.comprobante) } };
        });
        ensureMemberSize(n);
      }
      setForm(prev => ({ ...prev, [name]: v }));
    }
  };

  const resetForm = () => {
    setForm({
      external_id: '', group_name:'', name: '', address: '', colonia: '', cp: '', no_ext: '', no_int: '', municipio: '', phone: '',
      reference_name: '', reference_phone: '', appointment_date: '', appointment_time: '',
      observation: '', comments:'', result: '', amount: '', promissory_type: 'individual', group_size: 1
    });
    setFiles({ pagare: null, pagare2:null, ine: null, credit_request:null, comprobante: null, group: { pagare_grupal: null, credit_request_grupal: null, ine: [], comprobante: [] } });
    setMembers([]);
    setError('');
    setOk('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setOk('');
    // Validación básica según tipo
    if (form.promissory_type === 'individual') {
      if (!files.pagare) return setError('El pagaré principal es obligatorio.');
      if (!files.ine) return setError('La INE es obligatoria.');
    } else {
      if (!form.group_name) return setError('El nombre del grupo es obligatorio.');
      if (!files.group.pagare_grupal) return setError('El pagaré grupal es obligatorio.');
      const n = Math.max(1, parseInt(form.group_size || '1', 10));
      for (let i = 0; i < n; i++) {
        if (!files.group.ine[i]) return setError(`INE de la persona ${i + 1} es obligatoria.`);
      }
    }
    try {
      setSubmitting(true);
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v ?? ''));
      if (form.promissory_type === 'individual') {
        if (files.pagare) fd.append('pagare', files.pagare);
        if (files.pagare2) fd.append('pagare2', files.pagare2);
        if (files.ine) fd.append('ine', files.ine);
        if (files.credit_request) fd.append('credit_request', files.credit_request);
        if (files.comprobante) fd.append('comprobante', files.comprobante);
      } else {
        const n = Math.max(1, parseInt(form.group_size || '1', 10));
        fd.set('group_size', String(n));
        if (files.group.pagare_grupal) fd.append('group_pagare', files.group.pagare_grupal);
        if (files.group.credit_request_grupal) fd.append('group_credit_request', files.group.credit_request_grupal);
        for (let i = 0; i < n; i++) {
          if (files.group.ine[i]) fd.append('ine[]', files.group.ine[i]);
          if (files.group.comprobante[i]) fd.append('comprobante[]', files.group.comprobante[i]);
        }
        members.forEach((m,i) => {
          Object.entries(m).forEach(([k,v]) => fd.append(`members[${i}][${k}]`, v ?? ''));
        });
      }

      const res = await fetch(`${API_BASE}/api/appointments`, { method: 'POST', body: fd });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || 'Error al guardar la cita');
      }
      setOk('Cita guardada correctamente.');
      resetForm();
    } catch (err) {
      setError(err.message || 'Error al guardar la cita');
    } finally {
      setSubmitting(false);
    }
  };

  const fetchPostal = async (cp) => {
    if (!/^\d{5}$/.test(cp)) return;
    setPostalError('');
    setPostalLoading(true);
    try {
      const url = `${API_BASE}/api/postal-codes?cp=${encodeURIComponent(cp)}`;
      const res = await fetch(url);
      if (!res.ok) {
        const txt = await res.text().catch(()=> '');
        throw new Error(`No se pudo consultar el código postal (HTTP ${res.status} ${res.statusText}). ${txt?.slice(0,200)}`);
      }
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!ct.includes('application/json')) {
        throw new Error('La respuesta del servidor no es JSON (verifica API_BASE o el proxy /api)');
      }
      const data = await res.json();
      const cols = Array.isArray(data.colonias) ? data.colonias : [];
  setColonias(cols);
  setMunicipio(data.municipio || '');
  setEstado(data.estado || '');
  setForm(prev => ({ ...prev, colonia: cols.includes(prev.colonia) ? prev.colonia : '' }));
    } catch (err) {
      console.error('Postal lookup error:', err);
      setPostalError(err.message || 'Error consultando CP');
  setColonias([]);
  setMunicipio('');
  setEstado('');
    } finally {
      setPostalLoading(false);
    }
  };

  return (
    <div className="appointment-card">
      <h2>Registro de pagarés</h2>
      <div style={{ display: 'flex', flexDirection: 'row', gap: '10px', marginBottom: '20px', justifyContent: 'flex-start' }}>
        <button
          type="button"
          style={{
            padding: '6px 12px',
            borderRadius: '6px',
            fontWeight: '500',
            fontSize: '14px',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            border: '1px solid var(--border-color)',
            cursor: 'pointer',
            background: form.promissory_type === 'individual' ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)' : 'var(--bg-secondary)',
            color: form.promissory_type === 'individual' ? 'white' : 'var(--text-primary)',
            boxShadow: form.promissory_type === 'individual' ? '0 2px 8px rgba(59, 130, 246, 0.3)' : '0 1px 3px rgba(0,0,0,0.1)',
            minWidth: '100px',
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'scale(1.02)';
            e.target.style.boxShadow = form.promissory_type === 'individual' ? '0 4px 12px rgba(59, 130, 246, 0.4)' : '0 2px 6px rgba(0,0,0,0.15)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'scale(1)';
            e.target.style.boxShadow = form.promissory_type === 'individual' ? '0 2px 8px rgba(59, 130, 246, 0.3)' : '0 1px 3px rgba(0,0,0,0.1)';
          }}
          onClick={() => setForm(f => ({ ...f, promissory_type: 'individual' }))}
        >
          <FaUser className="text-4xl drop-shadow-lg" /> Individual
        </button>
        <button
          type="button"
          style={{
            padding: '6px 12px',
            borderRadius: '6px',
            fontWeight: '500',
            fontSize: '14px',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            border: '1px solid var(--border-color)',
            cursor: 'pointer',
            background: form.promissory_type === 'grupal' ? 'linear-gradient(135deg, #10b981, #059669)' : 'var(--bg-secondary)',
            color: form.promissory_type === 'grupal' ? 'white' : 'var(--text-primary)',
            boxShadow: form.promissory_type === 'grupal' ? '0 2px 8px rgba(16, 185, 129, 0.3)' : '0 1px 3px rgba(0,0,0,0.1)',
            minWidth: '100px',
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'scale(1.02)';
            e.target.style.boxShadow = form.promissory_type === 'grupal' ? '0 4px 12px rgba(16, 185, 129, 0.4)' : '0 2px 6px rgba(0,0,0,0.15)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'scale(1)';
            e.target.style.boxShadow = form.promissory_type === 'grupal' ? '0 2px 8px rgba(16, 185, 129, 0.3)' : '0 1px 3px rgba(0,0,0,0.1)';
          }}
          onClick={() => setForm(f => ({ ...f, promissory_type: 'grupal' }))}
        >
          <FaUsers className="text-4xl drop-shadow-lg" /> Grupal
        </button>
      </div>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px' }}>
        {/* Orden solicitado: ID, Nombre */}
        {form.promissory_type === 'individual' && (
          <div className="form-grid-two">
            <div className="form-control">
              <label>ID</label>
              <input name="external_id" value={form.external_id} onChange={handleChange} placeholder="ID" />
            </div>
            <div className="form-control">
              <label>Nombre</label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Nombre" />
            </div>
          </div>
        )}
        {form.promissory_type === 'grupal' && (
          <div className="form-grid-two">
            <div className="form-control">
              <label>ID grupal</label>
              <input name="external_id" value={form.external_id} onChange={handleChange} placeholder="ID grupal" />
            </div>
            <div className="form-control">
              <label>Nombre de grupo *</label>
              <input name="group_name" value={form.group_name} onChange={handleChange} placeholder="Nombre de grupo" />
            </div>
          </div>
        )}
        {form.promissory_type === 'individual' && (
          <>
            {/* C.P, No. Ext, No. Int */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3, minmax(0,1fr))', gap:'12px' }}>
              <div className="form-control">
                <label>C.P {postalLoading ? '(buscando...)' : ''}</label>
                <input name="cp" value={form.cp} onChange={handleChange} onBlur={(e)=>fetchPostal(e.target.value)} placeholder="Código Postal" maxLength={5} />
              </div>
              <div className="form-control">
                <label>No. Ext</label>
                <input name="no_ext" value={form.no_ext} onChange={handleChange} placeholder="Número exterior" />
              </div>
              <div className="form-control">
                <label>No. Int</label>
                <input name="no_int" value={form.no_int} onChange={handleChange} placeholder="Número interior" />
              </div>
            </div>
            {/* Colonia, Municipio dinámicos */}
            <div className="form-grid-two">
              <div className="form-control">
                <label>Colonia</label>
                {colonias.length > 0 ? (
                  <select name="colonia" value={form.colonia} onChange={handleChange}>
                    <option value="">Seleccione colonia</option>
                    {colonias.map((c, i) => <option key={i} value={c}>{c}</option>)}
                  </select>
                ) : (
                  <input name="colonia" value={form.colonia} onChange={handleChange} placeholder="Colonia" />
                )}
              </div>
              <div className="form-control">
                <label>Municipio</label>
                {municipio ? (
                  <input name="municipio" value={municipio} readOnly />
                ) : (
                  <input name="municipio" value={form.municipio} onChange={handleChange} placeholder="Municipio" />
                )}
              </div>
            </div>
            {estado && <div style={{fontSize:12, color:'var(--text-secondary)'}}>Estado: {estado}</div>}
            {postalError && <div className="alert-error">{postalError}</div>}
          </>
        )}
        {/* Teléfono, Monto */}
        <div className="form-grid-two">
          <div className="form-control">
            <label>Teléfono</label>
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="Teléfono" />
          </div>
          <div className="form-control">
            <label>Monto</label>
            <input name="amount" value={form.amount} onChange={handleChange} placeholder="Monto" type="number" />
          </div>
        </div>
        {/* Nombre referencia, Teléfono referencia */}
        <div className="form-grid-two">
          <div className="form-control">
            <label>Nombre de referencia</label>
            <input name="reference_name" value={form.reference_name} onChange={handleChange} placeholder="Nombre de referencia" />
          </div>
          <div className="form-control">
            <label>Teléfono de referencia</label>
            <input name="reference_phone" value={form.reference_phone} onChange={handleChange} placeholder="Teléfono de referencia" />
          </div>
        </div>
        {form.promissory_type === 'grupal' && (
          <div className="form-control">
            <label>Cantidad de personas (1-10)</label>
            <input name="group_size" type="number" min={1} max={10} value={form.group_size} onChange={handleChange} />
          </div>
        )}
        <div className="form-grid-two">
          <div className="form-control">
            <label>Observación</label>
            <textarea name="observation" value={form.observation} onChange={handleChange} placeholder="Observaciones" />
          </div>
          <div className="form-control">
            <label>Comentarios</label>
            <textarea name="comments" value={form.comments} onChange={handleChange} placeholder="Comentarios" />
          </div>
        </div>
        <div className="form-control">
          <label>Resultado</label>
          <input name="result" value={form.result} onChange={handleChange} placeholder="Resultado" />
        </div>
        {form.promissory_type === 'individual' && (
          <div style={{ display:'grid', gap:'12px' }}>
            <div className="form-grid-two">
              <div className="form-control">
                <label>Pagaré principal *</label>
                <div className="file-field">
                  <label className="file-label">
                    Subir pagaré
                    <input className="file-input" type="file" name="pagare" onChange={handleChange} required />
                  </label>
                  <span className="file-name">{files.pagare ? files.pagare.name : 'Sin archivo'}</span>
                </div>
              </div>
              <div className="form-control">
                <label>Pagaré adicional (opcional)</label>
                <div className="file-field">
                  <label className="file-label">
                    Subir pagaré 2
                    <input className="file-input" type="file" name="pagare2" onChange={handleChange} />
                  </label>
                  <span className="file-name">{files.pagare2 ? files.pagare2.name : 'Sin archivo'}</span>
                </div>
              </div>
            </div>
            <div className="form-grid-two">
              <div className="form-control">
                <label>INE *</label>
                <div className="file-field">
                  <label className="file-label">
                    Subir INE
                    <input className="file-input" type="file" name="ine" onChange={handleChange} required />
                  </label>
                  <span className="file-name">{files.ine ? files.ine.name : 'Sin archivo'}</span>
                </div>
              </div>
              <div className="form-control">
                <label>Solicitud de crédito (opcional)</label>
                <div className="file-field">
                  <label className="file-label">
                    Subir solicitud
                    <input className="file-input" type="file" name="credit_request" onChange={handleChange} />
                  </label>
                  <span className="file-name">{files.credit_request ? files.credit_request.name : 'Sin archivo'}</span>
                </div>
              </div>
            </div>
            <div className="form-control">
              <label>Comprobante domicilio (opcional)</label>
              <div className="file-field">
                <label className="file-label">
                  Subir comprobante
                  <input className="file-input" type="file" name="comprobante" onChange={handleChange} />
                </label>
                <span className="file-name">{files.comprobante ? files.comprobante.name : 'Sin archivo'}</span>
              </div>
            </div>
          </div>
        )}
        {form.promissory_type === 'grupal' && (
          <div style={{ display:'grid', gap:'20px' }}>
            <div className="form-grid-two">
              <div className="form-control">
                <label>Pagaré grupal *</label>
                <div className="file-field">
                  <label className="file-label">
                    Subir pagaré grupal
                    <input className="file-input" type="file" name="group_pagare" onChange={handleChange} required />
                  </label>
                  <span className="file-name">{files.group.pagare_grupal ? files.group.pagare_grupal.name : 'Sin archivo'}</span>
                </div>
              </div>
              <div className="form-control">
                <label>Solicitud de crédito grupal (opcional)</label>
                <div className="file-field">
                  <label className="file-label">
                    Subir solicitud grupal
                    <input className="file-input" type="file" name="group_credit_request" onChange={handleChange} />
                  </label>
                  <span className="file-name">{files.group.credit_request_grupal ? files.group.credit_request_grupal.name : 'Sin archivo'}</span>
                </div>
              </div>
            </div>
            <div style={{display:'grid', gap:'12px'}}>
              {Array.from({ length: Math.max(1, parseInt(form.group_size || '1', 10)) }).map((_, i) => (
                <div key={i} style={{border:'1px solid var(--border-color)', padding:'12px', borderRadius:6, display:'grid', gap:'8px'}}>
                  <strong>Persona {i+1}</strong>
                  <div className="form-grid-two">
                    <div className="form-control">
                      <label>Nombre</label>
                      <input value={members[i]?.name || ''} onChange={e=>updateMember(i,{name:e.target.value})} placeholder="Nombre" />
                    </div>
                    <div className="form-control">
                      <label>Teléfono</label>
                      <input value={members[i]?.phone || ''} onChange={e=>updateMember(i,{phone:e.target.value})} placeholder="Teléfono" />
                    </div>
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(3, minmax(0,1fr))', gap:'8px' }}>
                    <div className="form-control">
                      <label>C.P</label>
                      <input value={members[i]?.cp || ''} onChange={e=>updateMember(i,{cp:e.target.value})} placeholder="CP" maxLength={5} />
                    </div>
                    <div className="form-control">
                      <label>No. Ext</label>
                      <input value={members[i]?.no_ext || ''} onChange={e=>updateMember(i,{no_ext:e.target.value})} placeholder="No. Ext" />
                    </div>
                    <div className="form-control">
                      <label>No. Int</label>
                      <input value={members[i]?.no_int || ''} onChange={e=>updateMember(i,{no_int:e.target.value})} placeholder="No. Int" />
                    </div>
                  </div>
                  <div className="form-grid-two">
                    <div className="form-control">
                      <label>Colonia</label>
                      <input value={members[i]?.colonia || ''} onChange={e=>updateMember(i,{colonia:e.target.value})} placeholder="Colonia" />
                    </div>
                    <div className="form-control">
                      <label>Municipio</label>
                      <input value={members[i]?.municipio || ''} onChange={e=>updateMember(i,{municipio:e.target.value})} placeholder="Municipio" />
                    </div>
                  </div>
                  <div className="form-grid-two">
                    <div className="form-control">
                      <label>Monto pagaré</label>
                      <input type="number" value={members[i]?.amount || ''} onChange={e=>updateMember(i,{amount:e.target.value})} placeholder="Monto" />
                    </div>
                    <div className="form-control">
                      <label>Referencia (Nombre)</label>
                      <input value={members[i]?.reference_name || ''} onChange={e=>updateMember(i,{reference_name:e.target.value})} placeholder="Nombre referencia" />
                    </div>
                  </div>
                  <div className="form-control">
                    <label>Teléfono referencia</label>
                    <input value={members[i]?.reference_phone || ''} onChange={e=>updateMember(i,{reference_phone:e.target.value})} placeholder="Teléfono referencia" />
                  </div>
                  <div className="form-grid-two">
                    <div className="form-control">
                      <label>INE *</label>
                      <div className="file-field">
                        <label className="file-label">
                          Subir INE {i+1}
                          <input className="file-input" type="file" name="ine" data-member-index={i} onChange={handleChange} required />
                        </label>
                        <span className="file-name">{files.group.ine[i] ? files.group.ine[i].name : 'Sin archivo'}</span>
                      </div>
                    </div>
                    <div className="form-control">
                      <label>Comprobante domicilio (opcional)</label>
                      <div className="file-field">
                        <label className="file-label">
                          Subir comprobante {i+1}
                          <input className="file-input" type="file" name="comprobante" data-member-index={i} onChange={handleChange} />
                        </label>
                        <span className="file-name">{files.group.comprobante[i] ? files.group.comprobante[i].name : 'Sin archivo'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {error && <div className="alert-error">{error}</div>}
        {ok && <div className="alert-ok">{ok}</div>}
        <div className="form-actions flex gap-4 mt-10">
          <button
            style={{
              padding: '10px 16px',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '14px',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              border: '1px solid var(--border-color)',
              background: 'linear-gradient(135deg, #22c55e, #16a34a, #15803d)',
              color: 'white',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(34, 197, 94, 0.4)',
              opacity: submitting ? 0.6 : 1,
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-1px)';
              e.target.style.boxShadow = '0 6px 16px rgba(34, 197, 94, 0.6)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 12px rgba(34, 197, 94, 0.4)';
            }}
            onMouseDown={(e) => e.target.style.transform = 'translateY(1px)'}
            onMouseUp={(e) => e.target.style.transform = 'translateY(-1px)'}
            type="submit"
            disabled={submitting}
          >
            <FaSave className="text-4xl drop-shadow-lg" /> {submitting ? 'Guardando…' : 'Guardar Cita'}
          </button>
          <button
            style={{
              padding: '10px 16px',
              borderRadius: '8px',
              fontWeight: '600',
              fontSize: '14px',
              transition: 'all 0.3s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              border: '1px solid var(--border-color)',
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-1px)';
              e.target.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
              e.target.style.background = 'var(--hover-bg)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
              e.target.style.background = 'var(--bg-secondary)';
            }}
            onMouseDown={(e) => e.target.style.transform = 'translateY(1px)'}
            onMouseUp={(e) => e.target.style.transform = 'translateY(-1px)'}
            type="button"
            onClick={resetForm}
          >
            <FaTrash className="text-4xl drop-shadow-lg" /> Limpiar Formulario
          </button>
        </div>
      </form>
    </div>
  );
};

export default AppointmentForm;
