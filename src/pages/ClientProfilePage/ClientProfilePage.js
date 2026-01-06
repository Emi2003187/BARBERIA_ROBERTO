import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext'; // Para obtener el ID inicial
import { userService } from '../../services/userService';
import { authService } from '../../services/authService';
import styles from './ClientProfilePage.module.css';
import { ReactComponent as CameraIcon } from '../../assets/icons/photo-icon.svg';
import { findForbiddenWord, getFriendlyErrorMessage } from '../../utils/validations';

const ClientProfilePage = () => {
    const { user, login } = useAuth(); // 'login' sirve para actualizar el contexto si cambiamos datos críticos
    
    // Estados de datos
    const [profileData, setProfileData] = useState(null); // Datos combinados
    const [loading, setLoading] = useState(true);
    
    // Estados de edición
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const isDisabled = 1;

    // Errores por campo (validación)
    const [fieldErrors, setFieldErrors] = useState({});

    // Bandera para saber si es un perfil nuevo
    const [isNewProfile, setIsNewProfile] = useState(false);

    // Datos del usuario base (ID, nombre) necesarios para crear el perfil
    const [coreUser, setCoreUser] = useState(null);
    
    // Estado temporal para formulario
    const [formData, setFormData] = useState({});

    // Carga Inicial
    useEffect(() => {
        const loadProfile = async () => {
            setLoading(true);
            try {
                console.log("--- 1. INICIANDO CARGA DE PERFIL ---");
                
                const fullUserData = await authService.getCurrentUser();
                console.log("--- 2. USUARIO ACTUAL (Auth):", fullUserData); 
                
                // Guardamos los datos base del usuario (necesarios para el ID al crear)
                setCoreUser(fullUserData);

                if (fullUserData && fullUserData.perfil_cliente) {
                    // CASO A: TIENE PERFIL (Lógica existente)
                    const profileId = fullUserData.perfil_cliente.id;
                    const userId = fullUserData.id; // El ID del usuario real
                    
                    console.log(`--- 3. DATOS DETECTADOS: UserID: ${userId}, ProfileID: ${profileId}`);

                    // AQUÍ ESTÁ LA SOSPECHA: ¿Qué endpoint estamos llamando y con qué ID?
                    console.log(`--- 4. LLAMANDO A userService.getProfileByUserId(${userId})...`);
                    
                    const data = await userService.getProfileByUserId(userId);
                    
                    console.log("--- 5. RESPUESTA DE LA API (DATA):", data);

                    const perfilEncontrado = Array.isArray(data) ? data[0] : data;

                    console.log("--- 6. PERFIL PROCESADO:", perfilEncontrado);

                    setProfileData(perfilEncontrado);
                    
                    setFormData({
                        nombres: perfilEncontrado.usuario.nombres,
                        apellidos: perfilEncontrado.usuario.apellidos,
                        email: perfilEncontrado.usuario.correo,
                        username: perfilEncontrado.usuario.username,
                        telefono: perfilEncontrado.telefono || '',
                        direccion: perfilEncontrado.direccion || '',
                        preferencias: perfilEncontrado.preferencias || '',
                    });
                    setIsNewProfile(false);
                } else {
                    // CASO B: NO TIENE PERFIL (Onboarding)
                    console.log("--- 3B. NO HAY PERFIL DE CLIENTE (Usuario Nuevo) ---");
                    console.log("Usuario nuevo: Iniciando creación de perfil.");
                    
                    // Pre-llenamos con lo que sabemos de la cuenta de usuario
                    setFormData({
                        nombres: fullUserData.nombres || '',
                        apellidos: fullUserData.apellidos || '',
                        email: fullUserData.correo || '',
                        username: fullUserData.username || '',
                        telefono: '',
                        direccion: '',
                        preferencias: '',
                    });
                    
                    // Activamos modo "Nuevo" y "Editando" automáticamente
                    setIsNewProfile(true);
                    setIsEditing(true); 
                    
                    // Creamos un objeto dummy para que no falle el renderizado de la imagen/nombre
                    setProfileData({
                        usuario: fullUserData // Usamos los datos base para mostrar nombre/foto
                    });
                }
            } catch (error) {
                console.error("--- ERROR EN CARGA ---", error);
                console.error("Error cargando:", error);
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, []);

    // Manejo de Inputs con Masking y Validación parcial
    const handleChange = (e) => {
        const { name, value, type, checked, files } = e.target;
        let finalValue = value;

        if (type === 'checkbox') finalValue = checked;
        else if (type === 'file') finalValue = files[0];

        // Nombres/Apellidos: solo letras y espacios
        if (name === 'nombres' || name === 'apellidos') {
            if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/.test(value)) {
                return; // rechazamos caracteres inválidos
            }
        }

        // Teléfono: formateo visual (XXX) XXX XXXX
        if (name === 'telefono') {
            const numbersOnly = value.replace(/[^\d]/g, '');
            if (numbersOnly.length < 4) finalValue = numbersOnly;
            else if (numbersOnly.length < 7) finalValue = `(${numbersOnly.slice(0,3)}) ${numbersOnly.slice(3)}`;
            else finalValue = `(${numbersOnly.slice(0,3)}) ${numbersOnly.slice(3,6)} ${numbersOnly.slice(6,10)}`;
        }

        setFormData(prev => ({ ...prev, [name]: finalValue }));

        // Limpiar error si existía
        if (fieldErrors[name]) {
            setFieldErrors({ ...fieldErrors, [name]: null });
        }
    };

    const validateForm = () => {
        const errors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formData.nombres) errors.nombres = 'El nombre es requerido.';
        if (!formData.apellidos) errors.apellidos = 'Los apellidos son requeridos.';
        if (formData.email && !emailRegex.test(formData.email)) errors.email = 'Formato de correo inválido.';
        if (formData.telefono) {
            const numbersOnly = formData.telefono.replace(/[^\d]/g, '');
            if (numbersOnly.length !== 10) errors.telefono = 'El teléfono debe contener 10 dígitos.';
        }

        // Validar Username prohibido
        if (formData.username) {
            const lowerUser = formData.username.toLowerCase();
            if (lowerUser.includes('admin') || lowerUser.includes('root') || lowerUser.includes('superuser')) {
                errors.username = "No se permite el uso de palabras reservadas como 'admin'.";
            }
        }
        
        // Validar Username con lista negra
        const palabraEncontrada = findForbiddenWord(formData.username);
        if (palabraEncontrada) {
            errors.username = `El nombre de usuario no es válido (contiene una palabra prohibida).`;
        }
        
        // Validar Nombres
        if (findForbiddenWord(formData.nombres)) {
            errors.nombres = "El nombre contiene términos no permitidos.";
        }
        
        // Validar apellidos
        if (findForbiddenWord(formData.apellidos)) {
            errors.apellidos = "Los apellidos contienen términos no permitidos.";
        }

        return errors;
    };

    // Manejo de Imagen (Subida inmediata)
    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            // Subimos la imagen directamente al endpoint /usuarios/
            await userService.updateUserImage(profileData.usuario.id, file);
            
            // Recargamos la vista local (truco rápido: leer el archivo localmente)
            // O idealmente, volver a pedir el perfil a la API
            const objectUrl = URL.createObjectURL(file);
            setProfileData(prev => ({
                ...prev,
                usuario: { ...prev.usuario, imagen: objectUrl }
            }));
            alert("Imagen de perfil actualizada.");
        } catch (error) {
            alert("Error al subir imagen: " + error.message);
        }
    };

    // Guardado General
    const handleSave = async () => {
        setIsSaving(true);
        try {
            // Lógica común: Datos para /api/usuarios/
            const coreData = {
                nombres: formData.nombres,
                apellidos: formData.apellidos,
                email: formData.email,
                username: formData.username
            };

            if (isNewProfile) {
                // --- FLUJO DE CREACIÓN ---
                
                // Datos para CREAR el perfil
                const createProfileData = {
                    usuario_id: coreUser.id,
                    telefono: formData.telefono,
                    direccion: formData.direccion,
                    preferencias: formData.preferencias,
                };

                // Ejecutamos Actualizar Usuario (Core) + Crear Perfil (Nuevo)
                const validationErrors = validateForm();
                if (Object.keys(validationErrors).length > 0) {
                    setFieldErrors(validationErrors);
                    setIsSaving(false);
                    return;
                }

                await Promise.all([
                        userService.updateCoreUser(coreUser.id, coreData),
                        userService.createClientProfile(createProfileData)
                    ]);

                alert("¡Perfil creado exitosamente! Bienvenido.");
                
                // Recargamos la página para que el sistema reconozca el nuevo perfil limpio
                window.location.reload();

            } else {
                // --- FLUJO DE EDICIÓN ---
                const coreUserId = profileData.usuario.id;
                const profileId = profileData.id;

                const extendedData = {
                    telefono: formData.telefono,
                    direccion: formData.direccion,
                    preferencias: formData.preferencias
                };

                const validationErrors = validateForm();
                if (Object.keys(validationErrors).length > 0) {
                    setFieldErrors(validationErrors);
                    setIsSaving(false);
                    return;
                }

                await Promise.all([
                        userService.updateCoreUser(profileData.usuario.id, coreData),
                        userService.updateUserProfile(profileId, extendedData)
                    ]);

                alert("Perfil actualizado correctamente.");
                setIsEditing(false);
                
                // Actualización optimista
                setProfileData(prev => ({
                    ...prev,
                    usuario: { ...prev.usuario, ...coreData },
                    ...extendedData
                }));
            }

        } catch (error) {
            console.error("Error al guardar:", error);
            console.error(error);
            const mensajeAmigable = getFriendlyErrorMessage(error);        
            alert(mensajeAmigable);
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) return <div style={{padding:'40px', textAlign:'center'}}>Cargando...</div>;

    return (
        <div className={styles.pageContainer}>

            {/* --- COLUMNA IZQUIERDA (Sidebar) --- */}
            <aside className={styles.sidebar}>
                <div className={styles.imageWrapper}>
                    
                    {/* LÓGICA CONDICIONAL DE IMAGEN */}
                    {profileData.usuario.imagen ? (
                        <img 
                            src={profileData.usuario.imagen} 
                            alt="Perfil" 
                            className={styles.profileImage} 
                            // Manejador de error por si la URL del backend se rompe
                            onError={(e) => {
                                e.target.style.display = 'none'; // Oculta la img rota
                                e.target.nextSibling.style.display = 'flex'; // Muestra el placeholder (si estuviera adyacente)
                                // La forma más limpia en React es cambiar un estado 'imageError',
                                // pero para este caso, el ternario de arriba suele bastar si 'imagen' es null.
                            }}
                        />
                    ) : (
                        // PLACEHOLDER (Se muestra si imagen es null o string vacío)
                        <div className={styles.placeholderAvatar}>
                            {/* Icono de usuario genérico */}
                            <i className="fa-solid fa-user"></i>
                        </div>
                    )}

                    {/* Botón de cámara (input oculto) */}
                    <label htmlFor="imageInput" className={styles.cameraButton} title="Cambiar foto">
                        <CameraIcon style={{width:'20px', fill:'white'}} />
                    </label>
                    <input 
                        type="file" 
                        id="imageInput" 
                        accept="image/*" 
                        style={{display:'none'}} 
                        onChange={handleImageChange}
                    />
                </div>
                
                <h2 className={styles.userName}>{formData.nombres} {formData.apellidos}</h2>
                <span className={styles.userRole}>
                    {isNewProfile ? 'NUEVO MIEMBRO' : 'CLIENTE'}
                </span>
                
                <p style={{marginTop:'20px', fontSize:'0.9rem', color:'#888'}}>
                    Miembro desde: {new Date(profileData.usuario.fecha_registro).toLocaleDateString()}
                </p>
            </aside>

            {/* --- COLUMNA DERECHA (Formulario) --- */}
            <main className={styles.content}>
                <div className={styles.sectionCard}>
                    <div className={styles.headerRow}>
                        <h2>
                            {isNewProfile ? 'Completa tu Perfil' : 'Información Personal'}
                        </h2>
                        {/* El botón Editar solo aparece si NO es perfil nuevo (porque en nuevo ya estamos editando) */}
                        {!isNewProfile && !isEditing && (
                            <button className={styles.editButton} onClick={() => setIsEditing(true)}>
                                Editar Perfil
                            </button>
                        )}
                    </div>

                    <div className={styles.formGrid}>
                        {/* Nombres y Apellidos */}
                        <div className={styles.formGroup}>
                            <label>Nombre(s)</label>
                            <input 
                                className={styles.input} 
                                name="nombres"
                                value={formData.nombres} 
                                onChange={handleChange} 
                                disabled={!isEditing}
                            />
                            {fieldErrors.nombres && <span style={{color: 'red', fontSize: '0.8rem'}}>{fieldErrors.nombres}</span>}
                        </div>
                        <div className={styles.formGroup}>
                            <label>Apellidos</label>
                            <input 
                                className={styles.input} 
                                name="apellidos"
                                value={formData.apellidos} 
                                onChange={handleChange} 
                                disabled={!isEditing}
                            />
                            {fieldErrors.apellidos && <span style={{color: 'red', fontSize: '0.8rem'}}>{fieldErrors.apellidos}</span>}
                        </div>

                        {/* Datos de Cuenta */}
                        <div className={styles.formGroup}>
                            <label>Usuario</label>
                            <input 
                                className={styles.input} 
                                name="username"
                                value={formData.username} 
                                onChange={handleChange} 
                                disabled={!isEditing} // A veces el username no se debe editar
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label>Correo Electrónico</label>
                            <input 
                                className={styles.input} 
                                name="email"
                                value={formData.email} 
                                onChange={handleChange} 
                                disabled={isDisabled}
                            />
                            {fieldErrors.email && <span style={{color: 'red', fontSize: '0.8rem'}}>{fieldErrors.email}</span>}
                        </div>

                        {/* Datos de Contacto */}
                        <div className={styles.formGroup}>
                            <label>Teléfono</label>
                            <input 
                                className={styles.input} 
                                name="telefono"
                                value={formData.telefono || ''} 
                                onChange={handleChange} 
                                disabled={!isEditing}
                                placeholder="Agrega tu número"
                            />
                            {fieldErrors.telefono && <span style={{color: 'red', fontSize: '0.8rem'}}>{fieldErrors.telefono}</span>}
                        </div>
                        <div className={styles.formGroup}>
                            <label>Dirección</label>
                            <input 
                                className={styles.input} 
                                name="direccion"
                                value={formData.direccion || ''} 
                                onChange={handleChange} 
                                disabled={!isEditing}
                                placeholder="Calle, Número, Colonia"
                            />
                        </div>

                        {/* Preferencias (Full Width) */}
                        <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                            <label>Preferencias o Notas para el Barbero</label>
                            <textarea 
                                className={styles.input} 
                                name="preferencias"
                                value={formData.preferencias || ''} 
                                onChange={handleChange} 
                                disabled={!isEditing}
                                rows="3"
                                placeholder="Ej. Prefiero el agua tibia, soy alérgico al talco..."
                            />
                        </div>
                    </div>

                    {/* Botones de Acción */}
                    {isEditing && (
                        <div className={styles.actions}>
                            {!isNewProfile && (
                                <button className={styles.cancelBtn} onClick={() => setIsEditing(false)}>
                                    Cancelar
                                </button>
                            )}
                            <button 
                                className={styles.saveBtn} 
                                onClick={handleSave}
                                disabled={isSaving}
                            >
                                {isSaving ? 'Guardando...' : (isNewProfile ? 'Crear Perfil' : 'Guardar Cambios')}
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default ClientProfilePage;