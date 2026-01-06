import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { userService } from '../../services/userService';
import styles from '../ClientProfilePage/ClientProfilePage.module.css';
import { ReactComponent as CameraIcon } from '../../assets/icons/photo-icon.svg';
import { findForbiddenWord, getFriendlyErrorMessage } from '../../utils/validations';

const BarberProfilePage = () => {
    const { user } = useAuth(); 
    
    const [profileData, setProfileData] = useState(null); 
    const [loading, setLoading] = useState(true);

    const isDisabled = 1;
    
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isNewProfile, setIsNewProfile] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    
    const [coreUser, setCoreUser] = useState(null);
    const [formData, setFormData] = useState({});

    // Carga inicial
    useEffect(() => {
        const loadProfile = async () => {
            setLoading(true);
            try {
                const fullUserData = await authService.getCurrentUser();
                setCoreUser(fullUserData);

                // Verificamos perfil de BARBERO
                if (fullUserData && fullUserData.perfil_barbero) {
                    // CASO A: TIENE PERFIL
                    const profileId = fullUserData.perfil_barbero.id;
                    const data = await userService.getBarberById(profileId);
                    setProfileData(data);
                    
                    setFormData({
                        // Datos Usuario (Core)
                        nombres: data.usuario.nombres,
                        apellidos: data.usuario.apellidos,
                        email: data.usuario.correo,
                        username: data.usuario.username,
                        
                        // Datos Perfil (Barbero)
                        telefono: data.telefono,
                        especialidad: data.especialidad,
                        experiencia_anios: data.experiencia_anios,
                    });
                    setIsNewProfile(false);
                } else {
                    // CASO B: NO TIENE PERFIL (Onboarding)
                    console.log("Barbero nuevo: Iniciando creación de perfil.");
                    
                    setFormData({
                        nombres: fullUserData.nombres || '',
                        apellidos: fullUserData.apellidos || '',
                        email: fullUserData.correo || '',
                        username: fullUserData.username || '',
                        // Campos vacíos específicos
                        telefono: '',
                        especialidad: '',
                        experiencia_anios: '',
                    });
                    
                    setIsNewProfile(true);
                    setIsEditing(true); 
                    
                    setProfileData({
                        usuario: fullUserData 
                    });
                }
            } catch (error) {
                console.error("Error cargando perfil:", error);
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked, files } = e.target;
        let finalValue = value;

        if (type === 'checkbox') finalValue = checked;
        else if (type === 'file') finalValue = files[0];

        // Nombres/Apellidos: solo letras y espacios
        if (name === 'nombres' || name === 'apellidos') {
            if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/.test(value)) return;
        }

        // Teléfono: formateo visual
        if (name === 'telefono') {
            const numbersOnly = value.replace(/[^\d]/g, '');
            if (numbersOnly.length < 4) finalValue = numbersOnly;
            else if (numbersOnly.length < 7) finalValue = `(${numbersOnly.slice(0,3)}) ${numbersOnly.slice(3)}`;
            else finalValue = `(${numbersOnly.slice(0,3)}) ${numbersOnly.slice(3,6)} ${numbersOnly.slice(6,10)}`;
        }

        setFormData({ ...formData, [name]: finalValue });

        if (fieldErrors[name]) setFieldErrors({ ...fieldErrors, [name]: null });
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
        if (formData.experiencia_anios && parseInt(formData.experiencia_anios, 10) < 0) {
            errors.experiencia_anios = 'La experiencia debe ser un número positivo.';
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

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        try {
            await userService.updateUserImage(profileData.usuario.id, file);
            const objectUrl = URL.createObjectURL(file);
            setProfileData(prev => ({
                ...prev,
                usuario: { ...prev.usuario, imagen: objectUrl }
            }));
            alert("Foto actualizada.");
        } catch (error) {
            alert("Error al subir imagen: " + error.message);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const coreData = {
                nombres: formData.nombres,
                apellidos: formData.apellidos,
                email: formData.email,
                username: formData.username
            };

            // Datos específicos de Barbero
            const extendedData = {
                telefono: formData.telefono,
                especialidad: formData.especialidad,
                experiencia_anios: formData.experiencia_anios,
                max_clientes_dia: 8, 
                tiempo_maximo_cliente: 60
            };

            if (isNewProfile) {
                // CREAR
                const createProfileData = {
                    usuario_id: coreUser.id,
                    ...extendedData,
                    max_clientes_dia: 8,
                    tiempo_maximo_cliente: 60
                };

                const validationErrors = validateForm();
                if (Object.keys(validationErrors).length > 0) {
                    setFieldErrors(validationErrors);
                    setIsSaving(false);
                    return;
                }

                await Promise.all([
                    userService.updateCoreUser(coreUser.id, coreData),
                    userService.createBarberProfile(createProfileData)
                ]);

                alert("¡Perfil de Barbero creado exitosamente!");
                window.location.reload();

            } else {
                // ACTUALIZAR
                const validationErrors = validateForm();
                if (Object.keys(validationErrors).length > 0) {
                    setFieldErrors(validationErrors);
                    setIsSaving(false);
                    return;
                }

                await Promise.all([
                        userService.updateCoreUser(profileData.usuario.id, coreData),
                        userService.updateBarberProfile(profileData.id, extendedData)
                    ]);

                alert("Perfil actualizado.");
                setIsEditing(false);
                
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
            {/* Sidebar */}
            <aside className={styles.sidebar}>
                <div className={styles.imageWrapper}>
                    {profileData.usuario.imagen ? (
                        <img 
                            src={profileData.usuario.imagen} 
                            alt="Perfil" 
                            className={styles.profileImage} 
                            onError={(e) => {
                                e.target.style.display = 'none'; 
                                e.target.nextSibling.style.display = 'flex'; 
                            }}
                        />
                    ) : (
                        <div className={styles.placeholderAvatar}>
                            <i className="fa-solid fa-user-tie"></i>
                        </div>
                    )}
                    <label className={styles.cameraButton} title="Cambiar foto">
                        <CameraIcon style={{width:'20px', fill:'white'}} />
                        <input 
                            type="file" 
                            accept="image/*" 
                            style={{display:'none'}} 
                            onChange={handleImageChange}
                        />
                    </label>
                </div>
                
                <h2 className={styles.userName}>{formData.nombres} {formData.apellidos}</h2>
                <span className={styles.userRole} style={{backgroundColor:'#1B76FC', color:'white'}}>
                    {isNewProfile ? 'NUEVO BARBERO' : 'BARBERO PRO'}
                </span>
            </aside>

            {/* Content */}
            <main className={styles.content}>
                <div className={styles.sectionCard}>
                    <div className={styles.headerRow}>
                        <h2>{isNewProfile ? 'Configura tu Perfil Profesional' : 'Información Profesional'}</h2>
                        {!isNewProfile && !isEditing && (
                            <button className={styles.editButton} onClick={() => setIsEditing(true)}>
                                Editar
                            </button>
                        )}
                    </div>

                    <div className={styles.formGrid}>
                        {/* Datos Personales */}
                        <div className={styles.formGroup}>
                            <label>Nombre(s)</label>
                            <input className={styles.input} name="nombres" value={formData.nombres} onChange={handleChange} disabled={!isEditing} />
                            {fieldErrors.nombres && <span style={{color: 'red', fontSize: '0.8rem'}}>{fieldErrors.nombres}</span>}
                        </div>
                        <div className={styles.formGroup}>
                            <label>Apellidos</label>
                            <input className={styles.input} name="apellidos" value={formData.apellidos} onChange={handleChange} disabled={!isEditing} />
                            {fieldErrors.apellidos && <span style={{color: 'red', fontSize: '0.8rem'}}>{fieldErrors.apellidos}</span>}
                        </div>
                        <div className={styles.formGroup}>
                            <label>Usuario</label>
                            <input className={styles.input} name="username" value={formData.username} onChange={handleChange} disabled={!isEditing} />
                            {fieldErrors.username && <span style={{color: 'red', fontSize: '0.8rem'}}>{fieldErrors.username}</span>}
                        </div>
                        <div className={styles.formGroup}>
                            <label>Correo</label>
                            <input className={styles.input} name="email" value={formData.email} onChange={handleChange} disabled={isDisabled} />
                            {fieldErrors.email && <span style={{color: 'red', fontSize: '0.8rem'}}>{fieldErrors.email}</span>}
                        </div>

                        {/* DATOS ESPECÍFICOS DE BARBERO */}
                        <div className={styles.formGroup}>
                            <label>Teléfono de Contacto</label>
                            <input className={styles.input} name="telefono" value={formData.telefono || ''} onChange={handleChange} disabled={!isEditing} placeholder="Para clientes" />
                            {fieldErrors.telefono && <span style={{color: 'red', fontSize: '0.8rem'}}>{fieldErrors.telefono}</span>}
                        </div>
                        
                        <div className={styles.formGroup}>
                            <label>Años de Experiencia</label>
                            <input 
                                type="number"
                                className={styles.input} 
                                name="experiencia_anios" 
                                value={formData.experiencia_anios || ''} 
                                onChange={handleChange} 
                                disabled={!isEditing}
                                placeholder="Ej. 5" 
                            />
                            {fieldErrors.experiencia_anios && <span style={{color: 'red', fontSize: '0.8rem'}}>{fieldErrors.experiencia_anios}</span>}
                        </div>

                        <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                            <label>Especialidad</label>
                            <input 
                                className={styles.input} 
                                name="especialidad" 
                                value={formData.especialidad || ''} 
                                onChange={handleChange} 
                                disabled={!isEditing}
                                placeholder="Ej. Fade, Barba, Diseños, Tijera..."
                            />
                        </div>
                    </div>

                    {isEditing && (
                        <div className={styles.actions}>
                            {!isNewProfile && (
                                <button className={styles.cancelBtn} onClick={() => setIsEditing(false)}>Cancelar</button>
                            )}
                            <button className={styles.saveBtn} onClick={handleSave} disabled={isSaving}>
                                {isSaving ? 'Guardando...' : (isNewProfile ? 'Crear Perfil' : 'Guardar Cambios')}
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default BarberProfilePage;