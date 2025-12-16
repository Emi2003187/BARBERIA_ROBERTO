import React, { useState, useEffect } from 'react';
import { userService } from '../../../services/userService';
import styles from './UserForm.module.css'; 
import { ReactComponent as PhotoIcon } from '../../../assets/icons/photo-icon.svg';

const defaultEmptyForm = {
  username: '',
  email: '',
  password: '',
  type: 'CLIENTE',
  nombres: '',
  apellidos: '',
  telefono: '',
  esta_activo: true, 
  subscriptionType: 'Básica',
  profilePic: null,
  code: '',
};

const mapCombinedDataToFormData = (userData, profileData) => {
    return {
        // Datos del Usuario (Plano)
        username: userData.username,
        email: userData.correo || userData.email, // Fallback
        type: userData.rol,
        nombres: userData.nombres,
        apellidos: userData.apellidos,
        esta_activo: userData.esta_activo,
        profilePic: userData.imagen,

        // Datos del Perfil (si existe)
        telefono: profileData ? profileData.telefono : '', 

        // Campos del formulario local
        password: '', 
        subscriptionType: 'Básica',
        code: '',
    };
};

const mapFormDataToCreateApi = (formData) => {
    return {
        username: formData.username,
        password: formData.password,
        correo: formData.email,
        nombres: formData.nombres,
        apellidos: formData.apellidos,
        codigo: formData.code,
        rol: formData.type 
    };
};

