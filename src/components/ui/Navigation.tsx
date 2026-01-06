import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import '../../styles/components/Navigation.css'

interface NavigationProps {
  type?: 'catalog' | 'admin'
}

export default function Navigation({ type = 'catalog' }: NavigationProps) {
  const { state, toggleCart } = useCart();

  if (type === 'admin') {
    return (
      <nav className="admin-nav">
        <div className="admin-nav-header">
          <h2>Panel de Barberos</h2>
        </div>
        <ul className="admin-nav-menu">
          <li>
            <Link to="/admin">Tablero</Link>
          </li>
          <li>
            <Link to="/admin/appointments">Citas</Link>
          </li>
          <li>
            <Link to="/admin/services">Servicios</Link>
          </li>
          <li>
            <Link to="/admin/customers">Clientes</Link>
          </li>
          <li>
            <Link to="/admin/reports">Reportes</Link>
          </li>
          <li>
            <Link to="/">Volver al Catálogo</Link>
          </li>
        </ul>
      </nav>
    )
  }

  return (
    <nav className="catalog-nav">
      <div className="catalog-nav-container">
        <Link to="/" className="logo">
          <h1>Barbershop</h1>
        </Link>
        
        <ul className="catalog-nav-menu">
          <li>
            <Link to="/catalog">Servicios</Link>
          </li>
          <li>
            <Link to="/catalog/booking">Reservar Cita</Link>
          </li>
          <li>
            <Link to="/catalog/cart">Carrito</Link>
          </li>
          <li>
            <Link to="/admin">Administración</Link>
          </li>
        </ul>
        
        <div className="catalog-nav-actions">
          <button className="cart-button" onClick={toggleCart}>
            🛒 <span className="cart-count">{state.totalItems}</span>
          </button>
          <button className="menu-button">☰</button>
        </div>
      </div>
    </nav>
  )
}