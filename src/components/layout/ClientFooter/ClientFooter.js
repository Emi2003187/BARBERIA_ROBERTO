import React, { useState } from 'react';
import styles from './ClientFooter.module.css';

const ClientFooter = ({
  onNewsletterSubscribe,
  onContact,
  onSocialClick,
  onFooterLinkClick
}) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Manejo del formulario de newsletter
  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    if (email && !isLoading) {
      setIsLoading(true);
      
      try {
        // Si se pasa una función desde el padre, la ejecutamos
        if (onNewsletterSubscribe) {
            await onNewsletterSubscribe(email);
        } else {
            // Simulación por defecto si no se pasa función
            await new Promise(resolve => setTimeout(resolve, 1500));
        }
        
        setIsSuccess(true);
        setTimeout(() => {
          setIsSuccess(false);
          setEmail('');
        }, 3000);
      } catch (error) {
        console.error('Fallo en suscripción:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleSocialClick = (platform, href) => {
    if (onSocialClick) onSocialClick(platform, href);
  };

  const handleFooterLinkClick = (e, href, text) => {
    e.preventDefault();
    if (onFooterLinkClick) {
        onFooterLinkClick(href, text);
    } else {
        console.log(`Navegando a ${text} (${href})`);
    }
  };

  // Datos estáticos de reseñas (Podrías moverlos a props si quisieras)
  const reviews = [
    {
      stars: 5,
      title: "Productos y servicio increíbles!",
      text: "Llevo meses usando sus productos y la calidad es excepcional.",
      author: "Maria S."
    },
    {
      stars: 4,
      title: "Gran experiencia",
      text: "Envío rápido y excelente soporte al cliente. ¡Muy recomendado!",
      author: "Juan D."
    },
    {
      stars: 5,
      title: "Me encanta la variedad",
      text: "Tantas opciones geniales para todo tipo de cabello. Definitivamente pediré de nuevo.",
      author: "Sara L."
    }
  ];

  // Helper para renderizar estrellas con estilos modulares
  const renderStars = (count) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span 
        key={i} 
        className={`${styles.star} ${i < count ? styles.filled : ''}`}
      >
        ★
      </span>
    ));
  };

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        
        {/* --- Sección Newsletter --- */}
        <section className={styles['newsletter-section']}>
          <div className={styles['newsletter-content']}>
            <div className={styles['newsletter-text']}>
              <h3>Mantente en contacto</h3>
              <p>Recibe las últimas actualizaciones, ofertas exclusivas y consejos de cuidado.</p>
            </div>
            <form className={styles['newsletter-form']} onSubmit={handleNewsletterSubmit}>
              <input 
                type="email" 
                className={styles['newsletter-input']}
                placeholder="Ingresa tu correo electrónico"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button 
                type="submit" 
                className={`
                    ${styles['newsletter-btn']} 
                    ${isLoading ? styles.loading : ''} 
                    ${isSuccess ? styles.success : ''}
                `}
                disabled={isLoading}
              >
                {isLoading ? 'ENVIANDO...' : isSuccess ? '¡LISTO!' : 'SUSCRIBIRSE'}
              </button>
            </form>
          </div>
        </section>

        {/* --- Sección Reseñas --- */}
        <section className={styles['reviews-section']}>
          <div className={styles['reviews-content']}>
            <div className={styles['overall-rating']}>
              <h4>Opiniones de Clientes</h4>
              <div className={styles.stars}>
                {renderStars(5)}
              </div>
              <div className={styles['rating-text']}>
                4.8 de 5 basado en 2,451 reseñas
                <br />
                <a href="#reviews" onClick={(e) => handleFooterLinkClick(e, "#reviews", "Ver todas")}>
                  Ver todas las reseñas
                </a>
              </div>
            </div>
            
            <div className={styles['reviews-grid']}>
              {reviews.map((review, index) => (
                <div key={index} className={styles['review-card']}>
                  <div className={styles['review-stars']}>
                    {renderStars(review.stars)}
                  </div>
                  <h5>{review.title}</h5>
                  <p>{review.text}</p>
                  <div className={styles['review-author']}>- {review.author}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* --- Enlaces del Footer --- */}
        <section className={styles['footer-links']}>
          <div className={styles['footer-grid']}>
            
            <div className={styles['footer-column']}>
              <h4>Tienda</h4>
              <ul>
                <li><a href="#tools" onClick={(e) => handleFooterLinkClick(e, "#tools", "Herramientas")}>Herramientas</a></li>
                <li><a href="#styling" onClick={(e) => handleFooterLinkClick(e, "#styling", "Estilizado")}>Productos de Estilo</a></li>
                <li><a href="#treatments" onClick={(e) => handleFooterLinkClick(e, "#treatments", "Tratamientos")}>Tratamientos</a></li>
                <li><a href="#accessories" onClick={(e) => handleFooterLinkClick(e, "#accessories", "Accesorios")}>Accesorios</a></li>
              </ul>
            </div>
            
            <div className={styles['footer-column']}>
              <h4>Servicios</h4>
              <ul>
                <li><a href="#consultation" onClick={(e) => handleFooterLinkClick(e, "#consultation", "Consultas")}>Consultas</a></li>
                <li><a href="#appointments" onClick={(e) => handleFooterLinkClick(e, "#appointments", "Agendar Cita")}>Agendar Cita</a></li>
                <li><a href="#virtual" onClick={(e) => handleFooterLinkClick(e, "#virtual", "Estilo Virtual")}>Estilo Virtual</a></li>
              </ul>
            </div>
            
            <div className={styles['footer-column']}>
              <h4>Soporte</h4>
              <ul>
                <li><a href="#help" onClick={(e) => handleFooterLinkClick(e, "#help", "Centro de Ayuda")}>Centro de Ayuda</a></li>
                <li><a href="#shipping" onClick={(e) => handleFooterLinkClick(e, "#shipping", "Envíos")}>Envíos</a></li>
                <li><a href="#returns" onClick={(e) => handleFooterLinkClick(e, "#returns", "Devoluciones")}>Devoluciones</a></li>
              </ul>
            </div>
            
            <div className={styles['footer-column']}>
              <h4>Empresa</h4>
              <ul>
                <li><a href="#about" onClick={(e) => handleFooterLinkClick(e, "#about", "Nosotros")}>Nosotros</a></li>
                <li><a href="#careers" onClick={(e) => handleFooterLinkClick(e, "#careers", "Carreras")}>Carreras</a></li>
                <li><a href="#contact" onClick={(e) => handleFooterLinkClick(e, "#contact", "Contacto")}>Contacto</a></li>
              </ul>
            </div>
            
            {/* Columna Extra (Redes y Contacto) */}
            <div className={styles['footer-column']}>
              <div className={styles['location-selector']}>
                <span style={{fontSize: '1.2rem'}}>🇲🇽</span>
                México
              </div>
              
              <button className={styles['contact-btn']} onClick={onContact}>
                Contáctanos
              </button>
              
              <div className={styles['social-icons']}>
                <a href="#facebook" className={styles['social-icon']} onClick={() => handleSocialClick('Facebook', '#')}>
                  <span>f</span>
                </a>
                <a href="#instagram" className={styles['social-icon']} onClick={() => handleSocialClick('Instagram', '#')}>
                  <span>📷</span>
                </a>
                <a href="#twitter" className={styles['social-icon']} onClick={() => handleSocialClick('Twitter', '#')}>
                  <span>🐦</span>
                </a>
              </div>
            </div>

          </div>
        </section>
      </div>
    </footer>
  );
};

export default ClientFooter;