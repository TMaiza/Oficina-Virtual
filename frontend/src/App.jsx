import React, { useState, useEffect } from 'react';
import { authService, casoService } from './services/api';
import Login from './pages/Login';
import CorredorDashboard from './components/CorredorDashboard';
import AbogadoDashboard from './components/AbogadoDashboard';
import ClienteDashboard from './components/ClienteDashboard';
import CarpetaDeTitulos from './components/CarpetaDeTitulos';
import { Home, FileText, Users, LogOut, CheckSquare } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [casos, setCasos] = useState([]);
  const [selectedCasoId, setSelectedCasoId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('casos'); // 'casos' or 'documentos'

  // Load profile and cases on startup
  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      fetchCasos();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchCasos = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await casoService.getCasos();
      setCasos(data);
      if (data.length > 0) {
        if (!selectedCasoId || !data.some(c => c.id === selectedCasoId)) {
          setSelectedCasoId(data[0].id);
        }
      } else {
        setSelectedCasoId(null);
      }
    } catch (e) {
      console.error("Error loading cases", e);
      if (e.response?.status === 401) {
        handleLogout();
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Polling for updates every 5 seconds when user is logged in
  useEffect(() => {
    if (!user) return;
    
    const interval = setInterval(() => {
      fetchCasos(true);
    }, 5000);
    
    return () => clearInterval(interval);
  }, [user, selectedCasoId]);

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    fetchCasos();
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    setCasos([]);
    setSelectedCasoId(null);
    setActiveView('casos');
  };

  const activeCaso = casos.find(c => c.id === selectedCasoId) || null;

  if (!user) {
    return (
      <div className="app-layout full-screen">
        <Login onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  // Define side navigation icons & links
  const renderSidebar = () => {
    const isClient = user.rol === 'Comprador' || user.rol === 'Vendedor';
    if (isClient) return null; // Client view does not have sidebar (optimized for mobile web)

    return (
      <aside className="sidebar">
        <div>
          <div className="sidebar-brand">
            <Home size={22} />
            <span>OFICINA VIRTUAL</span>
          </div>

          <ul className="sidebar-menu">
            <li 
              className={`sidebar-item ${activeView === 'casos' ? 'active' : ''}`}
              onClick={() => setActiveView('casos')}
              style={{ cursor: 'pointer' }}
            >
              <CheckSquare size={20} />
              <span>Casos Inmobiliarios</span>
            </li>
            <li 
              className={`sidebar-item ${activeView === 'documentos' ? 'active' : ''}`}
              onClick={() => setActiveView('documentos')}
              style={{ cursor: 'pointer' }}
            >
              <FileText size={20} />
              <span>Carpeta de Títulos</span>
            </li>
            
            {casos.length > 1 && (
              <div style={{ padding: '0.5rem 1rem' }}>
                <label className="form-label" style={{ fontSize: '0.7rem' }}>CAMBIAR CASO</label>
                <select 
                  className="form-select" 
                  style={{ width: '100%', padding: '0.4rem', fontSize: '0.8rem', marginTop: '0.2rem' }}
                  value={selectedCasoId || ''}
                  onChange={(e) => setSelectedCasoId(Number(e.target.value))}
                >
                  {casos.map(c => (
                    <option key={c.id} value={c.id} style={{ background: 'var(--bg-secondary)' }}>
                      Vitacura #{c.id}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </ul>
        </div>

        <div>
          <div className="sidebar-user" style={{ marginBottom: '1rem' }}>
            <div className="avatar">
              {user.nombre_apellidos.charAt(0)}
            </div>
            <div className="user-info">
              <span className="user-name">{user.nombre_apellidos}</span>
              <span className="user-role">{user.rol}</span>
            </div>
          </div>

          <button 
            onClick={handleLogout} 
            className="btn btn-secondary" 
            style={{ width: '100%', gap: '0.5rem', fontSize: '0.85rem', padding: '0.6rem' }}
          >
            <LogOut size={16} />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>
    );
  };

  const renderDashboardByRole = () => {
    if (loading) {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
          <p>Cargando datos del sistema...</p>
        </div>
      );
    }

    switch (user.rol) {
      case 'Corredor':
        return (
          <CorredorDashboard 
            user={user} 
            casos={casos} 
            activeCaso={activeCaso} 
            onCasoCreated={fetchCasos} 
            refreshCaso={fetchCasos}
          />
        );
      case 'Abogado Comprador':
      case 'Abogado Vendedor':
        return (
          <AbogadoDashboard 
            user={user} 
            activeCaso={activeCaso}
            refreshCaso={fetchCasos}
          />
        );
      case 'Comprador':
      case 'Vendedor':
        return (
          <ClienteDashboard 
            user={user} 
            activeCaso={activeCaso} 
            onLogout={handleLogout}
            refreshCaso={fetchCasos}
          />
        );
      default:
        return <div>Rol no configurado. Contacte al administrador.</div>;
    }
  };

  const renderMainContent = () => {
    if (activeView === 'documentos') {
      return (
        <CarpetaDeTitulos 
          user={user} 
          activeCaso={activeCaso} 
          refreshCaso={fetchCasos} 
        />
      );
    }
    return renderDashboardByRole();
  };

  const isClient = user.rol === 'Comprador' || user.rol === 'Vendedor';

  return (
    <div className="app-layout">
      {renderSidebar()}
      <main className={`main-content ${isClient ? 'full-screen' : ''}`}>
        {renderMainContent()}
      </main>
    </div>
  );
}
