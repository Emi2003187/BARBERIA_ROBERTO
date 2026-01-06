import React, { useState, useEffect } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import '../../../styles/features/dashboard.css';
import '../../../styles/components/sidemenu.css';
import '../../../styles/features/admin-header.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface KPI {
  id: string;
  title: string;
  value: string | number;
  trend?: string;
  iconClass?: string;
  highlight?: boolean;
}

interface Customer {
  id: number;
  usuario: {
    id: number;
    nombres: string;
    apellidos: string;
    correo: string;
    fecha_registro?: string;
    date_joined?: string;
    ultimo_login?: string;
  };
  telefono?: string;
  fecha_registro?: string;
}

interface Membership {
  usuario: {
    id: number;
  };
  membresia: {
    nombre: string;
  };
}

interface Venta {
  id: number;
  usuario: {
    id: number;
  };
  total?: number | string;
  fecha?: string;
  fecha_envio?: string;
  created_at?: string;
  detalles?: DetalleVenta[];
}

interface DetalleVenta {
  cantidad: number;
  servicio?: any;
  producto?: any;
  venta?: {
    fecha?: string;
  };
}

interface TypeGroups {
  [key: string]: {
    total: number;
    today: number;
    month: number;
    year: number;
  };
}

interface MonthlyGroups {
  [key: string]: {
    name: string;
    date: Date;
    Servicios: number;
    Productos: number;
  };
}

