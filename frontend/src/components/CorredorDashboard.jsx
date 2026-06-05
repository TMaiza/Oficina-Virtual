import React, { useState, useEffect } from 'react';
import { hitoService, documentoService, casoService } from '../services/api';
import { FileText, CheckCircle, Clock, Send, Upload, User, Plus, Check, MapPin, Layers, Phone, Mail } from 'lucide-react';

export default function CorredorDashboard({ user, casos, activeCaso, onCasoCreated, refreshCaso }) {
  const [hitos, setHitos] = useState([]);
  const [documentos, setDocumentos] = useState([]);
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedHito, setSelectedHito] = useState(null);
  const [comentarioTexto, setComentarioTexto] = useState({});
  const [loading, setLoading] = useState(true);

  // Form states for creating a new Case
  const [direccion, setDireccion] = useState('');
  const [comuna, setComuna] = useState('Vitacura');
  
  const [compradorNombre, setCompradorNombre] = useState('');
  const [compradorRut, setCompradorRut] = useState('');
  const [compradorCorreo, setCompradorCorreo] = useState('');
  
  const [vendedorNombre, setVendedorNombre] = useState('');
  const [vendedorRut, setVendedorRut] = useState('');
  const [vendedorCorreo, setVendedorCorreo] = useState('');
  
  const [abgCompradorNombre, setAbgCompradorNombre] = useState('');
  const [abgCompradorRut, setAbgCompradorRut] = useState('');
  const [abgCompradorCorreo, setAbgCompradorCorreo] = useState('');
  
  const [abgVendedorNombre, setAbgVendedorNombre] = useState('');
  const [abgVendedorRut, setAbgVendedorRut] = useState('');
  const [abgVendedorCorreo, setAbgVendedorCorreo] = useState('');

  const lastActiveCasoIdRef = React.useRef(null);

  useEffect(() => {
    if (activeCaso) {
      const isSameCase = lastActiveCasoIdRef.current === activeCaso.id;
      lastActiveCasoIdRef.current = activeCaso.id;
      loadCasoDetails(isSameCase);
    }
  }, [activeCaso]);

  const loadCasoDetails = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const hitosData = await hitoService.getHitos(activeCaso.id);
      const sorted = hitosData.sort((a, b) => a.orden_secuencial - b.orden_secuencial);
      setHitos(sorted);

      if (selectedHito) {
        const freshSelected = sorted.find(h => h.id === selectedHito.id);
        if (freshSelected) {
          setSelectedHito(freshSelected);
        }
      }

      const docsData = await documentoService.getDocumentos(activeCaso.id);
      setDocumentos(docsData);
    } catch (e) {
      console.error("Error loading corredor data", e);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleCompleteHito = async (hitoId, completado) => {
    try {
      await hitoService.completeHito(hitoId, completado);
      loadCasoDetails();
      refreshCaso();
    } catch (e) {
      alert("Error al actualizar hito");
    }
  };

  const handleFileUpload = async (hitoId, e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      await documentoService.subirDocumento(activeCaso.id, hitoId, file.name);
      loadCasoDetails();
      refreshCaso();
      alert(`Archivo "${file.name}" subido e hito completado.`);
    } catch (e) {
      alert("Error al subir documento");
    }
  };

  const handleAddComentario = async (hitoId) => {
    const texto = comentarioTexto[hitoId];
    if (!texto || texto.trim() === '') return;

    try {
      await hitoService.addComentario(hitoId, texto);
      setComentarioTexto({ ...comentarioTexto, [hitoId]: '' });
      loadCasoDetails();
    } catch (e) {
      alert("Error al guardar comentario");
    }
  };

  const handleCreateCaso = async (e) => {
    e.preventDefault();
    const newCasoData = {
      direccion_propiedad: direccion,
      comuna_propiedad: comuna,
      comprador_rut: compradorRut,
      comprador_correo: compradorCorreo,
      vendedor_rut: vendedorRut,
      vendedor_correo: vendedorCorreo,
      abogado_comprador_rut: abgCompradorRut,
      abogado_vendedor_rut: abgVendedorRut
    };

    try {
      await casoService.createCaso(newCasoData);
      onCasoCreated();
      setShowCreateModal(false);
      alert("Caso creado correctamente e instanciados los 19 hitos.");
      // Reset form
      setDireccion('');
      setCompradorNombre('');
      setCompradorRut('');
      setCompradorCorreo('');
      setVendedorNombre('');
      setVendedorRut('');
      setVendedorCorreo('');
    } catch (err) {
      const errMsg = err.response?.data?.errors?.join(', ') || err.response?.data?.error || "Error al crear caso";
      alert(errMsg);
    }
  };

  // Group hitos by etapa
  const etapasAgrupadas = {};
  hitos.forEach(h => {
    if (!etapasAgrupadas[h.num_etapa]) {
      etapasAgrupadas[h.num_etapa] = {
        nombre: h.nombre_etapa,
        hitos: []
      };
    }
    etapasAgrupadas[h.num_etapa].hitos.push(h);
  });

  const siguienteHito = hitos.find(h => !h.completado) || null;
  const esResponsable = siguienteHito ? (
    siguienteHito.rol_responsable === 'Todos' || 
    (siguienteHito.rol_responsable || '').includes(user.rol)
  ) : false;
  const haSubidoDoc = siguienteHito ? documentos.some(d => 
    d.hito_caso_id === siguienteHito.id && 
    ((d.subido_por && d.subido_por.id === user.id) || (d.subidor && d.subidor.id === user.id) || (d.subido_por && d.subido_por.rol === user.rol) || (d.subidor && d.subidor.rol === user.rol))
  ) : false;
  const esTurnoCorredor = esResponsable && !haSubidoDoc;

  return (
    <div className="animate-fade-in">
      {/* Top action bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <span className="badge badge-success" style={{ marginBottom: '0.5rem' }}>Oficina Virtual del Corredor</span>
          <h1 style={{ fontSize: '2.25rem', margin: '0' }}>Panel de Casos</h1>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)} 
          className="btn btn-primary"
          style={{ padding: '0.8rem 1.5rem', borderRadius: '12px' }}
        >
          <Plus size={18} />
          <span>Crear Nuevo Caso</span>
        </button>
      </div>

      {activeCaso ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
          {/* LEFT COLUMN: 19 Hitos and Stages */}
          <div>
            <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{activeCaso.direccion_propiedad}</h3>
                <p style={{ fontSize: '0.85rem' }}>Comuna de {activeCaso.comuna_propiedad} | Avance: {activeCaso.porcentaje_avance}%</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                <span className="badge badge-success" style={{ padding: '0.4rem 0.8rem' }}>{activeCaso.estado_actual}</span>
              </div>
            </div>

            {esTurnoCorredor && siguienteHito && (
              <div style={{
                backgroundColor: 'rgba(245, 158, 11, 0.15)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                color: '#fbbf24',
                padding: '1rem',
                borderRadius: '16px',
                fontSize: '0.95rem',
                fontWeight: '600',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
                boxShadow: 'var(--shadow-sm)'
              }}>
                <span>✨ ¡Es tu turno! Tienes pendiente completar el hito: <strong>{siguienteHito.orden_secuencial}. {siguienteHito.nombre_paso}</strong></span>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {Object.keys(etapasAgrupadas).map(numEtapa => (
                <div key={numEtapa} className="etapa-section">
                  <div className="etapa-header open">
                    <h4 style={{ color: 'var(--emerald)', fontSize: '1.1rem' }}>Etapa {numEtapa}: {etapasAgrupadas[numEtapa].nombre}</h4>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {etapasAgrupadas[numEtapa].hitos.map(hito => (
                      <div 
                        key={hito.id}
                        onClick={() => setSelectedHito(hito)}
                        className={`hito-row ${hito.completado ? 'completed' : 'pending'} ${selectedHito?.id === hito.id ? 'active' : ''}`}
                        style={{
                          cursor: 'pointer',
                          backgroundColor: selectedHito?.id === hito.id ? 'var(--bg-tertiary)' : 'transparent',
                          borderRadius: '8px'
                        }}
                      >
                        <div className="hito-info">
                          <div 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCompleteHito(hito.id, !hito.completado);
                            }}
                            className={`hito-checkbox ${hito.completado ? 'checked' : ''}`}
                          >
                            {hito.completado && <Check size={12} />}
                          </div>
                          <div>
                            <p style={{ fontWeight: 500, color: hito.completado ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                              {hito.orden_secuencial}. {hito.nombre_paso}
                            </p>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Responsable: {hito.rol_responsable}</span>
                          </div>
                        </div>

                        {/* Inline subida de archivos si no está completado */}
                        {!hito.completado && (
                          <label 
                            onClick={(e) => e.stopPropagation()} 
                            className="btn btn-secondary" 
                            style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', borderRadius: '6px' }}
                          >
                            <Upload size={12} />
                            <input 
                              type="file" 
                              style={{ display: 'none' }} 
                              onChange={(e) => handleFileUpload(hito.id, e)} 
                            />
                          </label>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN: Hito Details & Participants */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Detailed Hito Card */}
            {selectedHito ? (
              <div className="card">
                <h4 style={{ color: 'var(--emerald)', fontSize: '0.95rem', marginBottom: '0.25rem' }}>Hito #{selectedHito.orden_secuencial}</h4>
                <h3 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>{selectedHito.nombre_paso}</h3>
                
                {selectedHito.descripcion && (
                  <p style={{ 
                    fontSize: '0.85rem', 
                    color: 'var(--text-secondary)', 
                    marginBottom: '1.25rem', 
                    lineHeight: '1.45',
                    backgroundColor: 'var(--bg-tertiary)',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    borderLeft: '3px solid var(--emerald)'
                  }}>
                    {selectedHito.descripcion}
                  </p>
                )}
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyBetween: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Etapa:</span>
                    <span>Etapa {selectedHito.num_etapa}</span>
                  </div>
                  <div style={{ display: 'flex', justifyBetween: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Responsable:</span>
                    <strong>{selectedHito.rol_responsable}</strong>
                  </div>
                  {selectedHito.institucion_digital && (
                    <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem', justifyContent: 'space-between', gap: '1.5rem', textAlign: 'right' }}>
                      <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>Ubicación/Medio:</span>
                      <span>{selectedHito.institucion_digital}</span>
                    </div>
                  )}
                  {selectedHito.costo && (
                    <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem', justifyContent: 'space-between', gap: '1.5rem', textAlign: 'right' }}>
                      <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>Costo estimado:</span>
                      <span>{selectedHito.costo}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyBetween: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Estado:</span>
                    <span className={selectedHito.completado ? 'badge badge-success' : 'badge badge-warning'}>
                      {selectedHito.completado ? 'Completado' : 'Pendiente'}
                    </span>
                  </div>
                </div>

                {/* Comments in Detail Card */}
                <div>
                  <h4 style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>Bitácora de Hito</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '180px', overflowY: 'auto', marginBottom: '1rem' }}>
                    {selectedHito.comentarios && selectedHito.comentarios.length > 0 ? (
                      selectedHito.comentarios.map((c, i) => (
                        <div key={i} style={{ backgroundColor: 'var(--bg-tertiary)', padding: '0.5rem 0.75rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.15rem' }}>
                            <span>{c.autor}</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                              {new Date(c.created_at || c.fecha).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                          </div>
                          <p style={{ color: 'var(--text-primary)' }}>{c.texto}</p>
                        </div>
                      ))
                    ) : (
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Sin comentarios.</p>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input 
                      type="text" 
                      placeholder="Escribe comentarios..." 
                      className="form-input"
                      style={{ flexGrow: 1, padding: '0.5rem', fontSize: '0.8rem' }}
                      value={comentarioTexto[selectedHito.id] || ''}
                      onChange={(e) => setComentarioTexto({ ...comentarioTexto, [selectedHito.id]: e.target.value })}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddComentario(selectedHito.id)}
                    />
                    <button 
                      onClick={() => handleAddComentario(selectedHito.id)}
                      className="btn btn-primary" 
                      style={{ padding: '0.5rem', borderRadius: '8px' }}
                    >
                      <Send size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="card" style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
                <p>Selecciona un hito para desplegar su ficha de control.</p>
              </div>
            )}

            {/* Participants list */}
            <div className="card">
              <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                Participantes de Compraventa
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  { user: activeCaso.comprador, label: 'Comprador', color: 'badge-success' },
                  { user: activeCaso.vendedor, label: 'Vendedor', color: 'badge-warning' },
                  { user: activeCaso.abogado_comprador, label: 'Abogado Comprador', color: 'badge-info' },
                  { user: activeCaso.abogado_vendedor, label: 'Abogado Vendedor', color: 'badge-info' }
                ].map(({ user: u, label, color }) => (
                  <div key={u.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className={`badge ${color}`} style={{ fontSize: '0.65rem' }}>{label}</span>
                      <strong style={{ fontSize: '0.85rem' }}>{u.nombre_apellidos}</strong>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.75rem', color: 'var(--text-secondary)', paddingLeft: '0.25rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.15rem' }}><Mail size={10} /> {u.correo}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.15rem' }}><Phone size={10} /> {u.telefono}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <h2>No tienes casos creados</h2>
          <p style={{ marginTop: '1rem', maxWidth: '400px', margin: '1rem auto' }}>
            Para iniciar, haz clic en el botón superior derecho "Crear Nuevo Caso" e ingresa la propiedad y participantes.
          </p>
        </div>
      )}

      {/* CREATE CASO MODAL */}
      {showCreateModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div className="card" style={{ width: '600px', maxHeight: '90vh', overflowY: 'auto', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
              <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Crear Nuevo Caso</h2>
              <button
                type="button"
                onClick={() => {
                  setDireccion('Av. Vitacura 4500, depto 602');
                  setComuna('Vitacura');
                  setCompradorRut('22.222.222-2');
                  setCompradorCorreo('comprador@gmail.com');
                  setVendedorRut('33.333.333-3');
                  setVendedorCorreo('vendedor@gmail.com');
                  setAbgCompradorRut('44.444.444-4');
                  setAbgVendedorRut('55.555.555-5');
                }}
                className="btn btn-secondary"
                style={{
                  fontSize: '0.75rem',
                  padding: '0.4rem 0.8rem',
                  borderColor: 'var(--emerald)',
                  color: '#34d399',
                  backgroundColor: 'rgba(16, 185, 129, 0.05)'
                }}
              >
                ⚡ Auto-completar Demo
              </button>
            </div>
            
            <form onSubmit={handleCreateCaso} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              {/* Propiedad */}
              <div>
                <h4 style={{ color: 'var(--emerald)', marginBottom: '0.5rem' }}>1. Información de Propiedad</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Dirección</label>
                    <input type="text" className="form-input" required value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder="Av. Vitacura 4500, depto 602" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Comuna</label>
                    <select className="form-select" value={comuna} onChange={(e) => setComuna(e.target.value)}>
                      <option value="Vitacura">Vitacura</option>
                      <option value="Las Condes">Las Condes</option>
                      <option value="Providencia">Providencia</option>
                      <option value="Lo Barnechea">Lo Barnechea</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Comprador y Vendedor */}
              <div>
                <h4 style={{ color: 'var(--emerald)', marginBottom: '0.5rem' }}>2. Clientes Participantes</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="card" style={{ padding: '1rem', backgroundColor: 'var(--bg-tertiary)' }}>
                    <h5 style={{ marginBottom: '0.5rem' }}>Comprador</h5>
                    <div className="form-group">
                      <label className="form-label">RUT de prueba</label>
                      <input type="text" className="form-input" required value={compradorRut} onChange={(e) => setCompradorRut(e.target.value)} placeholder="22.222.222-2" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Correo</label>
                      <input type="email" className="form-input" required value={compradorCorreo} onChange={(e) => setCompradorCorreo(e.target.value)} placeholder="comprador@gmail.com" />
                    </div>
                  </div>

                  <div className="card" style={{ padding: '1rem', backgroundColor: 'var(--bg-tertiary)' }}>
                    <h5 style={{ marginBottom: '0.5rem' }}>Vendedor</h5>
                    <div className="form-group">
                      <label className="form-label">RUT de prueba</label>
                      <input type="text" className="form-input" required value={vendedorRut} onChange={(e) => setVendedorRut(e.target.value)} placeholder="33.333.333-3" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Correo</label>
                      <input type="email" className="form-input" required value={vendedorCorreo} onChange={(e) => setVendedorCorreo(e.target.value)} placeholder="vendedor@gmail.com" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Abogados */}
              <div>
                <h4 style={{ color: 'var(--emerald)', marginBottom: '0.5rem' }}>3. Abogados Patrocinantes</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="card" style={{ padding: '1rem', backgroundColor: 'var(--bg-tertiary)' }}>
                    <h5 style={{ marginBottom: '0.5rem' }}>Abg. Comprador</h5>
                    <div className="form-group">
                      <label className="form-label">RUT de prueba</label>
                      <input type="text" className="form-input" required value={abgCompradorRut} onChange={(e) => setAbgCompradorRut(e.target.value)} placeholder="44.444.444-4" />
                    </div>
                  </div>

                  <div className="card" style={{ padding: '1rem', backgroundColor: 'var(--bg-tertiary)' }}>
                    <h5 style={{ marginBottom: '0.5rem' }}>Abg. Vendedor</h5>
                    <div className="form-group">
                      <label className="form-label">RUT de prueba</label>
                      <input type="text" className="form-input" required value={abgVendedorRut} onChange={(e) => setAbgVendedorRut(e.target.value)} placeholder="55.555.555-5" />
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Inicializar Caso de Compraventa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
