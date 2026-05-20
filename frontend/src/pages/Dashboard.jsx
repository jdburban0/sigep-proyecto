import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { usuario, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div>
      <div className="header">
        <div className="header-logo">sigep<span>II</span></div>
        <div className="header-right">
          <span>{usuario?.nombre || usuario?.numeroDocumento}</span>
          <span>|</span>
          <Link to="/cambiar-password">Cambiar Contraseña</Link>
          <span>|</span>
          <button onClick={handleLogout}>Cerrar Sesión</button>
        </div>
      </div>
      <div className="navbar">
        {usuario?.rol === 'JTH' && <Link to="/admin">Administración</Link>}
        <Link to="/hoja-vida">Mi Hoja de Vida</Link>
        <Link to="/cambiar-password">Cambiar Contraseña</Link>
      </div>

      <div className="main-layout">
        <div className="content">
          <h2 style={{ marginBottom: 24, color: 'var(--azul)', fontSize: 18 }}>
            Bienvenido, {usuario?.nombre || usuario?.numeroDocumento}
          </h2>

          <div className="dashboard-cards">
            <Link to="/hoja-vida" className="dash-card">
              <div className="icon">📋</div>
              <h3>Mi Hoja de Vida</h3>
            </Link>
            {usuario?.rol === 'JTH' && (
              <Link to="/admin" className="dash-card">
                <div className="icon">👥</div>
                <h3>Administración</h3>
              </Link>
            )}
            <Link to="/hoja-vida?tab=imprimir" className="dash-card" onClick={e => { e.preventDefault(); navigate('/hoja-vida?tab=imprimir') }}>
              <div className="icon">🖨️</div>
              <h3>Imprimir Hoja de Vida</h3>
            </Link>
            <Link to="/cambiar-password" className="dash-card">
              <div className="icon">🔒</div>
              <h3>Cambiar Contraseña</h3>
            </Link>
          </div>
        </div>

        <div className="sidebar">
          <h4>Usuario</h4>
          <div style={{ marginBottom: 16, padding: '8px 0', fontSize: 13, fontWeight: 600, color: 'var(--azul)' }}>
            {usuario?.nombre || usuario?.numeroDocumento}
          </div>
          <button className="sidebar-btn" onClick={() => navigate('/hoja-vida')}>Imprimir Mi Hoja De Vida</button>
          <button className="sidebar-btn" onClick={() => navigate('/hoja-vida')}>Descargar Mi Hoja De Vida</button>
          <hr className="divider" />
          <h4>Otras Opciones</h4>
          <button className="sidebar-btn btn-secondary" style={{ background: 'var(--gris-claro)', color: 'var(--texto)', border: '1px solid var(--borde)' }}>
            Preguntas frecuentes
          </button>
        </div>
      </div>
    </div>
  )
}
