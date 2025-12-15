import React, { useState } from 'react';

const RegistroCitaForm = () => {
  const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

  const [form, setForm] = useState({
    external_id: '',
    nombre: '',
    direccion: '',
    colonia: '',
    cp: '',
    telefono: '',
    fecha_gestion: '',
    observacion: '',
    resultado: '',
    tipo_pagare: 'grupal',
  });

  const [files, setFiles] = useState({
    pagare: null,
    ine: null,
    comprobante: null,
  });

  const [status, setStatus] = useState({ loading: false, error: '', ok: '' });

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const onFile = (e) => {
    const { name, files: f } = e.target;
    setFiles((s) => ({ ...s, [name]: f && f[0] ? f[0] : null }));
  };

  const validate = () => {
    if (!form.external_id || !form.nombre || !form.direccion || !form.colonia || !form.cp || !form.telefono || !form.fecha_gestion || !form.resultado) {
      return 'Completa todos los campos obligatorios (*).';
    }
    if (!files.pagare) return 'Adjunta el pagaré correspondiente (grupal o individual).';
    return '';
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    if (v) {
      setStatus({ loading: false, error: v, ok: '' });
      return;
    }
    try {
      setStatus({ loading: true, error: '', ok: '' });
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (files.pagare) fd.append('pagare', files.pagare);
      if (files.ine) fd.append('ine', files.ine);
      if (files.comprobante) fd.append('comprobante', files.comprobante);

      const res = await fetch(`${API_BASE}/api/appointments`, { method: 'POST', body: fd });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus({ loading: false, error: '', ok: 'Registro guardado correctamente.' });
      // limpiar
      setForm({ external_id: '', nombre: '', direccion: '', colonia: '', cp: '', telefono: '', fecha_gestion: '', observacion: '', resultado: '', tipo_pagare: 'grupal' });
      setFiles({ pagare: null, ine: null, comprobante: null });
      (document.getElementById('pagare') || {}).value = '';
      (document.getElementById('ine') || {}).value = '';
      (document.getElementById('comprobante') || {}).value = '';
    } catch (err) {
      setStatus({ loading: false, error: 'No se pudo guardar el registro.', ok: '' });
    }
  };

  return (
    <div>
      <h2>Registro de citas</h2>
      <form onSubmit={onSubmit} className="registro-form">
        <div className="form-grid">
          <label>
            ID*
            <input name="external_id" value={form.external_id} onChange={onChange} placeholder="ID" />
          </label>
          <label>
            Nombre*
            <input name="nombre" value={form.nombre} onChange={onChange} placeholder="Nombre completo" />
          </label>
          <label>
            Dirección*
            <input name="direccion" value={form.direccion} onChange={onChange} placeholder="Calle y número" />
          </label>
          <label>
            Colonia*
            <input name="colonia" value={form.colonia} onChange={onChange} placeholder="Colonia" />
          </label>
          <label>
            CP*
            <input name="cp" value={form.cp} onChange={onChange} placeholder="Código Postal" />
          </label>
          <label>
            Teléfono*
            <input name="telefono" value={form.telefono} onChange={onChange} placeholder="Teléfono" />
          </label>
          <label>
            Fecha de Gestión*
            <input type="date" name="fecha_gestion" value={form.fecha_gestion} onChange={onChange} />
          </label>
          <label>
            Resultado*
            <input name="resultado" value={form.resultado} onChange={onChange} placeholder="Resultado" />
          </label>
          <label className="full">
            Observación
            <textarea name="observacion" value={form.observacion} onChange={onChange} placeholder="Observaciones" />
          </label>
          <label>
            Tipo de pagaré*
            <select name="tipo_pagare" value={form.tipo_pagare} onChange={onChange}>
              <option value="grupal">Grupal</option>
              <option value="individual">Individual</option>
            </select>
          </label>
        </div>

        <div className="form-grid" style={{marginTop:12}}>
          <label>
            Pagaré ({form.tipo_pagare})*
            <input id="pagare" name="pagare" type="file" accept="application/pdf,image/*" onChange={onFile} />
          </label>
          <label>
            INE (opcional)
            <input id="ine" name="ine" type="file" accept="application/pdf,image/*" onChange={onFile} />
          </label>
          <label>
            Comprobante de domicilio (opcional)
            <input id="comprobante" name="comprobante" type="file" accept="application/pdf,image/*" onChange={onFile} />
          </label>
        </div>

        <div style={{marginTop:16, display:'flex', gap:8}}>
          <button type="submit" className="icon-btn" disabled={status.loading}>Guardar</button>
          {status.loading && <span>Guardando…</span>}
          {status.ok && <span style={{color:'var(--success, #22c55e)'}}>{status.ok}</span>}
          {status.error && <span style={{color:'var(--danger, #ef4444)'}}>{status.error}</span>}
        </div>
      </form>

      <style>{`
        .registro-form { color: var(--text-primary); }
        .form-grid { display:grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap:12px; }
        .form-grid label { display:flex; flex-direction:column; gap:6px; font-size:12px; }
        .form-grid label.full { grid-column: 1 / -1; }
        .form-grid input, .form-grid select, .form-grid textarea {
          padding: 8px 10px; border:1px solid var(--border-color, #3a3a3a);
          border-radius: 6px; background: var(--bg-secondary); color: var(--text-primary);
        }
        .form-grid textarea { min-height: 80px; }
      `}</style>
    </div>
  );
};

export default RegistroCitaForm;
