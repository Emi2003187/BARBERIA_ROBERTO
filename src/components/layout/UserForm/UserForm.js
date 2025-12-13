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
  esta_activo: true, // Por defecto 'true' para usuarios nuevos
  subscriptionType: 'Básica',
  profilePic: null,
  code: '',
};

const mapApiToFormData = (apiData) => {
    return {
        // Datos del 'usuario' anidado
        username: apiData.usuario.username,
        email: apiData.usuario.correo,
        type: apiData.usuario.rol,
        nombres: apiData.usuario.nombres,
        apellidos: apiData.usuario.apellidos,
        esta_activo: apiData.usuario.esta_activo,

        // Datos del 'perfil' (nivel superior)
        telefono: apiData.telefono,

        // Campos por defecto del formulario
        password: '', // Siempre vacío por defecto
        subscriptionType: 'Básica', // (Este campo no viene de la API)
        profilePic: apiData.usuario.imagen,
    };
};

// Mapea nuestro ESTADO (plano) a la PETICIÓN de la API (anidada)
const mapFormDataToApi = (formData) => {
    const apiData = {
      // Agregar los campos del perfil (nivel superior)
        // telefono: formData.telefono,
        // direccion: formData.direccion,

        // Campos del 'usuario'
        usuario: {
            username: formData.username,
            correo: formData.email,
            rol: formData.type,
        }
    };

    // Solo añade la contraseña si el usuario escribió una nueva
    if (formData.password) {
        apiData.usuario.password = formData.password;
    }

    return apiData;
};

// Mapea los datos del formulario al formato que pide /usuarios/registro/
const mapFormDataToCreateApi = (formData) => {
    return {
        username: formData.username,
        password: formData.password, // Obligatorio aquí
        correo: formData.email,
        nombres: formData.nombres,
        apellidos: formData.apellidos,
        codigo: formData.code,
        
        // Intentamos enviar el rol aunque la API lo ignore
        rol: formData.type 
    };
};

