import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { membershipService } from '../../services/membershipsService';
import styles from './MyMembershipPage.module.css';
import { ReactComponent as CashbackIcon } from '../../assets/icons/cashback.svg';
import { ReactComponent as DiscountServiceIcon } from '../../assets/icons/discount-service.svg';
import { ReactComponent as DiscountProductIcon } from '../../assets/icons/discount-product.svg';

const MyMembershipPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [subscription, setSubscription] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Cargar suscripción actual
    useEffect(() => {
        const fetchSubscription = async () => {
            if (!user) return;
            try {
                setLoading(true);
                const data = await membershipService.getUserSubscription(user.id);
                
                let activeSub = null;
                
                const list = Array.isArray(data) ? data : (data.results || [data]);

                // Buscamos preferentemente una ACTIVA, sino tomamos la última
                if (list.length > 0) {
                     activeSub = list.find(s => s.estado === 'ACTIVA') || list[0];
                }

                setSubscription(activeSub);

            } catch (err) {
                console.error("Error:", err);
                setError("No se pudo cargar tu información de suscripción.");
            } finally {
                setLoading(false);
            }
        };

        fetchSubscription();
    }, [user]);

    // Cancelar Suscripción
    const handleCancel = async () => {
        if (!subscription) return;
        
        const confirm = window.confirm(
            "¿Estás seguro que deseas cancelar tu membresía?\n\nPerderás tus beneficios al finalizar el periodo actual."
        );
        if (!confirm) return;

        try {
            // Cambiamos estado a 'INACTIVA' (o 'CANCELADA' según tu lógica backend)
            await membershipService.updateSubscriptionStatus(subscription.id, 'CANCELADA');
            
            // Actualizamos localmente
            setSubscription(prev => ({ ...prev, estado: 'CANCELADA' }));
            alert("Tu suscripción ha sido cancelada.");
        } catch (err) {
            alert("Error al cancelar: " + err.message);
        }
    };

    if (loading) return <div className={styles.container}>Cargando suscripción...</div>;
    if (error) return <div className={styles.container}>{error}</div>;

    // Estado: no tiene membresía
    if (!subscription) {
        return (
            <div className={styles.container}>
                <div className={styles.emptyState}>
                    <h2>No tienes una membresía activa</h2>
                    <p>¡Únete al club y disfruta de beneficios exclusivos!</p>
                    <button className={styles.primaryBtn} onClick={() => navigate('/clientes/membresias')}>
                        Ver Planes Disponibles
                    </button>
                </div>
            </div>
        );
    }

    // Estado: tiene membresía
    const { membresia, fecha_inicio, fecha_fin, estado } = subscription;
    const isActive = estado === 'ACTIVA';

    // Si fecha_fin viene nula del backend, la calculamos visualmente
    let displayFechaFin = fecha_fin;
    
    if (!displayFechaFin && fecha_inicio) {
        const start = new Date(fecha_inicio);
        start.setDate(start.getDate() + 30);
        displayFechaFin = start.toISOString().split('T')[0];
    }

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1>Mi Membresía</h1>
            </header>

            <div className={styles.card}>
                <div className={styles.cardHeader}>
                    <span className={styles.planName}>{membresia.nombre}</span>
                    <span className={`${styles.badge} ${isActive ? styles.active : styles.inactive}`}>
                        {estado}
                    </span>
                </div>

                <div className={styles.cardBody}>
                    <p className={styles.description}>{membresia.descripcion}</p>
                    
                    <div className={styles.detailsGrid}>
                        <div className={styles.detailItem}>
                            <label>Costo Mensual</label>
                            <span>${membresia.costo_mensual}</span>
                        </div>
                        <div className={styles.detailItem}>
                            <label>Inicio</label>
                            <span>{fecha_inicio}</span>
                        </div>
                        <div className={styles.detailItem}>
                            <label>Fin / Renovación</label>
                            <span>{displayFechaFin || 'Pendiente'}</span>
                        </div>
                    </div>

                    <div className={styles.benefitsSection}>
                        <h3>Tus Beneficios</h3>
                        <ul className={styles.benefitsList}>
            
                            <li className={styles.benefitItem}>
                                <CashbackIcon className={styles.benefitIcon} />
                                <span>{membresia.cashback_porcentaje}% Cashback en compras</span>
                            </li>
                            
                            <li className={styles.benefitItem}>
                                <DiscountServiceIcon className={styles.benefitIcon} />
                                <span>{membresia.descuento_servicios}% Descuento en servicios</span>
                            </li>
                            
                            <li className={styles.benefitItem}>
                                <DiscountProductIcon className={styles.benefitIcon} />
                                <span>{membresia.descuento_productos}% Descuento en productos</span>
                            </li>

                        </ul>
                    </div>
                </div>

                <div className={styles.cardFooter}>
                    {isActive ? (
                        <button className={styles.dangerBtn} onClick={handleCancel}>
                            Cancelar Membresía
                        </button>
                    ) : (
                        <button className={styles.primaryBtn} onClick={() => navigate('/clientes/membresias')}>
                            Reactivar / Cambiar Plan
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MyMembershipPage;