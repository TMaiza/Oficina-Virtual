import React, { useState, useEffect } from 'react';
import { hitoService, documentoService } from '../services/api';
import { Phone, Mail, User, ShieldAlert, Award, FileText, CheckCircle, Clock, Upload } from 'lucide-react';

export default function ClienteDashboard({ user, activeCaso, onLogout, refreshCaso }) {
  const [hitos, setHitos] = useState([]);
  const [documentos, setDocumentos] = useState([]);
  const [loading, setLoading] = useState(true);

  const lastActiveCasoIdRef = React.useRef(null);

  useEffect(() => {
    if (activeCaso) {
      const isSameCase = lastActiveCasoIdRef.current === activeCaso.id;
      lastActiveCasoIdRef.current = activeCaso.id;
      loadHitos(isSameCase);
    }
  }, [activeCaso]);

  const loadHitos = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await hitoService.getHitos(activeCaso.id);
      // Sort hitos by sequential order
      const sorted = data.sort((a, b) => a.orden_secuencial - b.orden_secuencial);
      setHitos(sorted);

      const docsData = await documentoService.getDocumentos(activeCaso.id);
      setDocumentos(docsData);
    } catch (e) {
      console.error("Error fetching client hitos", e);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleFileUpload = async (hitoId, e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      await documentoService.subirDocumento(activeCaso.id, hitoId, file.name);
      loadHitos();
      refreshCaso();
      alert(`Archivo "${file.name}" subido con éxito.`);
    } catch (e) {
      alert("Error al subir documento");
    }
  };

  if (!activeCaso) {
    return (
      <div className="card animate-fade-in" style={{ maxWidth: '500px', margin: '2rem auto', textAlign: 'center' }}>
        <h2>Sin caso asignado</h2>
        <p style={{ marginTop: '1rem' }}>Actualmente no tienes ningún caso de compraventa activo asociado a tu cuenta.</p>
        <button onClick={onLogout} className="btn btn-secondary" style={{ marginTop: '1.5rem', width: '100%' }}>
          Cerrar Sesión
        </button>
      </div>
    );
  }

  // Find the first incomplete hito (the "Next Step")
  const siguienteHito = hitos.find(h => !h.completado) || null;

  const haSubidoDoc = siguienteHito ? documentos.some(d => 
    d.hito_caso_id === siguienteHito.id && 
    ((d.subido_por && d.subido_por.id === user.id) || (d.subidor && d.subidor.id === user.id) || (d.subido_por && d.subido_por.rol === user.rol) || (d.subidor && d.subidor.rol === user.rol))
  ) : false;

  const esResponsable = siguienteHito ? (
    siguienteHito.rol_responsable === 'Todos' || 
    (siguienteHito.rol_responsable || '').includes(user.rol)
  ) : false;

  const esTurnoSubir = esResponsable && !haSubidoDoc && (siguienteHito ? siguienteHito.orden_secuencial !== 8 : true);

  return (
    <div className="animate-fade-in" style={{ maxWidth: '480px', margin: '0 auto', paddingBottom: '3rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem' }}>Hola, {user.nombre_apellidos.split(' ')[0]} 👋</h2>
          <p style={{ fontSize: '0.8rem' }}>Caso: {activeCaso.direccion_propiedad}</p>
        </div>
        <button 
          onClick={onLogout} 
          className="btn btn-secondary" 
          style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', borderRadius: '8px' }}
        >
          Salir
        </button>
      </div>

      {/* Progress Card */}
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem 1.5rem' }}>
        <h3 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Progreso de tu Compraventa
        </h3>
        
        {/* Simple Ring / Progress representation */}
        <div style={{
          position: 'relative',
          width: '150px',
          height: '150px',
          borderRadius: '50%',
          background: `conic-gradient(var(--emerald) ${activeCaso.porcentaje_avance}%, var(--bg-tertiary) ${activeCaso.porcentaje_avance}%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1rem',
          boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)'
        }}>
          <div style={{
            width: '125px',
            height: '125px',
            borderRadius: '50%',
            backgroundColor: 'var(--bg-secondary)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <span style={{ fontSize: '2.25rem', fontWeight: '800', color: 'var(--emerald)' }}>
              {activeCaso.porcentaje_avance}%
            </span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>COMPLETADO</span>
          </div>
        </div>

        <span className="badge badge-success" style={{ fontSize: '0.8rem' }}>
          {activeCaso.estado_actual}
        </span>
      </div>

      {siguienteHito ? (
        <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--gold)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--gold)', marginBottom: '0.75rem' }}>
            <Clock size={20} />
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Siguiente Paso Destrabador</h3>
          </div>

          {esTurnoSubir && (
            <div style={{
              backgroundColor: 'rgba(245, 158, 11, 0.15)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              color: '#fbbf24',
              padding: '0.5rem 0.75rem',
              borderRadius: '8px',
              fontSize: '0.9rem',
              fontWeight: '600',
              marginBottom: '1rem',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}>
              <span>✨ ¡Es tu turno!</span>
            </div>
          )}

          {haSubidoDoc && !siguienteHito.completado && (
            <div style={{
              backgroundColor: 'var(--emerald-alpha)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: '#34d399',
              padding: '0.5rem 0.75rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: '500',
              marginBottom: '1rem',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem'
            }}>
              <span>⏳ Ya has subido tu documento. Esperando a los demás</span>
            </div>
          )}

          <h4 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            {siguienteHito.nombre_paso}
          </h4>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Etapa {siguienteHito.num_etapa}: {siguienteHito.nombre_etapa}
          </p>

          {siguienteHito.descripcion && (
            <p style={{ 
              fontSize: '0.8rem', 
              color: 'var(--text-secondary)', 
              marginBottom: '1rem', 
              lineHeight: '1.4',
              backgroundColor: 'var(--bg-tertiary)',
              padding: '0.65rem',
              borderRadius: '6px',
              borderLeft: '2px solid var(--gold)'
            }}>
              {siguienteHito.descripcion}
            </p>
          )}

          <div style={{ 
            backgroundColor: 'var(--bg-tertiary)', 
            padding: '0.85rem', 
            borderRadius: '10px', 
            fontSize: '0.85rem',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Responsable:</span>
              <strong style={{ color: 'var(--text-primary)' }}>{siguienteHito.rol_responsable}</strong>
            </div>
            {siguienteHito.institucion_digital && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', gap: '1rem', textAlign: 'right' }}>
                <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>Ubicación/Medio:</span>
                <span style={{ color: 'var(--text-primary)', fontSize: '0.8rem' }}>{siguienteHito.institucion_digital}</span>
              </div>
            )}
            {siguienteHito.costo && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', gap: '1rem', textAlign: 'right' }}>
                <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>Costo estimado:</span>
                <span style={{ color: 'var(--text-primary)', fontSize: '0.8rem' }}>{siguienteHito.costo}</span>
              </div>
            )}
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', fontStyle: 'italic' }}>
              *Para avanzar, el responsable debe subir la documentación correspondiente o completar la tarea.
            </p>
          </div>

          {esTurnoSubir && (
            <div style={{ marginTop: '1rem' }}>
              <label 
                className="btn btn-primary" 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '0.5rem', 
                  width: '100%', 
                  padding: '0.75rem', 
                  borderRadius: '8px', 
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
              >
                <Upload size={16} />
                <span>Subir Documento Requerido</span>
                <input 
                  type="file" 
                  style={{ display: 'none' }} 
                  onChange={(e) => handleFileUpload(siguienteHito.id, e)} 
                />
              </label>
            </div>
          )}
        </div>
      ) : (
        <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--emerald)', textAlign: 'center' }}>
          <Award size={40} style={{ color: 'var(--emerald)', marginBottom: '0.5rem' }} />
          <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>¡Transacción Exitosa!</h3>
          <p style={{ fontSize: '0.85rem' }}>Todos los 19 hitos han sido completados con éxito. ¡Felicitaciones por tu propiedad!</p>
        </div>
      )}

      {/* Contactos/Participantes Card */}
      <div className="card">
        <h3 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <User size={18} />
          Equipo de Gestión
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Corredor */}
          <div style={{ paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
            <span className="badge badge-info" style={{ fontSize: '0.65rem', marginBottom: '0.25rem' }}>Corredor de Propiedades</span>
            <h4 style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{activeCaso.corredor.nombre_apellidos}</h4>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.4rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <a href={`mailto:${activeCaso.corredor.correo}`} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'inherit', textDecoration: 'none' }}>
                <Mail size={12} /> {activeCaso.corredor.correo}
              </a>
              <a href={`tel:${activeCaso.corredor.telefono}`} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'inherit', textDecoration: 'none' }}>
                <Phone size={12} /> {activeCaso.corredor.telefono}
              </a>
            </div>
          </div>

          {/* Abogado del rol del cliente (si soy comprador, me muestra mi abogado. Si soy vendedor, el suyo) */}
          <div>
            <span className="badge badge-warning" style={{ fontSize: '0.65rem', marginBottom: '0.25rem' }}>
              Mi Abogado Asignado
            </span>
            <h4 style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>
              {user.rol === 'Comprador' 
                ? activeCaso.abogado_comprador.nombre_apellidos 
                : activeCaso.abogado_vendedor.nombre_apellidos
              }
            </h4>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.4rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              <a 
                href={`mailto:${user.rol === 'Comprador' ? activeCaso.abogado_comprador.correo : activeCaso.abogado_vendedor.correo}`} 
                style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'inherit', textDecoration: 'none' }}
              >
                <Mail size={12} /> 
                {user.rol === 'Comprador' ? activeCaso.abogado_comprador.correo : activeCaso.abogado_vendedor.correo}
              </a>
              <a 
                href={`tel:${user.rol === 'Comprador' ? activeCaso.abogado_comprador.telefono : activeCaso.abogado_vendedor.telefono}`} 
                style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'inherit', textDecoration: 'none' }}
              >
                <Phone size={12} /> 
                {user.rol === 'Comprador' ? activeCaso.abogado_comprador.telefono : activeCaso.abogado_vendedor.telefono}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