const UserForm = ({ onClose, userId }) => {
  const [formData, setFormData] = useState(defaultEmptyForm);
  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // IDs separados
  const [profileId, setProfileId] = useState(null);
  const [coreUserId, setCoreUserId] = useState(null);

  const [isLoadingData, setIsLoadingData] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const isEditing = userId !== null && userId !== 0;

  useEffect(() => {
        if (isEditing) {
            const loadData = async () => {
                setIsLoadingData(true);
                setLoadError(null);
                try {
                    // Cargar Usuario
                    const userData = await userService.getUserById(userId);
                    
                    // Guardamos el ID del usuario para el submit
                    setCoreUserId(userData.id);

                    let foundProfile = null;

                    if (userData.rol === 'CLIENTE' || userData.rol === 'ADMIN' || userData.rol === 'BARBERO') {
                        try {
                            const profiles = await userService.getProfileByUserId(userId);
                            if (Array.isArray(profiles) && profiles.length > 0) {
                                foundProfile = profiles[0];
                                setProfileId(foundProfile.id); // Guardamos ID de perfil
                            }
                        } catch (err) {
                            console.warn("No se pudo cargar el perfil del cliente", err);
                        }
                    } else {
                        setProfileId(null);
                    }

                    // Mapear datos combinados al formulario
                    setFormData(mapCombinedDataToFormData(userData, foundProfile));

                } catch (err) {
                    console.error("Error cargando usuario:", err);
                    setLoadError("No se pudieron cargar los datos del usuario.");
                } finally {
                    setIsLoadingData(false);
                }
            };

            loadData();
        } else {
            // Modo Crear
            setFormData(defaultEmptyForm);
            setIsLoadingData(false);
        }
    }, [userId, isEditing]);


  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'file') {
      setFormData(prev => ({ ...prev, [name]: files[0] }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
        setIsSubmitting(true);
        setSubmitError(null);

        // Preparar datos de Usuario
        const coreUserData = {
            username: formData.username,
            correo: formData.email,
            rol: formData.type,
            nombres: formData.nombres,
            apellidos: formData.apellidos,
            esta_activo: formData.esta_activo,
        };
        if (formData.password) {
            coreUserData.password = formData.password;
        }

        // Preparar datos de Perfil
        const profileData = {
            telefono: formData.telefono,
        };

        try {
            if (isEditing) {
                const promises = [];

                // Actualizar Usuario
                // Usamos coreUserId que obtuvimos en la carga
                promises.push(userService.updateCoreUser(coreUserId, coreUserData));
                
                // Actualizar Perfil (Solo si existe un profileId)
                if (profileId && formData.type === 'CLIENTE') {
                    promises.push(userService.updateUserProfile(profileId, profileData));
                }

                // Actualizar Imagen (Si cambió)
                if (formData.profilePic && typeof formData.profilePic === 'object') {
                    promises.push(userService.updateUserImage(coreUserId, formData.profilePic));
                }

                await Promise.all(promises);

                alert(`Usuario ${formData.username} actualizado correctamente.`);
                onClose(true); 

            } else {
                // MODO CREAR
                const createData = mapFormDataToCreateApi(formData);
                
                if (!createData.password) {
                    throw new Error("La contraseña es obligatoria para nuevos usuarios.");
                }

                await userService.createUser(createData);
                
                alert(`Usuario ${formData.username} creado correctamente.`);
                onClose(true);
            }
        } catch (err) {
            console.error("Error al guardar:", err);
            // Mostrar mensaje legible si viene del backend
            const msg = err.response?.data?.detail || err.message || 'Error al guardar los cambios.';
            setSubmitError(msg);
        } finally {
            setIsSubmitting(false);
        }
  };

  if (isLoadingData) return <div className={styles['form-loading']}>Cargando datos...</div>;
  if (loadError) return <div className={styles['form-error-message']}>{loadError}</div>;

  return (
    <form className={styles['add-membership-form']} onSubmit={handleSubmit}>
      <h2 className={styles['form-title']}>
        {isEditing ? `Editar Usuario - ${formData.username}` : 'Nuevo Usuario'}
      </h2>

      {!isEditing && (
        <div className={styles['form-row']}>
          <div className={styles['form-group']} style={{ width: '100%' }}>
            <label htmlFor="code" style={{ fontWeight: 'bold' }}>
              Código de Registro (Requerido)
            </label>
          <input 
            type="text" 
            name="code" 
            id="code"
            value={formData.code} 
            onChange={handleChange} 
            placeholder="Ingresa un código válido..."
            required 
            autoComplete="off"
          />
        </div>
        </div>
      )}
      
      {/* Nombres y Apellidos */}
      <div className={styles['form-row']}>
          <div className={styles['form-group']}>
              <label htmlFor="nombres">Nombres</label>
              <input type="text" id="nombres" name="nombres" value={formData.nombres} onChange={handleChange} />
          </div>
          <div className={styles['form-group']}>
              <label htmlFor="apellidos">Apellidos</label>
              <input type="text" id="apellidos" name="apellidos" value={formData.apellidos} onChange={handleChange} />
          </div>
      </div>

      {/* Usuario, Contraseña, Correo */}
      <div className={styles['form-row']}>
        <div className={styles['form-group']}>
          <label htmlFor="username">Usuario</label>
          <input type="text" id="username" name="username" value={formData.username} onChange={handleChange} />
        </div>

        {/* INPUT DE CONTRASEÑA */}
        <div className={styles['inputWrapper']}> 
          <label htmlFor="password">Contraseña</label>
          <div className={styles['inputFieldWrapper']}>
            <input 
              type={showPassword ? "text" : "password"}
              className={styles['inputField']}
              id="password" 
              name="password"
              value={formData.password}
              placeholder={isEditing ? "Nueva contraseña (opcional)" : "Contraseña obligatoria"} 
              onChange={handleChange}
              required={!isEditing}
            />
            <span 
              className={styles['iconButton']}
              onClick={togglePasswordVisibility}
              role="button"
              style={{ top: '50%', transform: 'translateY(-50%)', right: '10px', position: 'absolute' }} // Inline style forzado para asegurar posición
            >
               <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
            </span>
          </div>
        </div>

        <div className={styles['form-group']}>
          <label htmlFor="email">Correo</label>
          <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} />
        </div>
      </div>

      {/* Teléfono y Tipo */}
      <div className={styles['form-row']}>
        {(formData.type === 'CLIENTE' || isEditing) && (
          <div className={styles['form-group']}>
            <label htmlFor="telefono">Teléfono</label>
            <input type="tel" name="telefono" value={formData.telefono} onChange={handleChange} />
          </div>
        )}
        
        <div className={styles['form-group']}>
            <label htmlFor="type">Tipo de cuenta</label>
            <select id="type" name="type" value={formData.type} onChange={handleChange} className={styles['form-select']}>
                <option value="CLIENTE">Cliente</option>
                <option value="ADMIN">Admin</option>
                <option value="BARBERO">Barbero</option>
            </select>
        </div>

        {isEditing && (
          <div className={`${styles['form-group']} ${styles['form-group-checkbox']}`}>
              <input 
                  type="checkbox" 
                  id="esta_activo" 
                  name="esta_activo" 
                  checked={formData.esta_activo} 
                  onChange={handleChange} 
              />
              <label htmlFor="esta_activo">Usuario Activo</label>
          </div>
        )}
      </div>

      {isEditing && (
        <div className={styles['form-row']}>
             <div className={`${styles['form-group']} ${styles['image-uploader-container']} `}>
            <label>Imagen de perfil</label>
            <div className={styles['image-preview-wrapper']}>
              <div className={styles['profile-image-preview']}>
                {formData.profilePic ? (
                  <img 
                    src={typeof formData.profilePic === 'object' && formData.profilePic instanceof File
                      ? URL.createObjectURL(formData.profilePic)
                      : formData.profilePic
                    }
                    alt="Previsualización" 
                    className={styles['profile-pic-preview']} 
                  />
                ) : (
                  <PhotoIcon className={styles['profile-image-icon']} /> 
                )}
              </div>
              <input
                type="file"
                id="profilePic"
                name="profilePic"
                accept="image/*"
                onChange={handleChange}
                className={styles['file-input-hidden']}
              />
              <label htmlFor="profilePic" className={styles['button-primary']}>
                Inspeccionar...
              </label>

              {formData.profilePic && (
                <button 
                  type="button" 
                  onClick={() => setFormData(prev => ({ ...prev, profilePic: null }))}
                  className={styles['button-secondary']}
                  style={{ marginTop: '10px' }}
                >
                  Quitar Imagen
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className={styles['form-actions']}>
        <button type="submit" className={styles['button-primary']} disabled={isSubmitting}>
          {isSubmitting ? 'Guardando...' : (isEditing ? 'Editar' : 'Añadir')}
        </button>
        <button type="button" className={styles['button-secondary']} onClick={onClose} disabled={isSubmitting}>
            Cancelar
        </button>
      </div>

      {submitError && (
        <div className={styles['form-error-message']}>
          Error: {submitError}
        </div>
      )}
    </form>
  );
};

export default UserForm;