const AdminDashboard: React.FC = () => {
  const [kpis, setKpis] = useState<KPI[]>([
    { id: 'total-sales', title: 'Total Sales', value: 'Loading...', trend: '+2 031', iconClass: 'fas fa-shopping-bag', highlight: true },
    { id: 'total-income', title: 'Total Income', value: 'Loading...', trend: '-2,201', iconClass: 'fas fa-dollar-sign' },
    { id: 'total-clients', title: 'Total Clients', value: 'Loading...', trend: '+3 392', iconClass: 'fas fa-users' }
  ]);

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [salesChartPeriod, setSalesChartPeriod] = useState('total');
  const [salesTypeGroups, setSalesTypeGroups] = useState<TypeGroups>({});
  const [monthlyGroups, setMonthlyGroups] = useState<MonthlyGroups>({});
  const [isLoading, setIsLoading] = useState(true);

  const perPage = 4;

  // API Helper
  const safeFetchJson = async (url: string) => {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Accept": "application/json",
        "ngrok-skip-browser-warning": "true"
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text();
      console.error(`Non-JSON response from ${url}:`, text.substring(0, 200));
      throw new Error(`Server returned ${contentType || 'unknown content type'} instead of JSON`);
    }

    return await response.json();
  };

  // Date helper
  const getItemDate = (item: any): Date | null => {
    if (!item || typeof item !== 'object') return null;
    const candidates = [item.fecha, item.fecha_envio, item.created_at, item.timestamp];
    for (const c of candidates) {
      if (c) return new Date(c);
    }
    return null;
  };

  // Get sale type from details
  const getSaleType = (detalle: any): string => {
    if (!detalle || typeof detalle !== 'object') return 'Otro';
    
    if (detalle.servicio && detalle.servicio !== null) {
      return 'Servicios';
    }
    
    if (detalle.producto && detalle.producto !== null) {
      return 'Productos';
    }
    
    return 'Otro';
  };

  // Parse total price
  const parsePrecioTotal = (item: any): number => {
    if (!item || typeof item !== 'object') return NaN;
    
    if (item.total !== undefined && item.total !== null) {
      let total = item.total;
      if (typeof total === 'string') {
        total = total.replace(/[^0-9.-]/g, '');
      }
      const numericTotal = Number(total);
      if (!isNaN(numericTotal)) return numericTotal;
    }
    
    return NaN;
  };

  // Extract user ID
  const extractUsuarioId = (item: any): number | null => {
    if (!item || typeof item !== 'object') return null;
    if (item.usuario && typeof item.usuario === 'object' && item.usuario.id !== undefined) {
      return item.usuario.id;
    }
    return null;
  };

  // Update KPI value
  const updateKpiValue = (kpiId: string, value: string | number) => {
    setKpis(prevKpis => 
      prevKpis.map(kpi => 
        kpi.id === kpiId ? { ...kpi, value } : kpi
      )
    );
  };

  // Update KPI trend
  const updateKpiTrend = (kpiId: string, trendText: string) => {
    setKpis(prevKpis => 
      prevKpis.map(kpi => 
        kpi.id === kpiId ? { ...kpi, trend: trendText } : kpi
      )
    );
  };

  // Fetch sales data
  const fetchSalesData = async () => {
    try {
      const data = await safeFetchJson('https://praedial-noemi-hyperparasitic.ngrok-free.dev/api/ventas');
      const list = Array.isArray(data) ? data : (Array.isArray(data.results) ? data.results : []);
      
      return list;
    } catch (error) {
      console.error('Failed to fetch sales:', error);
      return [];
    }
  };

  // Fetch total sales and update KPI
  const fetchTotalSalesAndUpdate = async () => {
    try {
      const list = await fetchSalesData();
      
      const uniqueIds = new Set();
      let todayCount = 0;
      const today = new Date();
      const isSameDay = (a: Date, b: Date) => 
        a.getFullYear() === b.getFullYear() && 
        a.getMonth() === b.getMonth() && 
        a.getDate() === b.getDate();
      
      list.forEach((item: Venta) => {
        if (item && item.id !== undefined && item.id !== null) {
          uniqueIds.add(String(item.id));
          
          const d = getItemDate(item);
          if (d && isSameDay(d, today)) todayCount += 1;
        }
      });

      const totalSales = uniqueIds.size;
      const formatted = new Intl.NumberFormat('es-ES').format(totalSales);
      updateKpiValue('total-sales', formatted);
      updateKpiTrend('total-sales', `+${todayCount}`);
    } catch (err) {
      console.error('Failed to fetch total sales:', err);
      updateKpiValue('total-sales', 'Error');
    }
  };

  // Fetch total income and update KPI
  const fetchTotalIncomeAndUpdate = async () => {
    try {
      const list = await fetchSalesData();
      
      let total = 0;
      let todayTotal = 0;
      let validItems = 0;
      const today = new Date();
      const isSameDay = (a: Date, b: Date) => 
        a.getFullYear() === b.getFullYear() && 
        a.getMonth() === b.getMonth() && 
        a.getDate() === b.getDate();
      
      list.forEach((item: Venta) => {
        const v = parsePrecioTotal(item);
        if (!isNaN(v)) {
          total += v;
          validItems++;
          
          const d = getItemDate(item);
          if (d && isSameDay(d, today)) {
            todayTotal += v;
          }
        }
      });
      
      const formatted = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'USD' }).format(total);
      updateKpiValue('total-income', formatted);
      
      let trendText = todayTotal > 0 ? 
        `+${new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'USD' }).format(todayTotal)}` :
        '$0.00';
      updateKpiTrend('total-income', trendText);
    } catch (err) {
      console.error('Failed to fetch total income:', err);
      updateKpiValue('total-income', 'Error');
    }
  };

  // Fetch unique clients and update KPI
  const fetchUniqueClientsAndUpdate = async () => {
    try {
      const list = await fetchSalesData();
      
      const allClientIds = new Set();
      const todayClientIds = new Set();
      const today = new Date();
      const isSameDay = (a: Date, b: Date) => 
        a.getFullYear() === b.getFullYear() && 
        a.getMonth() === b.getMonth() && 
        a.getDate() === b.getDate();
      
      list.forEach((item: Venta) => {
        const uid = extractUsuarioId(item);
        if (uid !== null && uid !== undefined) {
          const clientId = String(uid);
          allClientIds.add(clientId);
          
          const d = getItemDate(item);
          if (d && isSameDay(d, today)) {
            todayClientIds.add(clientId);
          }
        }
      });
      
      const totalClients = allClientIds.size;
      const todayNewClients = todayClientIds.size;
      
      const formatted = new Intl.NumberFormat('es-ES').format(totalClients);
      updateKpiValue('total-clients', formatted);
      
      const trendText = todayNewClients > 0 ? `+${todayNewClients}` : '0';
      updateKpiTrend('total-clients', trendText);
    } catch (err) {
      console.error('Failed to fetch unique clients:', err);
      updateKpiValue('total-clients', 'Error');
    }
  };

  // Fetch and process sales performance data
  const fetchSalesPerformanceAndRender = async () => {
    try {
      const list = await fetchSalesData();
      
      const monthlyGroups: MonthlyGroups = {};
      const typeGroups: TypeGroups = { 
        'Servicios': { total: 0, today: 0, month: 0, year: 0 }, 
        'Productos': { total: 0, today: 0, month: 0, year: 0 } 
      };
      
      const today = new Date();
      const isSameDay = (a: Date, b: Date) => 
        a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
      const isSameMonth = (a: Date, b: Date) => 
        a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
      const isSameYear = (a: Date, b: Date) => 
        a.getFullYear() === b.getFullYear();

      list.forEach((venta: Venta) => {
        const ventaDate = getItemDate(venta);
        
        if (venta.detalles && Array.isArray(venta.detalles)) {
          venta.detalles.forEach((detalle: DetalleVenta) => {
            const type = getSaleType(detalle);
            const cantidad = detalle.cantidad || 1;
            
            if (!typeGroups[type]) {
              typeGroups[type] = { total: 0, today: 0, month: 0, year: 0 };
            }
            typeGroups[type].total += cantidad;
            
            if (ventaDate) {
              if (isSameDay(ventaDate, today)) typeGroups[type].today += cantidad;
              if (isSameMonth(ventaDate, today)) typeGroups[type].month += cantidad;
              if (isSameYear(ventaDate, today)) typeGroups[type].year += cantidad;
              
              const monthKey = `${ventaDate.getFullYear()}-${(ventaDate.getMonth() + 1).toString().padStart(2, '0')}`;
              const monthName = ventaDate.toLocaleDateString('es-ES', { year: 'numeric', month: 'long' });
              
              if (!monthlyGroups[monthKey]) {
                monthlyGroups[monthKey] = {
                  name: monthName,
                  date: ventaDate,
                  Servicios: 0,
                  Productos: 0
                };
              }
              
              monthlyGroups[monthKey][type as 'Servicios' | 'Productos'] += cantidad;
            }
          });
        }
      });

      setSalesTypeGroups(typeGroups);
      setMonthlyGroups(monthlyGroups);
    } catch (err) {
      console.error('Error building sales performance stats:', err);
    }
  };

  // Fetch customers data
  const fetchCustomersAndRender = async () => {
    try {
      const customersData = await safeFetchJson('https://praedial-noemi-hyperparasitic.ngrok-free.dev/api/perfiles-clientes/');
      const customersList = Array.isArray(customersData) ? customersData : (Array.isArray(customersData.results) ? customersData.results : []);
      
      const membershipsData = await safeFetchJson('https://praedial-noemi-hyperparasitic.ngrok-free.dev/api/usuarios-membresias');
      const membershipsList = Array.isArray(membershipsData) ? membershipsData : (Array.isArray(membershipsData.results) ? membershipsData.results : []);
      
      setCustomers(customersList);
      setMemberships(membershipsList);
    } catch (err) {
      console.error('Failed to fetch customers:', err);
    }
  };

  // Initialize dashboard
  useEffect(() => {
    const initializeDashboard = async () => {
      setIsLoading(true);
      
      await Promise.all([
        fetchTotalSalesAndUpdate(),
        fetchTotalIncomeAndUpdate(),
        fetchUniqueClientsAndUpdate(),
        fetchSalesPerformanceAndRender(),
        fetchCustomersAndRender()
      ]);
      
      setIsLoading(false);
    };

    initializeDashboard();
  }, []);

  // Sales chart data
  const getSalesChartData = () => {
    const labels = Object.keys(salesTypeGroups);
    const data = labels.map(label => salesTypeGroups[label] ? (salesTypeGroups[label][salesChartPeriod as keyof TypeGroups['Servicios']] || 0) : 0);
    
    return {
      labels,
      datasets: [{
        label: `Ventas (${salesChartPeriod})`,
        data,
        backgroundColor: ['#3a3aff66', '#bcbcff66'],
        borderColor: ['#3a3aff', '#bcbcff'],
        borderWidth: 1
      }]
    };
  };

  // Categories chart data
  const getCategoriesChartData = () => {
    const labels = Object.keys(salesTypeGroups);
    const data = labels.map(label => salesTypeGroups[label] ? (salesTypeGroups[label].total || 0) : 0);
    
    return {
      labels,
      datasets: [{
        data,
        backgroundColor: ['#3a3aff', '#bcbcff'],
        hoverOffset: 6
      }]
    };
  };

  // Customer helpers
  const nameOf = (item: Customer): string => {
    if (!item || !item.usuario) return '—';
    const nombres = item.usuario.nombres || '';
    const apellidos = item.usuario.apellidos || '';
    if (!nombres && !apellidos) return '—';
    return `${nombres} ${apellidos}`.trim();
  };

  const dateOf = (item: Customer): string => {
    let d = null;
    if (item) {
      if (item.usuario) {
        d = item.usuario.fecha_registro || item.usuario.date_joined || item.usuario.ultimo_login;
      }
      if (!d) d = item.fecha_registro;
    }
    
    if (!d) return '—';
    
    try {
      const date = new Date(d);
      if (isNaN(date.getTime())) return '—';
      
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${day}/${month}/${year} ${hours}:${minutes}`;
    } catch (e) {
      return '—';
    }
  };

  const phoneOf = (item: Customer): string => {
    return item?.telefono || 'No tiene';
  };

  const emailOf = (item: Customer): string => {
    return item?.usuario?.correo || '—';
  };

  const membershipOf = (item: Customer): string => {
    if (!item?.usuario?.id) return 'Básica';
    
    const userMembership = memberships.find(membership => 
      membership.usuario && membership.usuario.id === item.usuario.id
    );
    
    return userMembership?.membresia?.nombre || 'Básica';
  };

  // Pagination
  const totalPages = Math.max(1, Math.ceil(customers.length / perPage));
  const currentPageData = customers.slice((currentPage - 1) * perPage, currentPage * perPage);

  return (
    <>
      {/* KPI Cards */}
      <section className="dashboard-top">
        <div id="kpiContainer" className="kpi-row">
          {kpis.map((kpi) => (
            <div 
              key={kpi.id} 
              className={`kpi-card ${kpi.highlight ? 'kpi-primary' : ''}`}
              data-kpi-id={kpi.id}
            >
              <div className="kpi-title">{kpi.title}</div>
              <div className="kpi-value">{kpi.value}</div>
              <div className={`kpi-trend ${kpi.trend && String(kpi.trend).startsWith('-') ? 'down' : ''}`}>
                {kpi.trend || ''}
              </div>
              <span className="kpi-icon">
                <i className={kpi.iconClass || 'fas fa-chart-line'}></i>
              </span>
            </div>
          ))}
        </div>
      </section>

          {/* Charts Section */}
          <section className="dashboard-middle">
            <div className="dashboard-middle-left">
              <div className="kpi-card kpi-wide">
                <div className="kpi-title">Sales Performance</div>
                
                {/* Sales Stats Container - Full Height */}
                <div className="sales-stats">
                  {/* Chart Container - Takes remaining space */}
                  <div style={{ flex: '1 1 auto', position: 'relative', minHeight: '200px' }}>
                    {Object.keys(salesTypeGroups).length > 0 ? (
                      <Bar data={getSalesChartData()} options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: { y: { beginAtZero: true } }
                      }} />
                    ) : (
                      <div className="chart-loading">Cargando gráfico...</div>
                    )}
                  </div>
                
                  {/* Controls and Table at Bottom */}
                  <div className="sales-stats-layout">
                    <div className="sales-stats-controls">
                      <h4>Configuración</h4>
                      <label htmlFor="salesPeriodSelect">Período del Gráfico:</label>
                      <select 
                        id="salesPeriodSelect"
                        value={salesChartPeriod}
                        onChange={(e) => setSalesChartPeriod(e.target.value)}
                      >
                        <option value="today">Hoy</option>
                        <option value="month">Este Mes</option>
                        <option value="year">Este Año</option>
                        <option value="total">Total</option>
                      </select>
                    </div>
                    
                    <div className="sales-stats-table-container">
                      <table className="sales-stats-table">
                        <thead>
                          <tr>
                            <th>Mes</th>
                            <th>Servicios</th>
                            <th>Productos</th>
                            <th>Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {Object.keys(monthlyGroups).length === 0 ? (
                            <tr>
                              <td colSpan={4} className="empty">No hay datos de ventas disponibles</td>
                            </tr>
                          ) : (
                            Object.keys(monthlyGroups)
                              .sort((a, b) => monthlyGroups[b].date.getTime() - monthlyGroups[a].date.getTime())
                              .map(monthKey => {
                                const monthData = monthlyGroups[monthKey];
                                const servicios = monthData.Servicios || 0;
                                const productos = monthData.Productos || 0;
                                const total = servicios + productos;
                                
                                return (
                                  <tr key={monthKey}>
                                    <td>{monthData.name}</td>
                                    <td>{servicios}</td>
                                    <td>{productos}</td>
                                    <td><strong>{total}</strong></td>
                                  </tr>
                                );
                              })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="dashboard-middle-right">
              <div className="kpi-card kpi-wide">
                <div className="kpi-title">Popular Categories</div>
                <div style={{ 
                  flex: '1 1 auto', 
                  position: 'relative', 
                  minHeight: '300px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%',
                  height: '100%'
                }}>
                  {Object.keys(salesTypeGroups).length > 0 ? (
                    <div style={{ 
                      width: '100%', 
                      height: '100%', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center' 
                    }}>
                      <Doughnut data={getCategoriesChartData()} options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { 
                          legend: { 
                            position: 'bottom',
                            labels: {
                              usePointStyle: true,
                              padding: 20
                            }
                          } 
                        }
                      }} />
                    </div>
                  ) : (
                    <div className="chart-loading">Cargando gráfico...</div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Recent Customers */}
          <section className="dashboard-bottom">
            <div className="kpi-card kpi-wide">
              <div className="kpi-title">Recent Customers</div>
              <div className="customers-table-wrap">
                <table className="customers-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Registration Date</th>
                      <th>Phone Number</th>
                      <th>E-Mail</th>
                      <th>Membership</th>
                      <th></th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentPageData.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="empty">
                          {isLoading ? 'Cargando clientes...' : 'Sin datos que mostrar'}
                        </td>
                      </tr>
                    ) : (
                      currentPageData.map(customer => (
                        <tr key={customer.id}>
                          <td>{nameOf(customer)}</td>
                          <td>{dateOf(customer)}</td>
                          <td>{phoneOf(customer)}</td>
                          <td>{emailOf(customer)}</td>
                          <td>{membershipOf(customer)}</td>
                          <td><button className="btn small">Opciones</button></td>
                          <td><button className="btn small">Detalles</button></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
                
                {/* Pagination */}
                <div className="pagination">
                  <button 
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                  >
                    ‹
                  </button>
                  
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      className={page === currentPage ? 'active' : ''}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                  
                  <button 
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(currentPage + 1)}
                  >
                    ›
                  </button>
                </div>
              </div>
            </div>
          </section>
    </>
  );
};

export default AdminDashboard;