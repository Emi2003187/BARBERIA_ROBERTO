import React, { useState } from 'react';
import '../../styles/components/Footer.css';

export interface FooterProps {
  onNewsletterSubscribe?: (email: string) => void;
  onContact?: () => void;
  onSocialClick?: (platform: string, href: string) => void;
  onFooterLinkClick?: (href: string, text: string) => void;
}

const Footer: React.FC<FooterProps> = ({
  onNewsletterSubscribe,
  onContact,
  onSocialClick,
  onFooterLinkClick
}) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email && !isLoading) {
      setIsLoading(true);
      
      try {
        onNewsletterSubscribe && await onNewsletterSubscribe(email);
        setIsSuccess(true);
        setTimeout(() => {
          setIsSuccess(false);
          setEmail('');
        }, 3000);
      } catch (error) {
        console.error('Newsletter subscription failed:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSocialClick = (platform: string, href: string) => {
    onSocialClick && onSocialClick(platform, href);
  };

  const handleFooterLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string, text: string) => {
    e.preventDefault();
    onFooterLinkClick && onFooterLinkClick(href, text);
  };

  const handleContactClick = () => {
    onContact && onContact();
  };

  const reviews = [
    {
      stars: 5,
      title: "¡Productos y servicio increíbles!",
      text: "He estado usando sus productos durante meses y la calidad es sobresaliente.",
      author: "Maria S."
    },
    {
      stars: 4,
      title: "Gran experiencia",
      text: "Envío rápido y excelente atención al cliente. ¡Muy recomendado!",
      author: "John D."
    },
    {
      stars: 5,
      title: "Me encanta la variedad",
      text: "Muchas opciones excelentes para todo tipo de cabello. Definitivamente volveré a comprar.",
      author: "Sarah L."
    }
  ];

  const renderStars = (count: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={`star ${i < count ? 'filled' : ''}`}>★</span>
    ));
  };

  return (
    <footer className="footer">
      <div className="container">
        {/* Sección de Newsletter */}
        <section className="newsletter-section">
          <div className="newsletter-content">
            <div className="newsletter-text">
              <h3>Mantente en contacto con nosotros</h3>
              <p>Recibe las últimas novedades sobre nuevos productos, ofertas exclusivas y consejos de cuidado capilar directamente en tu correo.</p>
            </div>
            <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
              <input 
                type="email" 
                className="newsletter-input"
                placeholder="Ingresa tu correo electrónico"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button 
                type="submit" 
                className={`newsletter-btn ${isLoading ? 'loading' : ''} ${isSuccess ? 'success' : ''}`}
                disabled={isLoading}
              >
                {isLoading ? 'ENVIANDO...' : isSuccess ? '¡SUSCRITO!' : 'SUSCRIBIRSE'}
              </button>
            </form>
          </div>
        </section>

        {/* Sección de Reseñas */}
        <section className="reviews-section">
          <div className="reviews-content">
            <div className="overall-rating">
              <h4>Reseñas de Clientes</h4>
              <div className="stars">
                {renderStars(5)}
              </div>
              <div className="rating-text">
                4.8 de 5 basado en 2,451 reseñas
                <br />
                <a href="#reviews" onClick={(e) => handleFooterLinkClick(e, "#reviews", "See all reviews")}>
                  Ver todas las reseñas
                </a>
              </div>
            </div>
            
            <div className="reviews-grid">
              {reviews.map((review, index) => (
                <div key={index} className="review-card">
                  <div className="review-stars">
                    {renderStars(review.stars)}
                  </div>
                  <h5>{review.title}</h5>
                  <p>{review.text}</p>
                  <div className="review-author">- {review.author}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Enlaces del Footer */}
        <section className="footer-links">
          <div className="footer-grid">
            <div className="footer-column">
              <h4>Tienda</h4>
              <ul>
                <li><a href="#hair-tools" onClick={(e) => handleFooterLinkClick(e, "#hair-tools", "Herramientas para el Cabello")}>Herramientas para el Cabello</a></li>
                <li><a href="#styling" onClick={(e) => handleFooterLinkClick(e, "#styling", "Productos de Styling")}>Productos de Styling</a></li>
                <li><a href="#treatments" onClick={(e) => handleFooterLinkClick(e, "#treatments", "Tratamientos Capilares")}>Tratamientos Capilares</a></li>
                <li><a href="#accessories" onClick={(e) => handleFooterLinkClick(e, "#accessories", "Accesorios")}>Accesorios</a></li>
                <li><a href="#sets" onClick={(e) => handleFooterLinkClick(e, "#sets", "Sets de Regalo")}>Sets de Regalo</a></li>
              </ul>
            </div>
            
            <div className="footer-column">
              <h4>Servicios</h4>
              <ul>
                <li><a href="#consultation" onClick={(e) => handleFooterLinkClick(e, "#consultation", "Consulta Capilar")}>Consulta Capilar</a></li>
                <li><a href="#appointments" onClick={(e) => handleFooterLinkClick(e, "#appointments", "Reservar Cita")}>Reservar Cita</a></li>
                <li><a href="#virtual" onClick={(e) => handleFooterLinkClick(e, "#virtual", "Styling Virtual")}>Styling Virtual</a></li>
                <li><a href="#maintenance" onClick={(e) => handleFooterLinkClick(e, "#maintenance", "Mantenimiento de Herramientas")}>Mantenimiento de Herramientas</a></li>
              </ul>
            </div>
            
            <div className="footer-column">
              <h4>Soporte</h4>
              <ul>
                <li><a href="#help" onClick={(e) => handleFooterLinkClick(e, "#help", "Centro de Ayuda")}>Centro de Ayuda</a></li>
                <li><a href="#shipping-info" onClick={(e) => handleFooterLinkClick(e, "#shipping-info", "Información de Envío")}>Información de Envío</a></li>
                <li><a href="#returns" onClick={(e) => handleFooterLinkClick(e, "#returns", "Devoluciones")}>Devoluciones</a></li>
                <li><a href="#warranty" onClick={(e) => handleFooterLinkClick(e, "#warranty", "Garantía")}>Garantía</a></li>
                <li><a href="#size-guide" onClick={(e) => handleFooterLinkClick(e, "#size-guide", "Guía de Tallas")}>Guía de Tallas</a></li>
              </ul>
            </div>
            
            <div className="footer-column">
              <h4>Compañía</h4>
              <ul>
                <li><a href="#about" onClick={(e) => handleFooterLinkClick(e, "#about", "Sobre Nosotros")}>Sobre Nosotros</a></li>
                <li><a href="#careers" onClick={(e) => handleFooterLinkClick(e, "#careers", "Trabaja con Nosotros")}>Trabaja con Nosotros</a></li>
                <li><a href="#press" onClick={(e) => handleFooterLinkClick(e, "#press", "Prensa")}>Prensa</a></li>
                <li><a href="#sustainability" onClick={(e) => handleFooterLinkClick(e, "#sustainability", "Sostenibilidad")}>Sostenibilidad</a></li>
                <li><a href="#affiliates" onClick={(e) => handleFooterLinkClick(e, "#affiliates", "Afiliados")}>Afiliados</a></li>
              </ul>
            </div>
            
            <div className="footer-column">
              <div className="location-selector">
                <span className="flag">🇺🇸</span>
                Estados Unidos
                <span className="dropdown-arrow">⌄</span>
              </div>
              
              <button className="contact-btn" onClick={handleContactClick}>
                Contáctanos
              </button>
              
              <div className="social-icons">
                <a href="#facebook" className="social-icon" onClick={() => handleSocialClick('Facebook', '#facebook')}>
                  <span>f</span>
                </a>
                <a href="#instagram" className="social-icon" onClick={() => handleSocialClick('Instagram', '#instagram')}>
                  <span>📷</span>
                </a>
                <a href="#youtube" className="social-icon" onClick={() => handleSocialClick('YouTube', '#youtube')}>
                  <span>▶</span>
                </a>
                <a href="#twitter" className="social-icon" onClick={() => handleSocialClick('Twitter', '#twitter')}>
                  <span>🐦</span>
                </a>
                <a href="#tiktok" className="social-icon" onClick={() => handleSocialClick('TikTok', '#tiktok')}>
                  <span>🎵</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </footer>
  );
};

export default Footer;