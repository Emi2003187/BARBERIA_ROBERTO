import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import '../../../styles/features/settings.css';

// Barbershop-main auth context
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { useAuth } from 'barbershop-main/src/context/AuthContext.js';

interface ProfileData {
  username: string;
  email: string;
  profilePic: File | null;
}

interface CustomizationData {
  theme: string;
  modules: {
    appointments: boolean;
    calendar: boolean;
    messages: boolean;
    notifications: boolean;
  };
}

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth() || ({} as any);

  const [profileData, setProfileData] = useState<ProfileData>({
    username: '',
    email: '',
    profilePic: null
  });

  const [customizationData, setCustomizationData] = useState<CustomizationData>({
    theme: 'light',
    modules: {
      appointments: true,
      calendar: true,
      messages: true,
      notifications: true
    }
  });

  const [profilePicFilename, setProfilePicFilename] = useState('Ningún archivo seleccionado');

  // Handle profile form submission
  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Perfil actualizado:', profileData);
    alert('Perfil guardado correctamente');
  };

  // Handle customization form submission
  const handleCustomizationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Preferencias aplicadas:', customizationData);
    alert('Preferencias aplicadas correctamente');
  };

  // Handle profile data changes
  const handleProfileChange = (field: keyof ProfileData, value: string | File | null) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    handleProfileChange('profilePic', file);
    setProfilePicFilename(file ? file.name : 'Ningún archivo seleccionado');
  };

  // Handle theme change
  const handleThemeChange = (theme: string) => {
    setCustomizationData(prev => ({
      ...prev,
      theme
    }));
  };

  // Handle module toggle
  const handleModuleToggle = (module: keyof CustomizationData['modules']) => {
    setCustomizationData(prev => ({
      ...prev,
      modules: {
        ...prev.modules,
        [module]: !prev.modules[module]
      }
    }));
  };

  // Handle help button
  const handleHelp = () => {
    const isBarber = location.pathname.startsWith('/barber');
    navigate(isBarber ? '/barber/help' : '/admin/help');
  };

  // Handle logout
  const handleLogout = () => {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
      try {
        logout && logout();
      } finally {
        navigate('/login', { replace: true });
      }
    }
  };

  return (
    <div className="settings-page">
      <div className="section-header">
        <h2>Ajustes</h2>
      </div>

      <section className="settings-section">
        <h2>Personalizar Perfil</h2>
        <form className="profile-form" onSubmit={handleProfileSubmit}>
          <div className="profile-pic-row">
            <label 
              htmlFor="profile-pic" 
              className="profile-pic-label"
              onClick={() => document.getElementById('profile-pic')?.click()}
            >
              Subir foto
            </label>
            <span className="profile-pic-filename">{profilePicFilename}</span>
            <input 
              type="file" 
              id="profile-pic" 
              name="profile-pic" 
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>
          
          <label htmlFor="username">Nombre de usuario:</label>
          <input 
            type="text" 
            id="username" 
            name="username" 
            placeholder="Tu nombre"
            value={profileData.username}
            onChange={(e) => handleProfileChange('username', e.target.value)}
          />
          
          <label htmlFor="email">Correo electrónico:</label>
          <input 
            type="email" 
            id="email" 
            name="email" 
            placeholder="Tu correo"
            value={profileData.email}
            onChange={(e) => handleProfileChange('email', e.target.value)}
          />
          
          <button type="submit">Guardar cambios</button>
        </form>
      </section>

      <section className="settings-section">
        <h2>Personalización de la Página</h2>
        <form className="customization-form" onSubmit={handleCustomizationSubmit}>
          <label htmlFor="theme">Tema de color:</label>
          <select 
            id="theme" 
            name="theme"
            value={customizationData.theme}
            onChange={(e) => handleThemeChange(e.target.value)}
          >
            <option value="light">Claro</option>
            <option value="dark">Oscuro</option>
            <option value="blue">Azul</option>
          </select>
          
          <label>Módulos visibles en el dashboard:</label>
          <div className="modules-checkboxes">
            <input 
              type="checkbox" 
              id="appointments" 
              name="modules" 
              value="appointments"
              checked={customizationData.modules.appointments}
              onChange={() => handleModuleToggle('appointments')}
            />
            <label htmlFor="appointments">Citas</label>
            
            <input 
              type="checkbox" 
              id="calendar" 
              name="modules" 
              value="calendar"
              checked={customizationData.modules.calendar}
              onChange={() => handleModuleToggle('calendar')}
            />
            <label htmlFor="calendar">Calendario</label>
            
            <input 
              type="checkbox" 
              id="messages" 
              name="modules" 
              value="messages"
              checked={customizationData.modules.messages}
              onChange={() => handleModuleToggle('messages')}
            />
            <label htmlFor="messages">Mensajes</label>
            
            <input 
              type="checkbox" 
              id="notifications" 
              name="modules" 
              value="notifications"
              checked={customizationData.modules.notifications}
              onChange={() => handleModuleToggle('notifications')}
            />
            <label htmlFor="notifications">Notificaciones</label>
          </div>
          
          <button type="submit">Aplicar preferencias</button>
        </form>
      </section>

      <section className="settings-section">
        <h2>Otros ajustes</h2>
        <button onClick={handleHelp}>Ayuda</button>
        <button onClick={handleLogout}>Cerrar sesión</button>
      </section>
    </div>
  );
};

export default Settings;