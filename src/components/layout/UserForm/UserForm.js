import React, { useState, useEffect } from 'react';
import { userService } from '../../../services/userService';
import { membershipService } from '../../../services/membershipsService'; //  IMPORTANTE
import styles from './UserForm.module.css'; 
import { ReactComponent as PhotoIcon } from '../../../assets/icons/photo-icon.svg';
import { getFriendlyErrorMessage } from '../../../utils/validations';

const defaultEmptyForm = {
  username: '',
  email: '',
  password: '',
  type: 'CLIENTE',
  nombres: '',
  apellidos: '',
  telefono: '',
  esta_activo: true, 
  profilePic: null,
  code: '',
};

const mapCombinedDataToFormData = (userData, profileData) => {
    return {
        username: userData.username,
        email: userData.correo || userData.email,
        type: userData.rol,
        nombres: userData.nombres,
        apellidos: userData.apellidos,
        esta_activo: userData.esta_activo,
        profilePic: userData.imagen,
        telefono: profileData ? profileData.telefono : '', 
        password: '', 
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

  // ESTADOS DE MEMBRESÍA
  const [plans, setPlans] = useState([]); // Lista de planes
  const [currentSubscription, setCurrentSubscription] = useState(null); // Suscripción real actual
  const [selectedPlanId, setSelectedPlanId] = useState(''); // Selección en el form
  const [customEndDate, setCustomEndDate] = useState(''); // Fecha fin personalizada

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const [profileId, setProfileId] = useState(null);
  const [coreUserId, setCoreUserId] = useState(null);

  const [isLoadingData, setIsLoadingData] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const isEditing = userId !== null && userId !== 0;

  // Carga de datos
  useEffect(() => {
        const loadData = async () => {
            setIsLoadingData(true);
            setLoadError(null);
            try {
                // Cargar Planes Disponibles (Siempre)
                const plansData = await membershipService.getAllMemberships();
                const plansList = Array.isArray(plansData) ? plansData : (plansData.results || []);
                setPlans(plansList);

                if (isEditing) {
                    // Cargar Usuario
                    const userData = await userService.getUserById(userId);
                    setCoreUserId(userData.id);

                    let foundProfile = null;

                    // Cargar Perfil
                    if (['CLIENTE', 'ADMIN', 'BARBERO'].includes(userData.rol)) {
                        try {
                            const profiles = await userService.getProfileByUserId(userId);
                            if (Array.isArray(profiles) && profiles.length > 0) {
                                foundProfile = profiles[0];
                                setProfileId(foundProfile.id);
                            }
                        } catch (err) {
                            console.warn("No se pudo cargar el perfil", err);
                        }
                    } else {
                        setProfileId(null);
                    }

                    // Cargar Suscripción Actual (Solo si es Cliente)
                    if (userData.rol === 'CLIENTE') {
                        try {
                            const subs = await membershipService.getUserSubscription(userId);
                            const subsList = Array.isArray(subs) ? subs : (subs.results || []);
                            const activeSub = subsList.find(s => s.estado === 'ACTIVA');
                            
                            if (activeSub) {
                                setCurrentSubscription(activeSub);
                                setSelectedPlanId(activeSub.membresia.id);
                                setCustomEndDate(activeSub.fecha_fin || '');
                            }
                        } catch (err) {
                            console.warn("Error cargando suscripción", err);
                        }
                    }

                    setFormData(mapCombinedDataToFormData(userData, foundProfile));

                } else {
                    // Modo Crear
                    setFormData(defaultEmptyForm);
                    setSelectedPlanId('');
                    setCustomEndDate('');
                }

            } catch (err) {
                console.error("Error cargando datos:", err);
                setLoadError("No se pudieron cargar los datos.");
            } finally {
                setIsLoadingData(false);
            }
        };

        loadData();
    }, [userId, isEditing]);


  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    
    // Definimos el valor base dependiendo del tipo de input
    let finalValue = value;

    if (type === 'checkbox') {
        finalValue = checked;
    } else if (type === 'file') {
        finalValue = files[0];
    }

    // Aplicamos REGLAS ESPECÍFICAS (sobreescribimos finalValue)

    // A. Regla para Nombres/Apellidos (Bloqueo de caracteres)
    if (name === 'nombres' || name === 'apellidos') {
        // Regex: Solo letras y espacios
        if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/.test(value)) {
            return; // DETENEMOS TODO. No se actualiza el estado.
        }
        // Si pasa, finalValue ya es igual a value, así que seguimos.
    }

    // B. Regla para Teléfono (Formato visual)
    if (name === 'telefono') {
        // Trabajamos siempre sobre el valor "crudo" que entra (value)
        const numbersOnly = value.replace(/[^\d]/g, '');
        
        if (numbersOnly.length < 4) {
            finalValue = numbersOnly;
        } else if (numbersOnly.length < 7) {
            finalValue = `(${numbersOnly.slice(0, 3)}) ${numbersOnly.slice(3)}`;
        } else {
            finalValue = `(${numbersOnly.slice(0, 3)}) ${numbersOnly.slice(3, 6)} ${numbersOnly.slice(6, 10)}`;
        }
    }

    // Actualización única del estado
    setFormData(prev => ({
        ...prev,
        [name]: finalValue
    }));

    // Limpieza de errores (si aplica)
    if (fieldErrors[name]) {
        setFieldErrors({
            ...fieldErrors,
            [name]: null
        });
    }
  };

  const validateForm = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Valida texto@texto.texto

    // Validar Email estricto
    if (formData.email && !emailRegex.test(formData.email)) {
        errors.email = "El correo debe tener un formato válido (ejemplo@dominio.com).";
    }

    // Validar Username prohibido
    /*if (formData.username) {
        const lowerUser = formData.username.toLowerCase();
        if (lowerUser.includes('admin') || lowerUser.includes('root') || lowerUser.includes('superuser')) {
            errors.username = "No se permite el uso de palabras reservadas como 'admin'.";
        }
    }*/

    // Validar longitud de teléfono (opcional, para asegurar que esté completo)
    if (formData.type === 'CLIENTE' && formData.telefono) {
        const numbersOnly = formData.telefono.replace(/[^\d]/g, '');
        if (numbersOnly.length !== 10) {
            errors.telefono = "El teléfono debe tener 10 dígitos.";
        }
    }

    return errors;
  };




  // Manejo de cambio de plan
  const handlePlanChange = (e) => {
      const newPlanId = e.target.value;
      setSelectedPlanId(newPlanId);

      // Si selecciona un plan, pre-llenamos la fecha fin a 30 días por defecto
      if (newPlanId) {
          const today = new Date();
          today.setDate(today.getDate() + 30);
          setCustomEndDate(today.toISOString().split('T')[0]);
      } else {
          setCustomEndDate('');
      }
  };

  // Submit principal
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
        setFieldErrors(validationErrors); // Guardamos los errores para mostrarlos
        return; // detenemos el envío
    }

    setIsSubmitting(true);
    setSubmitError(null);

    // Preparar datos Base
    const coreUserData = {
        username: formData.username,
        rol: formData.type,
        nombres: formData.nombres,
        apellidos: formData.apellidos,
        esta_activo: formData.esta_activo,
    };
    if (formData.password) coreUserData.password = formData.password;

    // Preparar datos Perfil
    const profileData = { telefono: formData.telefono };

    try {
        let targetUserId = coreUserId; // ID del usuario objetivo

        if (isEditing) {
            // Modo edición
            const promises = [userService.updateCoreUser(coreUserId, coreUserData)];
            
            // Actualizar Perfil (Teléfono)
            if (profileId && formData.type === 'CLIENTE') {
                promises.push(userService.updateUserProfile(profileId, profileData));
            }
            // Actualizar Imagen
            if (formData.profilePic && typeof formData.profilePic === 'object') {
                promises.push(userService.updateUserImage(coreUserId, formData.profilePic));
            }
            await Promise.all(promises);

          } else {
            // Modo creación
            const createData = mapFormDataToCreateApi(formData);
            if (!createData.password) throw new Error("La contraseña es obligatoria.");

            // A. Crear Usuario Base
            const response = await userService.createUser(createData);

            console.log("1. Usuario creado:", response);

            // Obtenemos el ID corregido (según lo que arreglamos en el paso anterior)
            targetUserId = response.usuario?.id || response.id;

            if (!targetUserId) throw new Error("Error crítico: No se obtuvo el ID del nuevo usuario.");

            // B. CREAR Perfil (Teléfono)
            if (formData.type === 'CLIENTE') {
                try {
                    const profilePayload = {
                        usuario_id: targetUserId,    // Vinculamos al usuario nuevo
                        telefono: formData.telefono || "", // Enviamos el teléfono (o cadena vacía si no hay)
                        direccion: "",
                        fecha_nacimiento: null,
                        preferencias: ""
                    };

                    console.log("Creando perfil con payload:", profilePayload);
                    
                    await userService.createClientProfile(profilePayload);
                    
                    console.log("Perfil creado exitosamente.");

                } catch (profErr) {
                    console.error("Error al crear el perfil del cliente:", profErr);
                }
            }

            // C. Subir Imagen
            /*if (formData.profilePic && typeof formData.profilePic === 'object') {
                 try {
                    await userService.updateUserImage(targetUserId, formData.profilePic);
                 } catch (imgErr) {
                    console.warn("No se pudo subir la imagen inicial:", imgErr);
                 }
            }*/
          }

        // Gestión de membresía
        // (Se ejecuta tanto para Crear como Editar si hay un ID válido)
        if (formData.type === 'CLIENTE' && targetUserId) {
            const planIdInt = parseInt(selectedPlanId);
            const currentPlanId = currentSubscription?.membresia?.id;

            // Lógica de detección de cambios
            const planChanged = planIdInt && (!currentSubscription || planIdInt !== currentPlanId);
            const planRemoved = !planIdInt && currentSubscription;
            
            // Lógica especial para creación: Si es nuevo y eligió plan, 'planChanged' será true (porque current es null)
            
            if (planChanged || planRemoved) {
                // Cancelar anterior si existía (Solo edición)
                if (currentSubscription) {
                    await membershipService.updateSubscriptionStatus(currentSubscription.id, 'CANCELADA');
                }

                // Crear nueva suscripción
                if (planIdInt) {
                    const today = new Date().toISOString().split('T')[0];
                    // Si customEndDate está vacío, calculamos fallback
                    const finalEndDate = customEndDate || (() => {
                        const d = new Date(); d.setDate(d.getDate() + 30); return d.toISOString().split('T')[0];
                    })();

                    const payload = {
                        usuario_id: targetUserId,
                        membresia_id: planIdInt,
                        fecha_inicio: today,
                        fecha_fin: finalEndDate,
                        estado: 'ACTIVA'
                    };
                    await membershipService.subscribeUser(payload);
                }
            } 
            // Caso especial: Solo cambió la fecha (Mismo plan)
            else if (currentSubscription && customEndDate !== currentSubscription.fecha_fin) {
                 await membershipService.updateSubscriptionStatus(currentSubscription.id, 'CANCELADA');
                 const today = new Date().toISOString().split('T')[0];
                 const payload = {
                    usuario_id: targetUserId,
                    membresia_id: planIdInt,
                    fecha_inicio: today,
                    fecha_fin: customEndDate,
                    estado: 'ACTIVA'
                };
                await membershipService.subscribeUser(payload);
            }
        }

        alert(`Usuario guardado correctamente.`);
        onClose(true);

    } catch (err) {
        console.error("Error capturado:", err);
        const mensaje = getFriendlyErrorMessage(err);
        setSubmitError(mensaje);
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
            {/* Input de Código */}
             <div className={styles['form-group']} style={{ width: '100%' }}>
                <label htmlFor="code" style={{ fontWeight: 'bold' }}>Código de Registro</label>
                <input type="text" name="code" value={formData.code} onChange={handleChange} required autoComplete="off"/>
            </div>
        </div>
      )}

      <div className={styles['form-row']}>
          <div className={styles['form-group']}>
              <label>Nombres</label>
              <input type="text" name="nombres" value={formData.nombres} onChange={handleChange} />
          </div>
          <div className={styles['form-group']}>
              <label>Apellidos</label>
              <input type="text" name="apellidos" value={formData.apellidos} onChange={handleChange} />
          </div>
      </div>

      <div className={styles['form-row']}>
        <div className={styles['form-group']}>
            <label>Usuario</label>
            <input type="text" name="username" value={formData.username} onChange={handleChange} />
            {fieldErrors.username && <span style={{color: 'red', fontSize: '0.8rem'}}>{fieldErrors.username}</span>}
        </div>
        <div className={styles['inputWrapper']}> 
          <label>Contraseña</label>
          <div className={styles['inputFieldWrapper']}>
            <input 
              type={showPassword ? "text" : "password"}
              className={styles['inputField']}
              name="password"
              value={formData.password}
              placeholder={isEditing ? "Opcional" : "Obligatoria"} 
              onChange={handleChange}
              required={!isEditing}
            />
            <span className={styles['iconButton']} onClick={togglePasswordVisibility} style={{ top: '50%', transform: 'translateY(-50%)', right: '10px', position: 'absolute' }}>
               <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
            </span>
          </div>
        </div>
        <div className={styles['form-group']}>
            <label>Correo</label>
            <input type="email" name="email" value={formData.email} disabled={isEditing} onChange={handleChange} className={styles['fieldErrors.email ? "input-error" : ""']} />
            {fieldErrors.email && <span style={{color: 'red', fontSize: '0.8rem'}}>{fieldErrors.email}</span>}
        </div>
      </div>

      <div className={styles['form-row']}>
        {(formData.type === 'CLIENTE' || isEditing) && (
          <div className={styles['form-group']}>
            <label>Teléfono</label>
            <input type="tel" name="telefono" value={formData.telefono} onChange={handleChange} />
            {fieldErrors.telefono && <span style={{color: 'red', fontSize: '0.8rem', display: 'block'}}>{fieldErrors.telefono}</span>}
          </div>
        )}
        
        <div className={styles['form-group']}>
            <label>Tipo de cuenta</label>
            <select name="type" value={formData.type} onChange={handleChange} className={styles['form-select']}>
                <option value="CLIENTE">Cliente</option>
                <option value="ADMIN">Admin</option>
                <option value="BARBERO">Barbero</option>
            </select>
        </div>

        {isEditing && (
          <div className={`${styles['form-group']} ${styles['form-group-checkbox']}`}>
              <input type="checkbox" id="esta_activo" name="esta_activo" checked={formData.esta_activo} onChange={handleChange} />
              <label htmlFor="esta_activo">Usuario Activo</label>
          </div>
        )}
      </div>

      {/* Gestión de membresía */}
      {formData.type === 'CLIENTE' && (
          <div className={styles['form-section-divider']}>
              <h3>Gestión de Membresía</h3>
              <div className={styles['form-row']}>
                  <div className={styles['form-group']}>
                      <label>Plan Asignado</label>
                      <select 
                          value={selectedPlanId} 
                          onChange={handlePlanChange}
                          className={styles['form-select']}
                      >
                          <option value="">-- Sin Membresía --</option>
                          {plans.map(plan => (
                              <option key={plan.id} value={plan.id}>
                                  {plan.nombre} (${plan.costo_mensual})
                              </option>
                          ))}
                      </select>
                  </div>

                  {/* Fecha Fin solo visible si hay un plan seleccionado */}
                  {selectedPlanId && (
                      <div className={styles['form-group']}>
                          <label>Fecha de Vencimiento</label>
                          <input 
                              type="date" 
                              value={customEndDate} 
                              onChange={(e) => setCustomEndDate(e.target.value)}
                              required
                              className={styles['date-input']}
                          />
                          <small style={{color: '#fff', fontSize: '0.8rem', marginTop: '5px', display: 'block'}}>
                              Se calcularon 30 días automáticamente, pero puedes editarlo.
                          </small>
                      </div>
                  )}
              </div>
          </div>
      )}
      {/* */}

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
              <input type="file" id="profilePic" name="profilePic" accept="image/*" onChange={handleChange} className={styles['file-input-hidden']} />
              <label htmlFor="profilePic" className={styles['button-primary']}>Inspeccionar...</label>
              {formData.profilePic && (
                <button type="button" onClick={() => setFormData(prev => ({ ...prev, profilePic: null }))} className={styles['button-secondary']} style={{ marginTop: '10px' }}>Quitar Imagen</button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className={styles['form-actions']}>
        <button type="submit" className={styles['button-primary']} disabled={isSubmitting}>
          {isSubmitting ? 'Guardando...' : (isEditing ? 'Guardar Cambios' : 'Crear Usuario')}
        </button>
        <button type="button" className={styles['button-secondary']} onClick={onClose} disabled={isSubmitting}>
            Cancelar
        </button>
      </div>

      {submitError && <div className={styles['form-error-message']}>Error: {submitError}</div>}
    </form>
  );
};

export default UserForm;