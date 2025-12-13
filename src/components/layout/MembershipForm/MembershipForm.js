import React, { useState, useEffect } from 'react';
import { membershipService } from '../../../services/membershipsService';
import { catalogService } from '../../../services/catalogService';
import styles from './MembershipForm.module.css'; // Necesitaremos crear estilos

// Estado inicial para la info base
const defaultBaseForm = {
    nombre: '',
    costo_mensual: '',
    descripcion: '',
    horas_atencion_dia: '',
    cashback_porcentaje: '',
    descuento_servicios: '',
    descuento_productos: ''
};

const MembershipForm = ({ onClose, initialData }) => {
    // Pestaña activa: 'general', 'servicios', 'productos'
    const [activeTab, setActiveTab] = useState('general');
    // Bandera para saber si modificamos las listas
    const [hasChanges, setHasChanges] = useState(false);

    const [isLoadingData, setIsLoadingData] = useState(false);
    
    // Datos del formulario base
    const [formData, setFormData] = useState(defaultBaseForm);
    
    // Catálogos (para los dropdowns)
    const [allServices, setAllServices] = useState([]);
    const [allProducts, setAllProducts] = useState([]);

    // Listas actuales de la membresía (para la tabla)
    const [includedServices, setIncludedServices] = useState([]);
    const [includedProducts, setIncludedProducts] = useState([]);

    // Estados para los inputs de "Agregar Item"
    const [selectedServiceId, setSelectedServiceId] = useState('');
    const [serviceIsCourtesy, setServiceIsCourtesy] = useState(false);
    const [selectedProductId, setSelectedProductId] = useState('');
    const [productIsCourtesy, setProductIsCourtesy] = useState(false);

    const isEditing = initialData && initialData.id;
    // Si estamos creando, NO podemos pasar de la pestaña general
    const canEditItems = isEditing; 

    // Carga inicial
    useEffect(() => {
        const loadData = async () => {
            try {
                setIsLoadingData(true);

                // Carga catálogos (Siempre)
                const [servicesData, productsData] = await Promise.all([
                    catalogService.getAllServices(),
                    catalogService.getAllProducts()
                ]);
                setAllServices(servicesData);
                setAllProducts(productsData);

                // Si es edición, carga datos frescos de la membresía
                if (isEditing) {
                    // Pedimos los datos frescos por ID
                    const freshMembership = await membershipService.getMembershipById(initialData.id);
                   
                    setFormData({
                        nombre: freshMembership.nombre,
                        costo_mensual: freshMembership.costo_mensual,
                        descripcion: freshMembership.descripcion,
                        horas_atencion_dia: freshMembership.horas_atencion_dia,
                        cashback_porcentaje: freshMembership.cashback_porcentaje,
                        descuento_servicios: freshMembership.descuento_servicios,
                        descuento_productos: freshMembership.descuento_productos
                    });
                    // Cargamos las listas frescas
                    setIncludedServices(freshMembership.servicios_incluidos || []);
                    setIncludedProducts(freshMembership.productos_incluidos || []);
                }
            } catch (error) {
                console.error("Error cargando datos", error);
                alert("Error al cargar los datos actualizados.");
            } finally {
                setIsLoadingData(false);
            }
        };

        loadData();
    }, [initialData, isEditing]); // Se ejecuta al abrir el modal


    // Manejadores base
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleBaseSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await membershipService.updateMembership(initialData.id, formData);
                alert('Información general actualizada');
                onClose(true); // Refrescar
            } else {
                const newMem = await membershipService.createMembership(formData);
                alert(`Membresía "${newMem.nombre}" creada. Ahora puedes agregar servicios y productos.`);
                onClose(true); 
            }
        } catch (error) {
            alert('Error al guardar: ' + error.message);
        }
    };

    // Manejadores de items
    
    // Agregar Servicio
    const handleAddService = async () => {
        if (!selectedServiceId) return;
        try {
            const payload = {
                membresia_id: initialData.id,
                servicio_id: selectedServiceId,
                es_cortesia: serviceIsCourtesy
            };

            const newRelation = await membershipService.addServiceToMembership(payload);
            
            // Refrescamos la lista local manualmente o recargando todo
            const serviceObj = allServices.find(s => s.id === parseInt(selectedServiceId));
            
            // Actualización optimista de la tabla
            setIncludedServices(prev => [...prev, {
              id: newRelation.id,
              servicio: serviceObj,
              es_cortesia: serviceIsCourtesy,
            }]);
            
            //alert('Servicio agregado');
            setSelectedServiceId('');
            setServiceIsCourtesy(false);
            setHasChanges(true);
        } catch (error) {
            alert('Error al agregar servicio: ' + error.message);
        }
    };

    // Agregar Producto
    const handleAddProduct = async () => {
        if (!selectedProductId) return;
        try {
            const payload = {
                membresia_id: initialData.id,
                producto_id: selectedProductId,
                es_cortesia: productIsCourtesy
            };
            
            const newRelation = await membershipService.addProductToMembership(payload);

            const productObj = allProducts.find(p => p.id === parseInt(selectedProductId));

            setIncludedProducts(prev => [...prev, {
              id: newRelation.id,
              producto: productObj,
              es_cortesia: productIsCourtesy
            }]);

            //alert('Producto agregado');
            setSelectedProductId('');
            setProductIsCourtesy(false);
            setHasChanges(true);
        } catch (error) {
            alert('Error al agregar producto: ' + error.message);
        }
    };

    // Eliminar Servicio
    const handleRemoveService = async (relationId) => {
        if (!window.confirm("¿Quitar este servicio de la membresía?")) return;
        try {
            await membershipService.removeServiceFromMembership(relationId);
            
            // Actualiza la tabla localmente
            setIncludedServices(prev => prev.filter(item => item.id !== relationId));
            setHasChanges(true);
        } catch (error) {
            alert("Error al eliminar: " + error.message);
        }
    };

    // Eliminar Producto
    const handleRemoveProduct = async (relationId) => {
        if (!window.confirm("¿Quitar este producto de la membresía?")) return;
        try {
            await membershipService.removeProductFromMembership(relationId);
            
            setIncludedProducts(prev => prev.filter(item => item.id !== relationId));
            setHasChanges(true);
        } catch (error) {
            alert("Error al eliminar: " + error.message);
        }
    };

    return (
        <div className={styles.formContainer}>
            <h2 className={styles.title}>
                {isEditing ? `Gestionar Membresía: ${formData.nombre}` : 'Nueva Membresía'}
            </h2>

            {isLoadingData ? (
              <div style={{textAlign: 'center', padding: '40px'}}>Cargando datos actualizados...</div>
            ) : (  
              <>
            {/* --- PESTAÑAS --- */}
            <div className={styles.tabs}>
                <button 
                    className={`${styles.tab} ${activeTab === 'general' ? styles.active : ''}`}
                    onClick={() => setActiveTab('general')}
                >
                    General
                </button>
                <button 
                    className={`${styles.tab} ${activeTab === 'servicios' ? styles.active : ''}`}
                    onClick={() => setActiveTab('servicios')}
                    disabled={!canEditItems}
                >
                    Servicios
                </button>
                <button 
                    className={`${styles.tab} ${activeTab === 'productos' ? styles.active : ''}`}
                    onClick={() => setActiveTab('productos')}
                    disabled={!canEditItems}
                >
                    Productos
                </button>
            </div>

            {/* --- CONTENIDO PESTAÑA GENERAL --- */}
            {activeTab === 'general' && (
                <form onSubmit={handleBaseSubmit} className={styles.tabContent}>
                    <div className={styles.row}>
                        <div className={styles.group} style={{ flex: 2 }}>
                            <label>Nombre</label>
                            <input 
                                name="nombre" 
                                value={formData.nombre} 
                                onChange={handleChange} 
                                required 
                                placeholder="Ej. Premium"
                            />
                        </div>
                        <div className={styles.group}>
                            <label>Costo Mensual</label>
                            <input 
                                type="number" 
                                name="costo_mensual" 
                                value={formData.costo_mensual} 
                                onChange={handleChange} 
                                placeholder="0.00"
                            />
                        </div>
                        {/* --- NUEVO CAMPO AQUÍ --- */}
                        <div className={styles.group}>
                            <label title="Horas de atención preferencial por día">Hrs. Atención</label>
                            <input 
                                type="number" 
                                name="horas_atencion_dia" 
                                value={formData.horas_atencion_dia} 
                                onChange={handleChange}
                                placeholder="Ej. 3" 
                            />
                        </div>
                    </div>
                    
                    <div className={styles.group}>
                        <label>Descripción</label>
                        <textarea name="descripcion" value={formData.descripcion} onChange={handleChange} rows="3" />
                    </div>

                    <div className={styles.row}>
                        <div className={styles.group}>
                            <label>% Cashback</label>
                            <input type="number" name="cashback_porcentaje" value={formData.cashback_porcentaje} onChange={handleChange} />
                        </div>
                        <div className={styles.group}>
                            <label>% Desc. Servicios</label>
                            <input type="number" name="descuento_servicios" value={formData.descuento_servicios} onChange={handleChange} />
                        </div>
                        <div className={styles.group}>
                            <label>% Desc. Productos</label>
                            <input type="number" name="descuento_productos" value={formData.descuento_productos} onChange={handleChange} />
                        </div>
                    </div>

                    <div className={styles.actions}>
                        <button type="submit" className={styles.btnPrimary}>
                            {isEditing ? 'Guardar Cambios' : 'Crear Membresía'}
                        </button>
                        <button onClick={() => onClose(hasChanges)} className={styles.btnCancel}>Cerrar</button>
                    </div>
                </form>
            )}

            {/* Pestaña Servicios */}
            {activeTab === 'servicios' && (
                <div className={styles.tabContent}>
                    {/* BARRA DE AGREGAR */}
                    <div className={styles.addBar}>
                        <select 
                            value={selectedServiceId} 
                            onChange={(e) => setSelectedServiceId(e.target.value)}
                            className={styles.select}
                        >
                            <option value="">-- Seleccionar Servicio --</option>
                            {allServices.map(s => (
                                <option key={s.id} value={s.id}>{s.nombre} - ${s.precio}</option>
                            ))}
                        </select>
                        
                        <label className={styles.checkboxLabel}>
                            <input 
                                type="checkbox" 
                                checked={serviceIsCourtesy} 
                                onChange={(e) => setServiceIsCourtesy(e.target.checked)} 
                            />
                            Es Cortesía
                        </label>

                        <button onClick={handleAddService} className={styles.btnAdd}>Agregar</button>
                    </div>

                    {/* TABLA DE SERVICIOS INCLUIDOS */}
                    <table className={styles.miniTable}>
                        <thead>
                            <tr>
                                <th>Servicio</th>
                                <th>Tipo</th>
                                <th>Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {includedServices.length === 0 ? (
                                <tr><td colSpan="3" style={{textAlign:'center'}}>No hay servicios incluidos</td></tr>
                            ) : (
                                includedServices.map((item, idx) => (
                                    <tr key={idx}>
                                        <td>{item.servicio.nombre}</td>
                                        <td>
                                            {item.es_cortesia 
                                                ? <span className={styles.tagGreen}>Cortesía</span> 
                                                : <span className={styles.tagBlue}>Bonificado</span>}
                                        </td>
                                        <td>
                                          <button 
                                            className={styles.btnDelete}
                                            onClick={() => handleRemoveService(item.id)}
                                          >
                                            Eliminar
                                          </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Pestaña Productos*/}
            {activeTab === 'productos' && (
                <div className={styles.tabContent}>
                    <div className={styles.addBar}>
                        <select 
                            value={selectedProductId} 
                            onChange={(e) => setSelectedProductId(e.target.value)}
                            className={styles.select}
                        >
                            <option value="">-- Seleccionar Producto --</option>
                            {allProducts.map(p => (
                                <option key={p.id} value={p.id}>{p.nombre} (Stock: {p.stock})</option>
                            ))}
                        </select>
                        
                        <label className={styles.checkboxLabel}>
                            <input 
                                type="checkbox" 
                                checked={productIsCourtesy} 
                                onChange={(e) => setProductIsCourtesy(e.target.checked)} 
                            />
                            Es Cortesía
                        </label>

                        <button onClick={handleAddProduct} className={styles.btnAdd}>Agregar</button>
                    </div>

                    <table className={styles.miniTable}>
                        <thead>
                            <tr>
                                <th>Producto</th>
                                <th>Tipo</th>
                                <th>Acción</th>
                            </tr>
                        </thead>
                        <tbody>
                            {includedProducts.length === 0 ? (
                                <tr><td colSpan="3" style={{textAlign:'center'}}>No hay productos incluidos</td></tr>
                            ) : (
                                includedProducts.map((item, idx) => (
                                    <tr key={idx}>
                                        <td>{item.producto.nombre}</td>
                                        <td>
                                            {item.es_cortesia 
                                                ? <span className={styles.tagGreen}>Cortesía</span> 
                                                : <span className={styles.tagBlue}>Descuento</span>}
                                        </td>
                                        <td>
                                          <button 
                                            className={styles.btnDelete}
                                            onClick={() => handleRemoveProduct(item.id)} // <--- CONECTADO
                                          >
                                            Eliminar
                                          </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
            
            <div className={styles.footer}>
                
            </div>
            </>
            )}

            
        </div>
    );
};

export default MembershipForm;