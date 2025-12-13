import React from 'react';
import styles from './AdminHomePage.module.css';
import Header from '../../components/layout/Header/Header.js';
import Sidemenu from '../../components/layout/Sidemenu/Sidemenu.js';

import imgCita from '../../assets/images/card-cita.jpg';
import imgCatalogo from '../../assets/images/card-catalogo.jpg';
import imgMembresia from '../../assets/images/card-membresia.jpg';

import { useAuth } from '../../context/AuthContext.js';

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div className={styles['home-page-container']}>
      {/*<Navbar />*/}

      <main className={styles['main-content']}>
        <header className={styles['welcome-header']}>
          {/* Agrega el texto de bienvenida */}
          <h1>¡Bienvenido, {user ? user.nombres : 'Cliente'}!</h1>
        </header>

        <section className={styles['features-grid']}>
          {/* Card 1: Agendar Cita */}
          <div className={styles['feature-card']}>
            <img src={imgCita} alt='Hombre recibiendo un corte de barba' className={styles['card-image']} />
            <div className={styles['card-text']}>
              <p>Agenda una cita con nosotros</p>
            </div>
          </div>

          {/* Card 2: Explorar Catálogo */}
          <div className={styles['feature-card']}>
            <img src={imgCatalogo} alt='Productos de barbería' className={styles['card-image']} />
            <div className={styles['card-text']}>
              <p>Explora nuestro catálogo de productos</p>
            </div>
          </div>
          
          {/* Card 3: Suscripción a Membresía */}
          <div className={styles['feature-card']}>
            <img src={imgMembresia} alt='Cliente mostrando una app de membresía' className={styles['card-image']} />
            <div className={styles['card-text']}>
              <p>¿Deseas ser un cliente estrella? ¡Suscríbete a una membresía!</p>
            </div>
          </div>
        </section>

        {/* Agrega el texto al banner */}
        <section className={styles['promo-banner']}>
          <h2>¡Visita nuestras instalaciones hoy mismo!</h2>
        </section>
      </main>
    </div>
  );
};

export default HomePage;