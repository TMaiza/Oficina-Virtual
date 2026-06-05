import React, { useState } from 'react';
import { authService, casoService } from '../services/api';
import { Home, Key, Mail, ShieldAlert, Trash2 } from 'lucide-react';

export default function Login({ onLoginSuccess }) {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await authService.login(correo, password);
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (email) => {
    setError('');
    setLoading(true);
    try {
      const data = await authService.login(email, 'password');
      onLoginSuccess(data.user);
    } catch (err) {
      setError('Error en login rápido');
    } finally {
      setLoading(false);
    }
  };

  const handleResetDatabase = async () => {
    if (!window.confirm('¿Está seguro de que desea eliminar todos los casos y documentos? Esta acción no se puede deshacer.')) {
      return;
    }
    setLoading(true);
    setError('');
    try {
      await casoService.clearAllCasos();
      alert('Base de datos reseteada con éxito. Todos los casos y documentos han sido borrados.');
    } catch (err) {
      setError(err.message || 'Error al resetear la base de datos');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card animate-fade-in" style={{ width: '450px', padding: '2.5rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '60px',
          height: '60px',
          borderRadius: '16px',
          backgroundColor: 'var(--emerald-alpha)',
          color: 'var(--emerald)',
          marginBottom: '1rem'
        }}>
          <Home size={32} />
        </div>
        <h2 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>OFICINA VIRTUAL</h2>
        <p style={{ fontSize: '0.9rem' }}>Gestión Colaborativa de Compraventa Inmobiliaria</p>
      </div>

      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          backgroundColor: 'var(--danger-alpha)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          color: '#fca5a5',
          padding: '0.75rem 1rem',
          borderRadius: '12px',
          marginBottom: '1.5rem',
          fontSize: '0.85rem'
        }}>
          <ShieldAlert size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div className="form-group">
          <label className="form-label">Correo Electrónico</label>
          <div style={{ position: 'relative' }}>
            <input
              type="email"
              className="form-input"
              style={{ width: '100%' }}
              placeholder="ejemplo@correo.com"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Contraseña</label>
          <input
            type="password"
            className="form-input"
            style={{ width: '100%' }}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem' }}
          disabled={loading}
        >
          {loading ? 'Iniciando sesión...' : 'Ingresar'}
        </button>
      </form>

      <div style={{ margin: '2rem 0 1.5rem', position: 'relative', textAlign: 'center' }}>
        <hr style={{ borderColor: 'var(--border-color)', borderStyle: 'solid' }} />
        <span style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: 'var(--bg-secondary)',
          padding: '0 0.75rem',
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
          fontWeight: 600
        }}>ACCESO RÁPIDO</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <button
          onClick={() => handleQuickLogin('tomas@oficina.cl')}
          className="btn btn-secondary"
          style={{ width: '100%', fontSize: '0.85rem', padding: '0.65rem 1rem' }}
        >
          <strong>Corredor de Propiedades</strong>
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          <button
            onClick={() => handleQuickLogin('abogado_comprador@gmail.com')}
            className="btn btn-secondary"
            style={{ width: '100%', fontSize: '0.85rem', padding: '0.65rem' }}
          >
            Abogado Comprador
          </button>
          <button
            onClick={() => handleQuickLogin('abogado_vendedor@gmail.com')}
            className="btn btn-secondary"
            style={{ width: '100%', fontSize: '0.85rem', padding: '0.65rem' }}
          >
            Abogado Vendedor
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
          <button
            onClick={() => handleQuickLogin('comprador@gmail.com')}
            className="btn btn-secondary"
            style={{ width: '100%', fontSize: '0.85rem', padding: '0.65rem' }}
          >
            Comprador
          </button>
          <button
            onClick={() => handleQuickLogin('vendedor@gmail.com')}
            className="btn btn-secondary"
            style={{ width: '100%', fontSize: '0.85rem', padding: '0.65rem' }}
          >
            Vendedor
          </button>
        </div>

        <button
          onClick={handleResetDatabase}
          className="btn btn-secondary"
          style={{
            width: '100%',
            fontSize: '0.85rem',
            padding: '0.65rem',
            marginTop: '1rem',
            borderColor: 'rgba(239, 68, 68, 0.4)',
            backgroundColor: 'rgba(239, 68, 68, 0.05)',
            color: '#fca5a5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}
          disabled={loading}
        >
          <Trash2 size={16} />
          <span>Borrar Todos los Casos Activos</span>
        </button>
      </div>
    </div>
  );
}
