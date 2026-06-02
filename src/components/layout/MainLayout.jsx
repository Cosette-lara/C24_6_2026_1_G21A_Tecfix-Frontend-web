import React, { useContext } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { LayoutDashboard, BarChart3, LogOut, Shield } from 'lucide-react';

const MainLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-main)' }}>
      {/* Sidebar Fija con Glassmorphism */}
      <aside className="glass-panel" style={{ 
        width: '280px', 
        padding: '2rem 1.5rem', 
        margin: '1.5rem',
        marginRight: '0',
        display: 'flex', 
        flexDirection: 'column', 
        gap: '2.5rem',
        borderRadius: '24px',
        boxShadow: 'var(--shadow-glass)'
      }}>
        {/* Logo / Título */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: '0.5rem' }}>
          <div style={{ 
            backgroundColor: 'var(--color-primary)', 
            color: 'white', 
            width: '40px', 
            height: '40px', 
            borderRadius: '12px', 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            fontWeight: 'bold',
            fontSize: '1.25rem',
            boxShadow: '0 4px 12px rgba(0, 59, 115, 0.3)'
          }}>
            TF
          </div>
          <div>
            <h1 style={{ color: 'var(--color-primary)', fontSize: '1.4rem', fontWeight: '800', letterSpacing: '-0.5px' }}>Tecfix</h1>
            <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--color-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Supervisor Panel</span>
          </div>
        </div>

        {/* Info Usuario */}
        {user && (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '1rem', 
            padding: '1rem', 
            backgroundColor: 'rgba(255, 255, 255, 0.5)', 
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.8)'
          }}>
            <div style={{ 
              width: '45px', 
              height: '45px', 
              borderRadius: '50%', 
              backgroundColor: 'rgba(0, 59, 115, 0.1)', 
              color: 'var(--color-primary)', 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center',
              fontWeight: 'bold'
            }}>
              {user.name ? user.name.charAt(0) : 'S'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <p style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-dark)', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {user.name}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.15rem' }}>
                <Shield size={12} color="var(--color-secondary)" />
                <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--text-light)', textTransform: 'capitalize' }}>
                  {user.role}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Menú de Navegación */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
          <NavLink 
            to="/dashboard" 
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              padding: '0.9rem 1.25rem',
              borderRadius: '14px',
              fontSize: '0.95rem',
              fontWeight: '600',
              color: isActive ? 'white' : 'var(--text-light)',
              backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
              transition: 'all 0.3s ease',
              boxShadow: isActive ? '0 4px 15px rgba(0, 59, 115, 0.2)' : 'none'
            })}
          >
            <LayoutDashboard size={20} />
            Dashboard
          </NavLink>

          <NavLink 
            to="/reportes" 
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              padding: '0.9rem 1.25rem',
              borderRadius: '14px',
              fontSize: '0.95rem',
              fontWeight: '600',
              color: isActive ? 'white' : 'var(--text-light)',
              backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
              transition: 'all 0.3s ease',
              boxShadow: isActive ? '0 4px 15px rgba(0, 59, 115, 0.2)' : 'none'
            })}
          >
            <BarChart3 size={20} />
            Reportes
          </NavLink>
        </nav>

        {/* Botón Logout */}
        <button 
          onClick={handleLogout}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            gap: '0.75rem', 
            padding: '0.9rem', 
            borderRadius: '14px', 
            border: '1px solid rgba(239, 68, 68, 0.2)', 
            backgroundColor: 'rgba(239, 68, 68, 0.05)', 
            color: 'var(--status-rejected)', 
            fontWeight: '700',
            fontSize: '0.95rem',
            width: '100%',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'var(--status-rejected)';
            e.currentTarget.style.color = 'white';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.05)';
            e.currentTarget.style.color = 'var(--status-rejected)';
          }}
        >
          <LogOut size={18} />
          Cerrar Sesión
        </button>
      </aside>

      {/* Contenido Principal */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', padding: '1.5rem 1.5rem 1.5rem 0' }}>
        <header className="glass-panel" style={{ 
          padding: '1.25rem 2rem', 
          marginBottom: '1.5rem', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          borderRadius: '20px',
          boxShadow: 'var(--shadow-glass)',
          marginLeft: '1.5rem'
        }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--color-primary)' }}>Plataforma Web Tecfix</h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-light)', fontWeight: '500' }}>Gestión Operacional y de Mantenimiento</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ 
              padding: '0.5rem 1rem', 
              borderRadius: '30px', 
              backgroundColor: 'rgba(16, 185, 129, 0.1)', 
              color: 'var(--status-resolved)', 
              fontSize: '0.8rem', 
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--status-resolved)', display: 'inline-block' }}></span>
              Servicio Activo
            </div>
          </div>
        </header>
        
        <main style={{ flex: 1, padding: '0 0 0 1.5rem', overflowY: 'auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
