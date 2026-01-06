import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <main className="home-main">
      <div className="home-container">
        <div className="home-content">
          <h1 className="home-title">Bienvenido a Barbershop</h1>
          <p className="home-subtitle">Servicios profesionales de barbería con reservas en línea</p>
          
          <div className="home-actions">
            <Link to="/catalog" className="btn primary">
              Ver Servicios
            </Link>
            <Link to="/admin" className="btn secondary">
              Panel de Administración
            </Link>
            <Link to="/catalog/manage" className="btn secondary" style={{ marginLeft: '0.5rem' }}>
              Gestión de Catálogo
            </Link>
          </div>
          
          <div className="features-preview">
            <div className="feature-item">
              <span className="feature-icon">✂️</span>
              <span>Cortes Profesionales</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📅</span>
              <span>Reservas en Línea</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">💳</span>
              <span>Pagos Seguros</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
