import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import MembershipCard from '../../components/common/MembershipCard/MembershipCard';
import { membershipService } from '../../services/membershipsService';
import styles from './ClientMembershipsPage.module.css';

const ClientMembershipsPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [subscribingId, setSubscribingId] = useState(null);
    
    // Guardamos la suscripción activa actual (si existe)
    const [currentActiveSub, setCurrentActiveSub] = useState(null);

    // Mapeo (Se mantiene igual que antes)
    const mapApiDataToCard = (apiPlan) => {
        const price = parseFloat(apiPlan.costo_mensual) === 0 ? 'Gratis' : `$${apiPlan.costo_mensual} MX`;
        
        const features = [];
        if (parseFloat(apiPlan.cashback_porcentaje) > 0) features.push(`${parseFloat(apiPlan.cashback_porcentaje)}% en Cashback`);
        if (parseFloat(apiPlan.descuento_servicios) > 0) features.push(`${parseFloat(apiPlan.descuento_servicios)}% Descuento Servicios`);
        if (apiPlan.servicios_incluidos?.length > 0) {
            const count = apiPlan.servicios_incluidos.length;
            features.push(count === 1 ? '1 Servicio incluido' : `${count} Servicios incluidos`);
        }
        if (apiPlan.productos_incluidos?.length > 0) {
            const count = apiPlan.productos_incluidos.length;
            features.push(count === 1 ? '1 Producto incluido' : `${count} Productos incluidos`);
        }
        return {
            id: apiPlan.id,
            title: apiPlan.nombre,
            price: price,
            description: apiPlan.descripcion,
            features: features,
            idealFor: parseFloat(apiPlan.costo_mensual) > 299 ? 'Experiencia de lujo.' : 'Beneficios exclusivos.',
            highlighted: parseFloat(apiPlan.costo_mensual) > 0 && parseFloat(apiPlan.costo_mensual) < 250
        };
    };

    // Traemos Planes Y Suscripción Actual
    useEffect(() => {
        const loadPageData = async () => {
            try {
                setLoading(true);

                // Carga paralela: Planes disponibles y Suscripción del usuario
                const [membresiasData, userSubsData] = await Promise.all([
                    membershipService.getAllMemberships(),
                    user ? membershipService.getUserSubscription(user.id) : Promise.resolve([])
                ]);

                // A. Procesar Planes
                const rawList = Array.isArray(membresiasData) ? membresiasData : (membresiasData.results || [membresiasData]);
                const formattedPlans = rawList.map(mapApiDataToCard);
                formattedPlans.sort((a, b) => {
                    const priceA = a.price === 'Gratis' ? 0 : parseFloat(a.price.replace('$',''));
                    const priceB = b.price === 'Gratis' ? 0 : parseFloat(b.price.replace('$',''));
                    return priceA - priceB;
                });
                setPlans(formattedPlans);

                // B. Procesar Suscripción Actual (Buscar la ACTIVA)
                if (user) {
                    const subsList = Array.isArray(userSubsData) ? userSubsData : (userSubsData.results || [userSubsData]);
                    const active = subsList.find(s => s.estado === 'ACTIVA');
                    setCurrentActiveSub(active || null);
                }

            } catch (err) {
                console.error("Error cargando datos:", err);
                setError("No se pudo cargar la información necesaria.");
            } finally {
                setLoading(false);
            }
        };

        loadPageData();
    }, [user]);

    // Lógica de suscripción
    const handleSubscribe = async (newPlanId, newPlanName) => {
        if (!user) {
            alert("Debes iniciar sesión para suscribirte.");
            return;
        }

        // Verificación: ¿Ya tiene ESTE mismo plan?
        if (currentActiveSub && currentActiveSub.membresia.id === newPlanId) {
            alert(`Ya tienes activa la membresía ${newPlanName}. Ve a 'Mi Membresía' para gestionarla.`);
            return;
        }

        // Verificación: ¿Tiene OTRO plan activo?
        let confirmMessage = `¿Deseas suscribirte al plan ${newPlanName}?`;
        
        if (currentActiveSub) {
            confirmMessage = `Actualmente tienes el plan "${currentActiveSub.membresia.nombre}" activo.\n\nAl suscribirte a ${newPlanName}, tu plan anterior se cancelará automáticamente.\n\n¿Deseas continuar con el cambio?`;
        }

        if (!window.confirm(confirmMessage)) return;

        try {
            setSubscribingId(newPlanId);

            // PASO A: Si existe una activa, la cancelamos primero (Reemplazo)
            if (currentActiveSub) {
                console.log("Cancelando plan anterior...", currentActiveSub.id);
                await membershipService.updateSubscriptionStatus(currentActiveSub.id, 'CANCELADA');
            }

            // PASO B: Creamos la nueva
            const todayObj = new Date();
            const startDate = todayObj.toISOString().split('T')[0];

            const endDateObj = new Date();
            endDateObj.setDate(todayObj.getDate() + 30);
            const endDate = endDateObj.toISOString().split('T')[0];

            const payload = {
                usuario_id: user.id,
                membresia_id: newPlanId,
                fecha_inicio: startDate,
                fecha_fin: endDate,
                estado: 'ACTIVA'
            };

            await membershipService.subscribeUser(payload);

            alert(`¡Todo listo! Has cambiado al plan ${newPlanName}.`);
            navigate('/clientes/mi-membresia');

        } catch (err) {
            console.error("Error al procesar suscripción:", err);
            alert("Hubo un error al intentar cambiar de plan. Por favor intenta de nuevo.");
            window.location.reload();
        } finally {
            setSubscribingId(null);
        }
    };

    if (loading) return <div className={styles['loading-container']}>Cargando opciones...</div>;
    if (error) return <div className={styles['error-container']}>{error}</div>;

    return (
        <div className={styles['memberships-page']}>
            <main className={styles['memberships-content']}>
                <header className={styles['page-header']}>
                    <h1>Opciones de Membresías</h1>
                    <p>Elige el plan perfecto para tu estilo</p>
                </header>
                
                <section className={styles['memberships-grid']}>
                    {plans.map((plan) => {
                        // Detectar si es el plan actual
                        const isCurrentPlan = currentActiveSub && currentActiveSub.membresia.id === plan.id;
                        
                        return (
                            <div 
                                key={plan.id} 
                                // Aplicamos clase especial si es el actual
                                className={isCurrentPlan ? styles['active-card-wrapper'] : styles['card-wrapper']}
                            >
                                {/* Renderizamos la etiqueta visual SOLO si es el actual */}
                                {isCurrentPlan && (
                                    <div className={styles['current-plan-badge']}>
                                        <i className="fa-solid fa-check-circle"></i> Tu Plan Actual
                                    </div>
                                )}

                                <MembershipCard 
                                    title={plan.title}
                                    price={plan.price}
                                    description={plan.description}
                                    features={plan.features}
                                    idealFor={plan.idealFor}
                                    isHighlighted={plan.isHighlighted && !isCurrentPlan} 
                                    
                                    onSubscribe={() => handleSubscribe(plan.id, plan.title)}
                                    isLoading={subscribingId === plan.id}

                                    // Props Dinámicas
                                    buttonText={isCurrentPlan ? "Plan Activo" : "Obtener Plan"}
                                    isDisabled={isCurrentPlan} // Deshabilita el botón si es el plan actual
                                />
                            </div>
                        );
                    })}
                </section>
            </main>
        </div>
    );
};

export default ClientMembershipsPage;