import React, { useState, useEffect } from 'react';
import { hitoService, documentoService } from '../services/api';
import { FileText, Download, Trash2, ShieldAlert } from 'lucide-react';

export default function CarpetaDeTitulos({ user, activeCaso, refreshCaso }) {
  const [documentos, setDocumentos] = useState([]);
  const [hitos, setHitos] = useState([]);
  const [loading, setLoading] = useState(true);

  const lastActiveCasoIdRef = React.useRef(null);

  useEffect(() => {
    if (activeCaso) {
      const isSameCase = lastActiveCasoIdRef.current === activeCaso.id;
      lastActiveCasoIdRef.current = activeCaso.id;
      loadDocumentos(isSameCase);
    }
  }, [activeCaso]);

  const loadDocumentos = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      // Fetch documents
      const docsData = await documentoService.getDocumentos(activeCaso.id);
      setDocumentos(docsData);

      // Fetch hitos to match names
      const hitosData = await hitoService.getHitos(activeCaso.id);
      setHitos(hitosData);
    } catch (e) {
      console.error("Error loading documentos folder", e);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleEliminar = async (docId, nombreArchivo) => {
    const confirm = window.confirm(`¿Estás seguro de que deseas eliminar el documento "${nombreArchivo}"?\nEsto revertirá el estado del hito asociado a pendiente.`);
    if (!confirm) return;

    try {
      await documentoService.eliminarDocumento(docId);
      alert(`Documento "${nombreArchivo}" eliminado correctamente.`);
      loadDocumentos();
      refreshCaso(); // Refresh case progress
    } catch (e) {
      alert("Error al eliminar el documento.");
    }
  };

  const getHitoInfo = (hitoCasoId) => {
    const h = hitos.find(x => x.id === hitoCasoId);
    if (!h) return `Hito ${hitoCasoId}`;
    return `#${h.orden_secuencial} - ${h.nombre_paso}`;
  };

  if (!activeCaso) {
    return (
      <div className="card text-center" style={{ padding: '3rem 1rem' }}>
        <h2>Sin caso seleccionado</h2>
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Selecciona o crea un caso inmobiliario activo para revisar sus documentos.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <p>Cargando documentos del expediente...</p>
      </div>
    );
  }

  return (
    <div className="card animate-fade-in" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
        <div>
          <span className="badge badge-info" style={{ marginBottom: '0.5rem' }}>Carpeta del Caso</span>
          <h2 style={{ fontSize: '1.75rem', margin: 0 }}>Expediente Digital (Carpeta de Títulos)</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Visualización consolidada de todos los documentos y certificados cargados para la propiedad en <strong>{activeCaso.direccion_propiedad}</strong>.
          </p>
        </div>
        <div className="badge badge-success">
          {documentos.length} {documentos.length === 1 ? 'Documento' : 'Documentos'}
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              <th style={{ padding: '0.75rem 1rem' }}>Documento</th>
              <th style={{ padding: '0.75rem 1rem' }}>Hito Asociado</th>
              <th style={{ padding: '0.75rem 1rem' }}>Subido Por</th>
              <th style={{ padding: '0.75rem 1rem' }}>Fecha</th>
              <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {documentos.length > 0 ? (
              documentos.map(doc => {
                const subidor = doc.subido_por || doc.subidor || {};
                // Authorization to delete: Corredor or the person who uploaded it
                const puedeEliminar = user.rol === 'Corredor' || Number(subidor.id) === Number(user.id);

                return (
                  <tr key={doc.id} className="document-row" style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background-color 0.2s' }}>
                    <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FileText size={18} style={{ color: 'var(--emerald)', flexShrink: 0 }} />
                      <span style={{ wordBreak: 'break-all' }}>{doc.nombre_archivo}</span>
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                      {getHitoInfo(doc.hito_caso_id)}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{subidor.nombre_apellidos || 'Sistema'}</div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{subidor.rol || 'N/A'}</span>
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>
                      {new Date(doc.fecha_subida || doc.created_at).toLocaleDateString([], { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <a 
                          href={doc.url_archivo || '#'} 
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-secondary" 
                          style={{ padding: '0.4rem 0.75rem', fontSize: '0.75rem', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                        >
                          <Download size={12} />
                          <span>Descargar</span>
                        </a>
                        {puedeEliminar && (
                          <button 
                            onClick={() => handleEliminar(doc.id, doc.nombre_archivo)}
                            className="btn btn-secondary" 
                            style={{ 
                              padding: '0.4rem 0.75rem', 
                              fontSize: '0.75rem', 
                              borderRadius: '6px', 
                              color: 'var(--red)', 
                              backgroundColor: 'rgba(239, 68, 68, 0.08)',
                              border: '1px solid rgba(239, 68, 68, 0.2)',
                              display: 'flex', 
                              alignItems: 'center', 
                              gap: '0.25rem' 
                            }}
                          >
                            <Trash2 size={12} />
                            <span>Eliminar</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="5" style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  <ShieldAlert size={24} style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }} />
                  <div>No hay documentos cargados en el expediente de este caso.</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
