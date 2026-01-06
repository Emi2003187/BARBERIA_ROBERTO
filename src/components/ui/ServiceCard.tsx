import { useCart } from '../../context/CartContext'
import '../../styles/components/ServiceCard.css'

interface ServiceCardProps {
  id: string | number;
  // Estructura antigua (inglés)
  title?: string;
  description?: string;
  price?: number;
  image?: string;
  // Nueva estructura (español)
  nombre?: string;
  descripcion?: string;
  precio?: string | number;
  imagen?: string;
  stock?: number;
  creado_en?: string;
  duration?: string;
  category?: string;
  featured?: boolean;
}

export default function ServiceCard({ 
  id,
  title,
  description,
  price,
  image,
  nombre,
  descripcion,
  precio,
  imagen,
  duration = "30 min",
  category = "General",
  featured = false
}: ServiceCardProps) {
  
  const { addItem } = useCart();

  // Normalización de campos entre estructuras antigua y nueva
  const displayTitle = title ?? nombre ?? 'Sin título';
  const displayDescription = description ?? descripcion ?? '';
  const numericPrice = typeof price === 'number'
    ? price
    : typeof precio === 'string'
      ? parseFloat(precio)
      : typeof precio === 'number'
        ? precio
        : 0;
  const displayImage = image ?? imagen ?? "/api/placeholder/300/200";

  const handleAddToCart = () => {
    addItem({ 
      id: String(id),
      title: displayTitle,
      description: displayDescription,
      price: numericPrice,
      image: displayImage,
      duration,
      category
    });
  };

  return (
    <div className={`service-card ${featured ? 'featured' : ''}`}>
      <div className="service-image">
        <img src={displayImage} alt={displayTitle} />
        <div className="service-category">{category}</div>
      </div>
      
      <div className="service-content">
        <div className="service-header">
          <h3 className="service-title">{displayTitle}</h3>
          <div className="service-duration">{duration}</div>
        </div>
        
        <p className="service-description">{displayDescription}</p>
        
        <div className="service-footer">
          <div className="service-price">
            <span className="currency">$</span>
            <span className="amount">{numericPrice.toFixed(2)}</span>
          </div>
          
          <button 
            className="add-to-cart-btn"
            onClick={handleAddToCart}
          >
            Agregar al Carrito
          </button>
        </div>
      </div>
      
      <div className="service-actions">
        <button className="btn-info">ℹ️ Más Info</button>
        <button className="btn-book">📅 Reservar</button>
      </div>
    </div>
  )
}