const UserForm = ({ onClose, userId }) => {
  const [formData, setFormData] = useState(defaultEmptyForm);
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Almacenamos ambos ids
  const [profileId, setProfileId] = useState(null);
  const [coreUserId, setCoreUserId] = useState(null);
  // Estados para cargar los datos del usuario al abrir el modal
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [loadError, setLoadError] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const isEditing = userId !== null && userId !== 0;

  useEffect(() => {
        // Si userId no es null/0, estamos en modo "Editar"
        if (isEditing) {
            setIsLoadingData(true);
            setLoadError(null);

            // 'userId' de las props es el ID de Perfil
            const idDePerfil = userId;
            
            userService.getUserById(idDePerfil)
                .then(data => {
                  // Guardamos los datos en el formulario
                  setFormData(mapApiToFormData(data));
                    
                  // Guardamos los DOS IDs que necesitamos para la ACTUALIZACIÓN
                  setProfileId(data.id);       // ID de /perfiles-clientes/
                  setCoreUserId(data.usuario.id); // ID de /usuarios/
                  
                  setIsLoadingData(false);
                })
                .catch(err => {
                    console.error("Error cargando usuario:", err);
                    setLoadError(err.message);
                    setIsLoadingData(false);
                });
        } else {
            // Estamos en modo "Crear"
            setFormData(defaultEmptyForm);
            setIsLoadingData(false);
            //setLoadError(null);
        }
    }, [userId]); // Este efecto se ejecuta cada vez que 'userId' cambia

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === 'checkbox') {
      // Manejo para checkboxes (esta_activo)
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (type === 'file') {
      // Manejo para archivos (imagen)
      setFormData(prev => ({ ...prev, [name]: files[0] }));
    } else {
      // Manejo para todos los demás (text, password, email, select)
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
        setIsSubmitting(true);
        setSubmitError(null);

        // Datos de Usuario (Texto) - JSON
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

        // Datos de Perfil (Texto) - JSON
        const profileData = {
            telefono: formData.telefono,
        };

        try {
            if (isEditing) {
                // Array de promesas (peticiones)
                const promises = [];

                // A. Actualizar datos de usuario (Texto)
                promises.push(userService.updateCoreUser(coreUserId, coreUserData));
                
                // B. Actualizar datos de perfil (Texto)
                promises.push(userService.updateUserProfile(profileId, profileData));

                // C. Actualizar Imagen 
                if (formData.profilePic && typeof formData.profilePic === 'object') {
                    promises.push(userService.updateUserImage(coreUserId, formData.profilePic));
                }

                // Esperamos a que TODAS terminen
                await Promise.all(promises);

                alert(`Usuario ${formData.username} actualizado correctamente.`);
                onClose(true); 

            } else {
                // Preparamos datos
                const createData = mapFormDataToCreateApi(formData);
                
                // Validamos contraseña (es obligatoria al crear)
                if (!createData.password) {
                    throw new Error("La contraseña es obligatoria para nuevos usuarios.");
                }

                // Llamamos al servicio
                await userService.createUser(createData);
                
                alert(`Usuario ${formData.username} creado correctamente.`);
                onClose(true);
            }
        } catch (err) {
            console.error("Error al guardar:", err);
            setSubmitError(err.message || 'Error al guardar los cambios.');
        } finally {
            setIsSubmitting(false);
        }
  };

  // Manejo de estado de carga
  if (isLoadingData) {
    return <div className={styles['form-loading']}>Cargando datos del usuario...</div>;
   }

  if (loadError) {
    return <div className={styles['form-error-message']}>Error al cargar: {loadError}</div>;
  }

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
            required // HTML5 validation
            autoComplete="off"
          />
        </div>
        </div>
      )}
      
      {/* Fila para nombres y apellidos */}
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

      {/* Fila para usuario, contraseña y correo */}
      <div className={styles['form-row']}>
        <div className={styles['form-group']}>
          <label htmlFor="username">Usuario</label>
          <input type="text" id="username" name="username" value={formData.username} onChange={handleChange} />
        </div>
        <div className={styles['form-group']}>
          <label htmlFor="password">Contraseña</label>
          <input 
          type={showPassword ? "text" : "password"} 
          id="password" 
          name="password" 
          placeholder={isEditing ? "Nueva contraseña (opcional)" : "Contraseña obligatoria"} 
          onChange={(e) => setPassword(e.target.value)}
          required={!isEditing}
          />
          <span 
            className={styles['password-toggle-icon']}
            onClick={togglePasswordVisibility}
          >
            <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
          </span>
        </div>
        <div className={styles['form-group']}>
          <label htmlFor="email">Correo</label>
          <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} />
        </div>
      </div>

      {/* Fila para Teléfono, Tipo de Cuenta y Checkbox */}
      <div className={styles['form-row']}>
        {isEditing && (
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
          <div className={styles['form-group']}>
            <label htmlFor="subscriptionType">Tipo de subscripción</label>
            <select id="subscriptionType" name="subscriptionType" value={formData.subscriptionType} onChange={handleChange} className={styles['form-select']}>
              <option value="Básica">Básica</option>
              <option value="Premium">Premium</option>
              <option value="Deluxe">Deluxe</option>
            </select>
          </div>
          <div className={`${styles['form-group']} ${styles['image-uploader-container']} `}>
            <label>Imagen de perfil</label>
            <div className={styles['image-preview-wrapper']}>
              <div className={styles['profile-image-preview']}>
                {formData.profilePic ? (
                  <img 
                    src={typeof formData.profilePic === 'object' && formData.profilePic instanceof File
                      ? URL.createObjectURL(formData.profilePic) // Para previsualizar un File
                      : formData.profilePic // Si ya es una URL
                    }
                    alt="Previsualización de perfil" 
                    className={styles['profile-pic-preview']} 
                  />
                ) : (
                  // Icono por defecto (si no hay imagen seleccionada ni cargada)
                  <PhotoIcon className={styles['profile-image-icon']} /> 
                )}
              </div>
              <input
                type="file"
                id="profilePic"
                name="profilePic"
                accept="image/*" // Solo acepta archivos de imagen
                onChange={handleChange}
                className={styles['file-input-hidden']} // Para ocultar el input de archivo por defecto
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