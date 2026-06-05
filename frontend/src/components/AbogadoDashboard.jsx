import React, { useState, useEffect } from 'react';
import { hitoService, documentoService, contratoService } from '../services/api';
import { FileText, CheckCircle, Clock, Send, Upload, Edit, Eye, ShieldAlert, Sparkles, Check, Save, MessageSquare } from 'lucide-react';

export default function AbogadoDashboard({ user, activeCaso, refreshCaso }) {
  const [hitos, setHitos] = useState([]);
  const [documentos, setDocumentos] = useState([]);
  const [contratos, setContratos] = useState([]);
  
  const [selectedContratoId, setSelectedContratoId] = useState(null);
  const [editorContenido, setEditorContenido] = useState('');
  
  const [activeTab, setActiveTab] = useState('etapas'); // 'etapas', 'documentos', 'editor'
  const [filtroResponsable, setFiltroResponsable] = useState(true); // default: show only attorney's steps
  const [loading, setLoading] = useState(true);
  const [comentarioTexto, setComentarioTexto] = useState({});
  const [selectedHito, setSelectedHito] = useState(null);
  const [diffMode, setDiffMode] = useState('none'); // 'none', 'saved', 'unsaved'

  const lastActiveCasoIdRef = React.useRef(null);

  useEffect(() => {
    if (activeCaso) {
      const isSameCase = lastActiveCasoIdRef.current === activeCaso.id;
      lastActiveCasoIdRef.current = activeCaso.id;
      loadData(isSameCase);
    }
  }, [activeCaso]);

  const loadData = async (silent = false) => {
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

      const contratosData = await contratoService.getContratos(activeCaso.id);
      setContratos(contratosData);
      if (contratosData.length > 0) {
        if (!selectedContratoId || !contratosData.some(c => c.id === selectedContratoId)) {
          const current = contratosData[0];
          setSelectedContratoId(current.id);
          setEditorContenido(current.contenido_texto || '');
        } else {
          const currentActive = contratosData.find(c => c.id === selectedContratoId);
          if (!silent && currentActive) {
            setEditorContenido(currentActive.contenido_texto || '');
          }
        }
      }
    } catch (e) {
      console.error("Error loading attorney dashboard data", e);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleCompleteHito = async (hitoId, completado) => {
    try {
      await hitoService.completeHito(hitoId, completado);
      loadData();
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
      loadData();
      refreshCaso();
      alert(`Archivo "${file.name}" subido y asociado al hito.`);
    } catch (e) {
      alert("Error al subir archivo");
    }
  };

  const handleSelectContrato = (id) => {
    setSelectedContratoId(id);
    const contract = contratos.find(c => c.id === id);
    setEditorContenido(contract?.contenido_texto || '');
    setDiffMode('none');
  };

  const handleGuardarContrato = async () => {
    try {
      await contratoService.guardarContrato(selectedContratoId, editorContenido);
      loadData();
      setDiffMode('none');
      alert("Contrato guardado con éxito.");
    } catch (e) {
      alert("Error al guardar contrato");
    }
  };

  const handleVisarContrato = async () => {
    const esComprador = user.rol === 'Abogado Comprador';
    try {
      await contratoService.visarContrato(selectedContratoId, esComprador);
      loadData();
      refreshCaso();
      alert("Documento visado por tu parte.");
    } catch (e) {
      alert("Error al visar contrato");
    }
  };

  const handleGenerarConIA = async () => {
    try {
      const res = await contratoService.generarConIA(activeCaso.id, activeContrato.tipo_contrato);
      setEditorContenido(res.contenido_texto);
      loadData();
      setDiffMode('none');
      alert(`Plantilla inteligente de ${activeContrato.tipo_contrato} generada.`);
    } catch (e) {
      alert("Error al generar plantilla");
    }
  };

  const handleAddComentario = async (hitoId) => {
    const texto = comentarioTexto[hitoId];
    if (!texto || texto.trim() === '') return;

    try {
      await hitoService.addComentario(hitoId, texto);
      setComentarioTexto({ ...comentarioTexto, [hitoId]: '' });
      loadData();
    } catch (e) {
      alert("Error al guardar comentario");
    }
  };

  if (!activeCaso) {
    return <div>No hay casos asignados activos.</div>;
  }

  const activeContrato = contratos.find(c => c.id === selectedContratoId);
  const hitoAsociado = activeContrato 
    ? hitos.find(h => h.orden_secuencial === (activeContrato.tipo_contrato === 'Promesa' ? 7 : 15))
    : null;

  // Group hitos by etapa
  const etapasAgrupadas = {};
  const hitosFiltrados = hitos.filter(h => {
    if (!filtroResponsable) return true;
    // Show only hitos where "Abogado", "Abogados", "Todos" or user's specific subrole is responsible
    const resp = h.rol_responsable || '';
    return resp === 'Abogados' || 
           resp === 'Todos' || 
           resp.includes(user.rol);
  });

  hitosFiltrados.forEach(h => {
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
    siguienteHito.rol_responsable === 'Abogados' ||
    siguienteHito.rol_responsable === 'Todos' ||
    (siguienteHito.rol_responsable || '').includes(user.rol)
  ) : false;
  
  const haSubidoDoc = siguienteHito ? documentos.some(d => 
    d.hito_caso_id === siguienteHito.id && 
    ((d.subido_por && d.subido_por.id === user.id) || (d.subidor && d.subidor.id === user.id) || (d.subido_por && d.subido_por.rol === user.rol) || (d.subidor && d.subidor.rol === user.rol))
  ) : false;

  const esPendienteVisa = siguienteHito ? (
    (siguienteHito.orden_secuencial === 7 && contratos.some(c => c.tipo_contrato === 'Promesa' && (user.rol === 'Abogado Comprador' ? !c.visado_abogado_comprador : !c.visado_abogado_vendedor))) ||
    (siguienteHito.orden_secuencial === 15 && contratos.some(c => c.tipo_contrato === 'Escritura' && (user.rol === 'Abogado Comprador' ? !c.visado_abogado_comprador : !c.visado_abogado_vendedor)))
  ) : false;

  const esTurnoAbogado = (esResponsable && !haSubidoDoc) || esPendienteVisa;

  return (
    <div className="animate-fade-in">
      {/* Caso Header */}
      <div className="card" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <span className="badge badge-info" style={{ marginBottom: '0.5rem' }}>Abogado Operativo</span>
          <h1 style={{ fontSize: '2rem', margin: '0.25rem 0' }}>{activeCaso.direccion_propiedad}</h1>
          <p style={{ fontSize: '0.9rem' }}>Comuna: {activeCaso.comuna_propiedad} | Porcentaje de avance: {activeCaso.porcentaje_avance}%</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
          <span className="badge badge-success" style={{ padding: '0.5rem 1rem' }}>
            {activeCaso.estado_actual}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <span>Comprador: <strong>{activeCaso.comprador.nombre_apellidos}</strong></span>
            <span>•</span>
            <span>Vendedor: <strong>{activeCaso.vendedor.nombre_apellidos}</strong></span>
          </div>
        </div>
      </div>

      {esTurnoAbogado && siguienteHito && (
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
          <span>✨ ¡Es tu turno! Tienes pendiente completar el hito: <strong>{siguienteHito.orden_secuencial}. {siguienteHito.nombre_paso}</strong>{esPendienteVisa ? ' (Requiere visar borrador)' : ''}</span>
        </div>
      )}

      {/* Tabs Menu */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
        <button 
          onClick={() => setActiveTab('etapas')}
          className={`btn ${activeTab === 'etapas' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '0.5rem 1.25rem', borderRadius: '8px' }}
        >
          Etapas del Proceso
        </button>
        <button 
          onClick={() => setActiveTab('documentos')}
          className={`btn ${activeTab === 'documentos' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '0.5rem 1.25rem', borderRadius: '8px' }}
        >
          Carpeta de Títulos ({documentos.length})
        </button>
        <button 
          onClick={() => setActiveTab('editor')}
          className={`btn ${activeTab === 'editor' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ padding: '0.5rem 1.25rem', borderRadius: '8px' }}
        >
          Redacción de Contratos
        </button>
      </div>

      {/* TAB CONTENT: ETAPAS */}
      {activeTab === 'etapas' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>Checklist de Hitos</h3>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
              <input 
                type="checkbox" 
                checked={filtroResponsable}
                onChange={(e) => setFiltroResponsable(e.target.checked)}
                style={{ width: '16px', height: '16px' }}
              />
              <span>Mostrar solo hitos bajo mi responsabilidad ({user.rol === 'Abogado Comprador' ? 'Estudio/Borradores/Inscripción' : 'Certificados/Visados'})</span>
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '2rem' }}>
            {/* Left side: Hitos List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {Object.keys(etapasAgrupadas).map(numEtapa => (
                <div key={numEtapa} className="etapa-section">
                  <div className="etapa-header open">
                    <h4 style={{ color: 'var(--emerald)' }}>Etapa {numEtapa}: {etapasAgrupadas[numEtapa].nombre}</h4>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {etapasAgrupadas[numEtapa].hitos.map(hito => {
                      const isResponsable = hito.rol_responsable === 'Abogados' || 
                                            hito.rol_responsable === 'Todos' || 
                                            (hito.rol_responsable || '').includes(user.rol);
                      return (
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
                                if (isResponsable || user.rol === 'Corredor') {
                                  handleCompleteHito(hito.id, !hito.completado);
                                } else {
                                  alert("No eres responsable directo de completar este hito.");
                                }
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

                          {/* File input helper inline for documents hitos */}
                          {!hito.completado && (
                            (user.rol === 'Abogado Comprador' && [5, 9, 17, 18].includes(hito.orden_secuencial)) ||
                            (user.rol === 'Abogado Vendedor' && (hito.orden_secuencial <= 3 || hito.orden_secuencial === 5 || (hito.orden_secuencial >= 10 && hito.orden_secuencial <= 14)))
                          ) && (
                            <label 
                              onClick={(e) => e.stopPropagation()} 
                              className="btn btn-secondary" 
                              style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', borderRadius: '6px' }}
                            >
                              <Upload size={12} /> Subir Doc
                              <input 
                                type="file" 
                                style={{ display: 'none' }} 
                                onChange={(e) => handleFileUpload(hito.id, e)} 
                              />
                            </label>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Right side: Detailed Hito View and Comments */}
            <div>
              {selectedHito ? (
                <div className="card" style={{ sticky: 'top', top: '2rem' }}>
                  <h4 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--emerald)' }}>Hito #{selectedHito.orden_secuencial}</h4>
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{selectedHito.nombre_paso}</h3>
                  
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
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Etapa:</span>
                      <span>Etapa {selectedHito.num_etapa}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Responsable:</span>
                      <strong>{selectedHito.rol_responsable}</strong>
                    </div>
                    {selectedHito.institucion_digital && (
                      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', justifyContent: 'space-between', gap: '1.5rem', textAlign: 'right' }}>
                        <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>Ubicación/Medio:</span>
                        <span>{selectedHito.institucion_digital}</span>
                      </div>
                    )}
                    {selectedHito.costo && (
                      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', justifyContent: 'space-between', gap: '1.5rem', textAlign: 'right' }}>
                        <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>Costo estimado:</span>
                        <span>{selectedHito.costo}</span>
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Estado:</span>
                      <span className={selectedHito.completado ? 'badge badge-success' : 'badge badge-warning'}>
                        {selectedHito.completado ? 'Completado' : 'Pendiente'}
                      </span>
                    </div>
                  </div>

                  {/* Comments Section */}
                  <div style={{ marginTop: '1.5rem' }}>
                    <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Comentarios / Bitácora</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '180px', overflowY: 'auto', marginBottom: '1rem', paddingRight: '0.25rem' }}>
                      {selectedHito.comentarios && selectedHito.comentarios.length > 0 ? (
                        selectedHito.comentarios.map((c, i) => (
                          <div key={i} style={{ backgroundColor: 'var(--bg-tertiary)', padding: '0.65rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.25rem' }}>
                              <span>{c.autor}</span>
                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(c.created_at || c.fecha).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                            <p style={{ color: 'var(--text-primary)', fontSize: '0.8rem' }}>{c.texto}</p>
                          </div>
                        ))
                      ) : (
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Sin comentarios registrados aún.</p>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input 
                        type="text" 
                        placeholder="Escribe un comentario..." 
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
                        <Send size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="card" style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
                  <p>Selecciona un hito de la lista para ver su descripción, responsable y registrar comentarios.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: DOCUMENTOS */}
      {activeTab === 'documentos' && (
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Expediente del Título de Propiedad</h3>
          <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>Lista de documentos legales y comerciales cargados en el caso. Subir un documento asociado a un hito lo completará de forma automática en el checklist.</p>

          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.75rem 0' }}>Nombre de Archivo</th>
                <th>Asociado al Hito</th>
                <th>Subido Por</th>
                <th>Fecha Subida</th>
                <th style={{ textAlign: 'right' }}>Acción</th>
              </tr>
            </thead>
            <tbody>
              {documentos.length > 0 ? (
                documentos.map(doc => (
                  <tr key={doc.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '1rem 0', fontWeight: 600, color: 'var(--text-primary)' }}>📄 {doc.nombre_archivo}</td>
                    <td>Hito {doc.hito_caso_id}</td>
                    <td>{(doc.subido_por || doc.subidor || {}).nombre_apellidos || 'Sistema'} ({(doc.subido_por || doc.subidor || {}).rol || 'N/A'})</td>
                    <td>{new Date(doc.fecha_subida || doc.created_at).toLocaleDateString()}</td>
                    <td style={{ textAlign: 'right' }}>
                      <a href="#" className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', borderRadius: '6px' }}>
                        Descargar
                      </a>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No hay documentos subidos en esta carpeta.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB CONTENT: EDITOR */}
      {activeTab === 'editor' && (
        <div>
          {/* Contracts select */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            {contratos.map(c => (
              <button 
                key={c.id}
                onClick={() => handleSelectContrato(c.id)}
                className={`btn ${selectedContratoId === c.id ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', borderRadius: '8px' }}
              >
                📝 Borrador {c.tipo_contrato}
              </button>
            ))}
          </div>

          {activeContrato && (
            <>
              {/* Box de comentarios del hito correspondiente */}
              {hitoAsociado && (
                <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem', borderLeft: '4px solid var(--gold)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <MessageSquare size={16} style={{ color: 'var(--gold)' }} />
                    <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                      Discusión de Redacción (Hito #{hitoAsociado.orden_secuencial}: {hitoAsociado.nombre_paso})
                    </span>
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    flexDirection: 'column', 
                    gap: '0.5rem', 
                    maxHeight: '120px', 
                    overflowY: 'auto', 
                    marginBottom: '0.75rem', 
                    paddingRight: '0.25rem' 
                  }}>
                    {hitoAsociado.comentarios && hitoAsociado.comentarios.length > 0 ? (
                      hitoAsociado.comentarios.map((c, i) => (
                        <div key={i} style={{ backgroundColor: 'var(--bg-tertiary)', padding: '0.5rem 0.75rem', borderRadius: '8px', fontSize: '0.8rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '0.15rem' }}>
                            <span>{c.autor}</span>
                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                              {new Date(c.created_at || c.fecha).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                          </div>
                          <p style={{ color: 'var(--text-primary)', fontSize: '0.8rem' }}>{c.texto}</p>
                        </div>
                      ))
                    ) : (
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', padding: '0.25rem 0' }}>
                        Sin comentarios aún en este hito. Escribe un comentario para coordinar cambios de redacción.
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input 
                      type="text" 
                      placeholder="Escribe un comentario..." 
                      className="form-input"
                      style={{ flexGrow: 1, padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
                      value={comentarioTexto[hitoAsociado.id] || ''}
                      onChange={(e) => setComentarioTexto({ ...comentarioTexto, [hitoAsociado.id]: e.target.value })}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddComentario(hitoAsociado.id)}
                    />
                    <button 
                      onClick={() => handleAddComentario(hitoAsociado.id)}
                      className="btn btn-primary" 
                      style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', borderRadius: '8px' }}
                    >
                      <Send size={12} />
                      <span>Comentar</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="editor-workspace animate-fade-in">
                <div className="editor-toolbar">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <FileText size={18} style={{ color: 'var(--gold)' }} />
                    <span style={{ fontWeight: 600 }}>Borrador de {activeContrato.tipo_contrato}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {activeContrato.visado_abogado_comprador ? '✅ Visado Abg. Comprador' : '⏳ Pendiente Abg. Comprador'} | 
                      {activeContrato.visado_abogado_vendedor ? ' ✅ Visado Abg. Vendedor' : ' ⏳ Pendiente Abg. Vendedor'}
                    </span>
                  </div>

                  {/* Selector de Modo de Visualización (Diffs) */}
                  <div style={{ 
                    display: 'flex', 
                    backgroundColor: 'var(--bg-primary)', 
                    padding: '2px', 
                    borderRadius: '8px', 
                    border: '1px solid var(--border-color)',
                    gap: '2px'
                  }}>
                    <button
                      onClick={() => setDiffMode('none')}
                      style={{
                        padding: '0.35rem 0.75rem',
                        fontSize: '0.75rem',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: 600,
                        backgroundColor: diffMode === 'none' ? 'var(--emerald)' : 'transparent',
                        color: diffMode === 'none' ? 'white' : 'var(--text-secondary)',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => setDiffMode('unsaved')}
                      style={{
                        padding: '0.35rem 0.75rem',
                        fontSize: '0.75rem',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: 600,
                        backgroundColor: diffMode === 'unsaved' ? 'var(--emerald)' : 'transparent',
                        color: diffMode === 'unsaved' ? 'white' : 'var(--text-secondary)',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      Cambios sin Guardar
                    </button>
                    <button
                      onClick={() => setDiffMode('saved')}
                      style={{
                        padding: '0.35rem 0.75rem',
                        fontSize: '0.75rem',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: 600,
                        backgroundColor: diffMode === 'saved' ? 'var(--emerald)' : 'transparent',
                        color: diffMode === 'saved' ? 'white' : 'var(--text-secondary)',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      Historial de Cambios
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      onClick={handleGenerarConIA} 
                      className="btn btn-accent" 
                      style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem', borderRadius: '8px' }}
                    >
                      <Sparkles size={14} />
                      <span>Generar con IA (Mock)</span>
                    </button>
                    <button 
                      onClick={handleGuardarContrato} 
                      className="btn btn-secondary" 
                      style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem', borderRadius: '8px' }}
                    >
                      <Save size={14} />
                      <span>Guardar Cambios</span>
                    </button>
                    <button 
                      onClick={handleVisarContrato} 
                      className="btn btn-primary" 
                      style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem', borderRadius: '8px' }}
                      disabled={
                        (user.rol === 'Abogado Comprador' && activeContrato.visado_abogado_comprador) ||
                        (user.rol === 'Abogado Vendedor' && activeContrato.visado_abogado_vendedor)
                      }
                    >
                      <Check size={14} />
                      <span>Visar Contrato</span>
                    </button>
                  </div>
                </div>

                {diffMode === 'none' ? (
                  <textarea 
                    className="editor-body" 
                    value={editorContenido}
                    onChange={(e) => setEditorContenido(e.target.value)}
                    placeholder="El editor se encuentra en blanco. Haz clic en 'Generar con IA (Mock)' para rellenarlo con la plantilla formal y luego edita a conveniencia."
                  />
                ) : diffMode === 'unsaved' ? (
                  <div className="editor-body" style={{ whiteSpace: 'pre-wrap', overflowY: 'auto' }}>
                    {diffWords(activeContrato.contenido_texto || '', editorContenido).map((part, index) => {
                      if (part.type === 'added') {
                        return (
                          <span 
                            key={index} 
                            style={{ 
                              backgroundColor: 'rgba(16, 185, 129, 0.25)', 
                              color: '#34d399', 
                              padding: '0 2px', 
                              borderRadius: '2px',
                              fontWeight: '600'
                            }}
                          >
                            {part.value}
                          </span>
                        );
                      }
                      if (part.type === 'removed') {
                        return (
                          <span 
                            key={index} 
                            style={{ 
                              backgroundColor: 'rgba(239, 68, 68, 0.25)', 
                              color: '#f87171', 
                              textDecoration: 'line-through', 
                              padding: '0 2px', 
                              borderRadius: '2px'
                            }}
                          >
                            {part.value}
                          </span>
                        );
                      }
                      return <span key={index}>{part.value}</span>;
                    })}
                  </div>
                ) : (
                  <div className="editor-body" style={{ whiteSpace: 'pre-wrap', overflowY: 'auto' }}>
                    {!activeContrato.contenido_previo ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)', fontStyle: 'italic', gap: '0.5rem' }}>
                        <span>⏳ No hay versiones anteriores guardadas para este borrador de contrato aún.</span>
                        <span style={{ fontSize: '0.8rem' }}>Los cambios se registrarán aquí en cuanto guardes modificaciones al documento.</span>
                      </div>
                    ) : (
                      diffWords(activeContrato.contenido_previo, activeContrato.contenido_texto).map((part, index) => {
                        if (part.type === 'added') {
                          return (
                            <span 
                              key={index} 
                              style={{ 
                                backgroundColor: 'rgba(16, 185, 129, 0.25)', 
                                color: '#34d399', 
                                padding: '0 2px', 
                                borderRadius: '2px',
                                fontWeight: '600'
                              }}
                            >
                              {part.value}
                            </span>
                          );
                        }
                        if (part.type === 'removed') {
                          return (
                            <span 
                              key={index} 
                              style={{ 
                                backgroundColor: 'rgba(239, 68, 68, 0.25)', 
                                color: '#f87171', 
                                textDecoration: 'line-through', 
                                padding: '0 2px', 
                                borderRadius: '2px'
                              }}
                            >
                              {part.value}
                            </span>
                          );
                        }
                        return <span key={index}>{part.value}</span>;
                      })
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// LCS Word-by-Word Diff Algorithm Helper
function diffWords(oldStr, newStr) {
  const cleanOld = oldStr || '';
  const cleanNew = newStr || '';

  const oldWords = cleanOld.split(/(\s+)/);
  const newWords = cleanNew.split(/(\s+)/);

  const dp = Array(oldWords.length + 1).fill().map(() => Array(newWords.length + 1).fill(0));
  for (let i = 1; i <= oldWords.length; i++) {
    for (let j = 1; j <= newWords.length; j++) {
      if (oldWords[i-1] === newWords[j-1]) {
        dp[i][j] = dp[i-1][j-1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i-1][j], dp[i][j-1]);
      }
    }
  }

  let i = oldWords.length;
  let j = newWords.length;
  const result = [];

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldWords[i-1] === newWords[j-1]) {
      result.unshift({ type: 'common', value: oldWords[i-1] });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j-1] >= dp[i-1][j])) {
      result.unshift({ type: 'added', value: newWords[j-1] });
      j--;
    } else {
      result.unshift({ type: 'removed', value: oldWords[i-1] });
      i--;
    }
  }
  return result;
}
