import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import '../../styles/features/dashboard.css';
import '../../styles/components/sidemenu.css';
import '../../styles/features/admin-header.css';

// Barbershop-main auth + admin header (shows logged-in user)
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { AuthProvider } from 'barbershop-main/src/context/AuthContext.js';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import AdminHeaderMain from 'barbershop-main/src/components/layout/AdminHeader/AdminHeader.js';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import Modal from 'barbershop-main/src/components/common/Modal/Modal';

interface AdminLayoutProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  menuItems?: Array<{ href: string; label: string; icon: string }>;
  companyLabel?: string;
  exactActiveRoutes?: string[];
}

const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  header,
  menuItems: menuItemsOverride,
  companyLabel,
  exactActiveRoutes,
}) => {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const [apiDataLoading, setApiDataLoading] = useState(true);
  const [apiData, setApiData] = useState({
    customers: [] as any[],
    sales: [] as any[],
    services: [] as any[]
  });
  const location = useLocation();
  const pathname = location.pathname;
  const navigate = useNavigate();

  const roleRaw = (() => {
    try {
      const raw = localStorage.getItem('user');
      if (!raw) return '';
      const parsed = JSON.parse(raw);
      return (parsed?.role ?? parsed?.rol ?? parsed?.usuario?.rol ?? '')
        .toString()
        .toLowerCase();
    } catch {
      return '';
    }
  })();

  const isPanelRoute = pathname.startsWith('/admin') || pathname.startsWith('/barber');
  const isClientOrMissingRole = !roleRaw || roleRaw === 'cliente' || roleRaw === 'client';
  const shouldDenyAccess = isPanelRoute && isClientOrMissingRole;

  const handleGoToLogin = () => {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch {
      // ignore
    }
    navigate('/login', { replace: true });
  };

  const resolvedCompanyLabel = (() => {
    if (companyLabel) return companyLabel;

    try {
      const raw = localStorage.getItem('user');
      if (raw) {
        const parsed = JSON.parse(raw);
        const roleRaw = (parsed?.role ?? parsed?.rol ?? parsed?.usuario?.rol ?? '')
          .toString()
          .toLowerCase();

        if (roleRaw === 'admin' || roleRaw === 'administrador' || roleRaw === 'superadmin') {
          return 'Panel de Administracion';
        }
        if (roleRaw === 'barbero' || roleRaw === 'barber') {
          return 'Panel de Barberos';
        }
      }
    } catch {
      // ignore
    }

    if (pathname.startsWith('/admin')) return 'Panel de Administracion';
    if (pathname.startsWith('/barber')) return 'Panel de Barberos';
    return 'Panel';
  })();

  // Add admin layout class to body
  useEffect(() => {
    document.body.classList.add('admin-layout');
    return () => {
      document.body.classList.remove('admin-layout');
    };
  }, []);

  // Función para obtener datos de la API
  const safeFetchJson = async (url: string) => {
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        }
      });
      
      if (!response.ok) {
        console.warn(`API request failed: ${response.status} for ${url}`);
        return null;
      }
      
      return await response.json();
    } catch (error) {
      console.error('API fetch error:', error);
      return null;
    }
  };

  // Cargar datos de la API al inicializar
  useEffect(() => {
    const loadApiData = async () => {
      setApiDataLoading(true);
      try {
        const [customersData, salesData] = await Promise.allSettled([
          safeFetchJson('https://praedial-noemi-hyperparasitic.ngrok-free.dev/api/perfiles-clientes/'),
          safeFetchJson('https://praedial-noemi-hyperparasitic.ngrok-free.dev/api/ventas')
        ]);

        let customers: any[] = [];
        let sales: any[] = [];

        // Procesar resultado de clientes
        if (customersData.status === 'fulfilled' && customersData.value) {
          customers = Array.isArray(customersData.value) ? customersData.value : 
                     (customersData.value?.results && Array.isArray(customersData.value.results) ? customersData.value.results : []);
          console.log('Customers data loaded:', customers.length, 'items');
          console.log('Sample customer:', customers[0]);
        } else {
          console.log('Customers data failed:', customersData);
        }

        // Procesar resultado de ventas
        if (salesData.status === 'fulfilled' && salesData.value) {
          sales = Array.isArray(salesData.value) ? salesData.value : 
                 (salesData.value?.results && Array.isArray(salesData.value.results) ? salesData.value.results : []);
          console.log('Sales data loaded:', sales.length, 'items');
        } else {
          console.log('Sales data failed:', salesData);
        }

        setApiData({
          customers,
          sales,
          services: [] // Se puede agregar después si hay endpoint de servicios
        });

        console.log(`Loaded ${customers.length} customers and ${sales.length} sales for search`);
      } catch (error) {
        console.error('Error loading API data for search:', error);
        // Mantener datos vacíos pero no fallar
        setApiData({
          customers: [],
          sales: [],
          services: []
        });
      } finally {
        setApiDataLoading(false);
      }
    };

    loadApiData();
  }, []);

  // Lista de páginas y servicios disponibles para buscar
  const availablePages = [
    // Dashboard y KPIs
    { name: 'Dashboard', path: '/admin', keywords: ['dashboard', 'inicio', 'panel', 'estadisticas', 'metricas'], icon: 'fas fa-home' },
    { name: 'Total Sales', path: '/admin', keywords: ['ventas', 'sales', 'total sales', 'numero de ventas', 'cantidad ventas'], icon: 'fas fa-shopping-bag' },
    { name: 'Total Income', path: '/admin', keywords: ['ingresos', 'income', 'total income', 'dinero', 'ganancias', 'revenue'], icon: 'fas fa-dollar-sign' },
    { name: 'Total Clients', path: '/admin', keywords: ['clientes', 'clients', 'total clients', 'usuarios', 'customers'], icon: 'fas fa-users' },
    { name: 'Sales Performance', path: '/admin', keywords: ['rendimiento ventas', 'performance', 'grafico ventas', 'chart', 'barras'], icon: 'fas fa-chart-bar' },
    { name: 'Popular Categories', path: '/admin', keywords: ['categorias', 'categories', 'productos', 'servicios', 'doughnut', 'circular'], icon: 'fas fa-chart-pie' },
    { name: 'Recent Customers', path: '/admin', keywords: ['clientes recientes', 'recent customers', 'tabla clientes', 'lista usuarios'], icon: 'fas fa-user-friends' },
    
    // Citas y reservas
    { name: 'Citas', path: '/admin/appointments', keywords: ['citas', 'appointments', 'reservas', 'turnos', 'agenda', 'calendario'], icon: 'fas fa-calendar-alt' },
    { name: 'Nueva Cita', path: '/admin/appointments', keywords: ['nueva cita', 'crear cita', 'agendar', 'programar turno'], icon: 'fas fa-plus-circle' },
    { name: 'Calendario', path: '/admin/calendar', keywords: ['calendario', 'calendar', 'fechas', 'horarios', 'disponibilidad'], icon: 'fas fa-calendar-week' },
    { name: 'Historial Citas', path: '/admin/appointments', keywords: ['historial', 'history', 'citas pasadas', 'anteriores'], icon: 'fas fa-history' },
    
    // Servicios y productos
    { name: 'Servicios', path: '/admin/services', keywords: ['servicios', 'services', 'cortes', 'barberia', 'tratamientos'], icon: 'fas fa-cut' },
    { name: 'Corte de Cabello', path: '/admin/services', keywords: ['corte', 'haircut', 'cabello', 'pelo', 'styling'], icon: 'fas fa-cut' },
    { name: 'Afeitado', path: '/admin/services', keywords: ['afeitado', 'shaving', 'barba', 'beard', 'navaja'], icon: 'fas fa-spa' },
    { name: 'Productos', path: '/admin/services', keywords: ['productos', 'products', 'shampoo', 'gel', 'cera', 'pomada'], icon: 'fas fa-shopping-cart' },
    { name: 'Precios', path: '/admin/services', keywords: ['precios', 'prices', 'tarifas', 'costos', 'rates'], icon: 'fas fa-tag' },
    
    // Mensajes y comunicación
    { name: 'Mensajes', path: '/admin/messages', keywords: ['mensajes', 'messages', 'chat', 'contacto', 'comunicacion'], icon: 'fas fa-envelope' },
    { name: 'Inbox', path: '/admin/messages', keywords: ['bandeja entrada', 'inbox', 'recibidos', 'nuevos mensajes'], icon: 'fas fa-inbox' },
    { name: 'Enviados', path: '/admin/messages', keywords: ['enviados', 'sent', 'outbox', 'mensajes enviados'], icon: 'fas fa-paper-plane' },
    { name: 'Notificaciones', path: '/admin/messages', keywords: ['notificaciones', 'notifications', 'alertas', 'avisos'], icon: 'fas fa-bell' },
    
    // Configuración y ajustes
    { name: 'Configuración', path: '/admin/settings', keywords: ['configuracion', 'settings', 'ajustes', 'perfil', 'opciones'], icon: 'fas fa-cog' },
    { name: 'Perfil', path: '/admin/settings', keywords: ['perfil', 'profile', 'datos personales', 'informacion usuario'], icon: 'fas fa-user-circle' },
    { name: 'Horarios', path: '/admin/settings', keywords: ['horarios', 'schedule', 'horario trabajo', 'disponibilidad'], icon: 'fas fa-clock' },
    { name: 'Tarifas', path: '/admin/settings', keywords: ['tarifas', 'rates', 'precios servicios', 'configurar precios'], icon: 'fas fa-money-bill-wave' },
    { name: 'Seguridad', path: '/admin/settings', keywords: ['seguridad', 'security', 'password', 'contraseña', 'login'], icon: 'fas fa-shield-alt' },
    
    // Ayuda y soporte
    { name: 'Ayuda', path: '/admin/help', keywords: ['ayuda', 'help', 'soporte', 'faq', 'preguntas', 'tutorial'], icon: 'fas fa-question-circle' },
    { name: 'FAQ', path: '/admin/help', keywords: ['faq', 'preguntas frecuentes', 'dudas', 'questions'], icon: 'fas fa-question' },
    { name: 'Tutoriales', path: '/admin/help', keywords: ['tutoriales', 'tutorials', 'como usar', 'guias', 'manual'], icon: 'fas fa-book-open' },
    { name: 'Contacto Soporte', path: '/admin/help', keywords: ['contacto', 'contact', 'soporte tecnico', 'support'], icon: 'fas fa-headset' },
    
    // Datos específicos y métricas
    { name: 'Ventas Hoy', path: '/admin', keywords: ['ventas hoy', 'today sales', 'ventas del dia', 'hoy'], icon: 'fas fa-calendar-day' },
    { name: 'Ventas Mes', path: '/admin', keywords: ['ventas mes', 'monthly sales', 'ventas mensuales', 'mes actual'], icon: 'fas fa-calendar-alt' },
    { name: 'Ventas Año', path: '/admin', keywords: ['ventas año', 'yearly sales', 'ventas anuales', 'año actual'], icon: 'fas fa-calendar' },
    { name: 'Tendencias', path: '/admin', keywords: ['tendencias', 'trends', 'growth', 'crecimiento', 'analisis'], icon: 'fas fa-trending-up' },
    { name: 'Reportes', path: '/admin', keywords: ['reportes', 'reports', 'analytics', 'estadisticas', 'metricas'], icon: 'fas fa-file-alt' },
    { name: 'KPIs', path: '/admin', keywords: ['kpis', 'indicadores', 'metricas clave', 'performance indicators'], icon: 'fas fa-tachometer-alt' },
  ];

  // Filtrar sugerencias basadas en el query de búsqueda
  const filterSuggestions = (query: string) => {
    if (!query.trim()) {
      setSearchSuggestions([]);
      return;
    }

    const searchTerm = query.toLowerCase().trim();
    
    // Modo de debug: mostrar primeros clientes si query es "test"
    if (searchTerm === 'test' && apiData.customers && apiData.customers.length > 0) {
      const testSuggestions = apiData.customers.slice(0, 3).map((customer: any, index: number) => {
        if (customer?.usuario) {
          const nombres = customer.usuario.nombres || '';
          const apellidos = customer.usuario.apellidos || '';
          const fullName = `${nombres} ${apellidos}`.trim() || 'Cliente sin nombre';
          return `👤 ${fullName} (Test ${index + 1})`;
        }
        return `👤 Cliente ${index + 1} (sin usuario)`;
      });
      setSearchSuggestions(testSuggestions);
      return;
    }
    
    // Buscar coincidencias exactas y parciales
    const exactMatches: string[] = [];
    const partialMatches: string[] = [];
    
    // Buscar en páginas estáticas
    availablePages.forEach(page => {
      const pageName = page.name.toLowerCase();
      const hasExactMatch = pageName.includes(searchTerm) || 
                           page.keywords.some(keyword => keyword.toLowerCase() === searchTerm);
      
      const hasPartialMatch = page.keywords.some(keyword => 
        keyword.toLowerCase().includes(searchTerm)
      );

      if (hasExactMatch && !exactMatches.includes(page.name)) {
        exactMatches.push(page.name);
      } else if (hasPartialMatch && !partialMatches.includes(page.name) && !exactMatches.includes(page.name)) {
        partialMatches.push(page.name);
      }
    });

    // Buscar en datos de clientes
    if (apiData.customers && apiData.customers.length > 0) {
      console.log('Searching in', apiData.customers.length, 'customers for term:', searchTerm);
      
      apiData.customers.forEach((customer: any) => {
        if (!customer?.usuario) {
          return;
        }
        
        const nombres = customer.usuario.nombres || '';
        const apellidos = customer.usuario.apellidos || '';
        const correo = customer.usuario.correo || '';
        const telefono = customer.telefono || '';
        
        const fullName = `${nombres} ${apellidos}`.trim();
        const searchableText = `${fullName} ${correo} ${telefono}`.toLowerCase();
        
        if (searchableText.includes(searchTerm) && searchTerm.length >= 1) {
          console.log('Found match in customer:', fullName, 'matches term:', searchTerm);
          let displayName = '';
          let suggestion = '';
          
          // Determinar qué tipo de coincidencia es
          if (fullName.toLowerCase().includes(searchTerm)) {
            displayName = fullName || correo || 'Cliente';
            suggestion = `👤 ${displayName}`;
          } else if (correo.toLowerCase().includes(searchTerm)) {
            displayName = `${fullName} (${correo})` || correo;
            suggestion = `📧 ${displayName}`;
          } else if (telefono.includes(searchTerm)) {
            displayName = `${fullName} (${telefono})` || telefono;
            suggestion = `� ${displayName}`;
          }
          
          if (suggestion && searchTerm.length >= 2 && !exactMatches.includes(suggestion) && !partialMatches.includes(suggestion)) {
            if (fullName.toLowerCase().startsWith(searchTerm) || correo.toLowerCase().startsWith(searchTerm) || telefono.startsWith(searchTerm)) {
              exactMatches.push(suggestion);
            } else {
              partialMatches.push(suggestion);
            }
          }
        }
      });
    } else {
      console.log('No customers data available for search:', {
        hasCustomers: !!apiData.customers,
        customersLength: apiData.customers?.length,
        isLoading: apiDataLoading
      });
    }

    // Buscar en datos de ventas (productos/servicios vendidos)
    if (apiData.sales && apiData.sales.length > 0 && searchTerm.length >= 2) {
      const uniqueProducts = new Set<string>();
      
      apiData.sales.forEach((sale: any) => {
        if (!sale) return;
        
        // Buscar en tipo de venta
        if (sale.tipo_venta && sale.tipo_venta.toLowerCase().includes(searchTerm)) {
          const suggestion = `💼 ${sale.tipo_venta}`;
          if (!exactMatches.includes(suggestion) && !partialMatches.includes(suggestion)) {
            uniqueProducts.add(suggestion);
          }
        }
        
        // Buscar en detalles de productos si existen
        if (sale.detalles && Array.isArray(sale.detalles)) {
          sale.detalles.forEach((detail: any) => {
            if (detail.producto && detail.producto.nombre) {
              const productName = detail.producto.nombre.toLowerCase();
              if (productName.includes(searchTerm)) {
                const suggestion = `🛍️ ${detail.producto.nombre}`;
                if (!exactMatches.includes(suggestion) && !partialMatches.includes(suggestion)) {
                  uniqueProducts.add(suggestion);
                }
              }
            }
          });
        }
      });
      
      // Agregar productos únicos a las coincidencias
      Array.from(uniqueProducts).slice(0, 5).forEach(product => {
        partialMatches.push(product);
      });
    }

    // Combinar resultados priorizando coincidencias exactas
    const allMatches = [...exactMatches, ...partialMatches].slice(0, 8); // Máximo 8 sugerencias
    console.log('Search results:', {
      searchTerm,
      exactMatches,
      partialMatches,
      allMatches,
      apiDataStatus: {
        customersCount: apiData.customers?.length || 0,
        salesCount: apiData.sales?.length || 0,
        isLoading: apiDataLoading
      }
    });
    setSearchSuggestions(allMatches);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    filterSuggestions(value);
    
    if (value.trim() && !searchDropdownOpen) {
      setSearchDropdownOpen(true);
    } else if (!value.trim()) {
      setSearchDropdownOpen(false);
    }
  };

  const handleSuggestionClick = (suggestionName: string) => {
    // Detectar tipo de sugerencia
    if (suggestionName.startsWith('👤') || suggestionName.startsWith('📧') || suggestionName.startsWith('📞')) {
      // Es un cliente/email/teléfono - navegar a la tabla de clientes en dashboard
      setSearchDropdownOpen(false);
      setSearchQuery('');
      
      if (pathname === '/admin') {
        // Scroll a la sección de clientes en dashboard
        setTimeout(() => {
          const customersElement = document.querySelector('.dashboard-bottom');
          if (customersElement) {
            customersElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            // Opcional: resaltar el cliente específico
            let searchInfo = '';
            if (suggestionName.startsWith('👤')) {
              searchInfo = suggestionName.replace('👤 ', '');
            } else if (suggestionName.startsWith('📧')) {
              searchInfo = suggestionName.replace('📧 ', '');
            } else if (suggestionName.startsWith('📞')) {
              searchInfo = suggestionName.replace('� ', '');
            }
            console.log('Buscando cliente:', searchInfo);
          }
        }, 100);
      } else {
        navigate('/admin');
      }
      return;
    }
    
    if (suggestionName.startsWith('💼') || suggestionName.startsWith('🛍️')) {
      // Es un producto/servicio - navegar a servicios o dashboard
      setSearchDropdownOpen(false);
      setSearchQuery('');
      
      if (suggestionName.startsWith('💼')) {
        // Tipo de venta - ir a dashboard para ver sales performance
        if (pathname === '/admin') {
          setTimeout(() => {
            const salesElement = document.querySelector('.dashboard-middle-left');
            if (salesElement) salesElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 100);
        } else {
          navigate('/admin');
        }
      } else {
        // Producto específico - ir a servicios
        navigate('/admin/services');
      }
      return;
    }

    // Sugerencia de página estática
    const page = availablePages.find(p => p.name === suggestionName);
    if (page) {
      // Para elementos específicos del dashboard, mantener en la misma página
      if (page.path === '/admin' && suggestionName !== 'Dashboard') {
        // Solo cerrar el dropdown y limpiar la búsqueda, mantener en dashboard
        setSearchDropdownOpen(false);
        setSearchQuery('');
        
        // Opcional: hacer scroll a la sección específica si existe
        const scrollToSection = () => {
          setTimeout(() => {
            if (suggestionName.includes('Sales Performance') || suggestionName.includes('Sales')) {
              const salesElement = document.querySelector('.dashboard-middle-left');
              if (salesElement) salesElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else if (suggestionName.includes('Categories') || suggestionName.includes('Popular')) {
              const categoriesElement = document.querySelector('.dashboard-middle-right');
              if (categoriesElement) categoriesElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else if (suggestionName.includes('Customers') || suggestionName.includes('Recent')) {
              const customersElement = document.querySelector('.dashboard-bottom');
              if (customersElement) customersElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else if (suggestionName.includes('KPI') || suggestionName.includes('Total')) {
              const kpiElement = document.querySelector('.kpi-row');
              if (kpiElement) kpiElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }, 100);
        };
        
        if (pathname === '/admin') {
          scrollToSection();
        } else {
          navigate(page.path);
        }
      } else {
        // Para otras páginas, navegar normalmente
        navigate(page.path);
      }
    }
    setSearchDropdownOpen(false);
    setSearchQuery('');
  };

  const toggleSidebar = () => {
    setSidebarExpanded(!sidebarExpanded);
  };

  const toggleSearch = () => {
    setSearchDropdownOpen(!searchDropdownOpen);
  };

  const isActiveRoute = (route: string) => {
    const exact = exactActiveRoutes ?? ['/admin'];
    if (exact.includes(route)) return pathname === route;
    return pathname.startsWith(route);
  };

  const defaultMenuItems = [
    { href: '/admin', label: 'Dashboard', icon: 'fas fa-home' },
    { href: '/admin/calendar', label: 'Calendario', icon: 'fa-solid fa-calendar' },
    { href: '/admin/citas', label: 'Citas', icon: 'fa-solid fa-bookmark' },
    { href: '/admin/messages', label: 'Mensajes', icon: 'fa-solid fa-comments' },
    { href: '/catalog/manage', label: 'Gestión de Catálogo', icon: 'fa-solid fa-boxes-stacked' },
    { href: '/admin/membresias', label: 'Gestionar Membresías', icon: 'fa-solid fa-id-card' },
    { href: '/admin/usuarios', label: 'Gestionar Usuarios', icon: 'fa-solid fa-users-gear' },
    { href: '/admin/settings', label: 'Ajustes', icon: 'fas fa-cog' },
    { href: '/admin/help', label: 'Ayuda', icon: 'fas fa-question-circle' }
  ];

  const menuItems = menuItemsOverride ?? defaultMenuItems;

  return (
    <AuthProvider>
      <div className={`main-layout ${sidebarExpanded ? 'sidebar-expanded' : ''}`}>
        <Modal isOpen={shouldDenyAccess} onClose={handleGoToLogin}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
            <h2 style={{ margin: 0 }}>Acceso denegado</h2>
            <button
              type="button"
              onClick={handleGoToLogin}
              style={{
                background: '#ffffff',
                color: '#000000',
                border: 'none',
                borderRadius: 8,
                padding: '10px 16px',
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              Ir a Login
            </button>
          </div>
        </Modal>

        {/* Header */}
        {header ?? <AdminHeaderMain />}

        {/* Sidebar */}
        <aside className={`sidebar ${sidebarExpanded ? 'expanded' : ''}`}>
        <div className="sidebar-header">
          <span 
            className="sidebar-menu-icon" 
            onClick={toggleSidebar}
            style={{ cursor: 'pointer' }}
          >
            <i className="fa-solid fa-bars"></i>
          </span>
          <img src="/assets/logo_spi.png" alt="Logo" className="sidebar-logo" />
          <span className="sidebar-company">{resolvedCompanyLabel}</span>
        </div>
        
        <nav>
          <ul>
            {/* Search */}
            <li className="sidebar-search-li">
              <button 
                className="sidebar-search-btn"
                onClick={toggleSearch}
              >
                <span className="sidebar-icon">
                  <i className="fa-solid fa-magnifying-glass"></i>
                </span>
                <span className="sidebar-label">Buscar</span>
              </button>
              
              {searchDropdownOpen && (
                <div className="sidebar-search-dropdown">
                  <div className="sidebar-search-arrow"></div>
                  <input 
                    type="text" 
                    className="sidebar-search-input" 
                    placeholder={apiDataLoading ? "Cargando datos..." : "Buscar en la página..."}
                    value={searchQuery}
                    onChange={handleSearchChange}
                    autoComplete="off"
                    disabled={apiDataLoading}
                  />
                  <ul className="sidebar-search-suggestions">
                    {searchSuggestions.map((suggestion, index) => {
                      // Determinar el icono basado en el tipo de sugerencia
                      let icon = 'fas fa-search';
                      let displayText = suggestion;
                      
                      if (suggestion.startsWith('👤')) {
                        icon = 'fas fa-user';
                        displayText = suggestion.replace('👤 ', '');
                      } else if (suggestion.startsWith('�')) {
                        icon = 'fas fa-envelope';
                        displayText = suggestion.replace('📧 ', '');
                      } else if (suggestion.startsWith('📞')) {
                        icon = 'fas fa-phone';
                        displayText = suggestion.replace('📞 ', '');
                      } else if (suggestion.startsWith('�💼')) {
                        icon = 'fas fa-briefcase';
                        displayText = suggestion.replace('💼 ', '');
                      } else if (suggestion.startsWith('🛍️')) {
                        icon = 'fas fa-shopping-cart';
                        displayText = suggestion.replace('🛍️ ', '');
                      } else {
                        // Sugerencia de página estática
                        const pageInfo = availablePages.find(p => p.name === suggestion);
                        icon = pageInfo?.icon || 'fas fa-search';
                      }
                      
                      return (
                        <li 
                          key={index} 
                          className="sidebar-search-suggestion"
                          onClick={() => handleSuggestionClick(suggestion)}
                        >
                          <i className={icon}></i>
                          <span>{displayText}</span>
                        </li>
                      );
                    })}
                    {searchSuggestions.length === 0 && searchQuery.trim() && (
                      <li className="sidebar-search-no-results">
                        <i className="fas fa-exclamation-circle"></i>
                        <span>
                          {apiDataLoading ? 'Cargando datos...' : 'No se encontraron resultados'}
                        </span>
                      </li>
                    )}
                    {searchSuggestions.length === 0 && !searchQuery.trim() && apiDataLoading && (
                      <li className="sidebar-search-no-results">
                        <i className="fas fa-spinner fa-spin"></i>
                        <span>Cargando base de datos...</span>
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </li>
            
            {/* Menu Items */}
            {menuItems.map((item) => (
              <li key={item.href}>
                <Link 
                  to={item.href} 
                  className={isActiveRoute(item.href) ? 'active' : ''}
                  style={{ textDecoration: 'none' }}
                >
                  <span className="sidebar-icon">
                    <i className={item.icon}></i>
                  </span>
                  <span className="sidebar-label">{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

        {/* Main Content */}
        <div className={`content ${sidebarExpanded ? 'blurred' : ''}`}>
          {!shouldDenyAccess && children}
        </div>

        {/* Overlay for mobile */}
        {sidebarExpanded && (
          <div 
            className="sidebar-overlay"
            onClick={() => setSidebarExpanded(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              zIndex: 999
            }}
          />
        )}
      </div>
    </AuthProvider>
  );
};

export default AdminLayout;