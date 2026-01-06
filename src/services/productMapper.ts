// Utilidad de normalización para productos, servicios y cortes
// Centraliza la conversión de la respuesta API (en español) a un shape común usado en el catálogo.

// Tipos de las respuestas API (esquemas actuales)
export interface APIProducto {
  id: number;
  nombre: string;
  descripcion: string;
  precio: string; // viene como string
  stock: number;
  creado_en: string;
  imagen?: string;
}

export interface APIServicioCorteReferencia {
  id: number;
  nombre: string;
  descripcion: string;
  imagen_referencia?: string;
  activo: boolean;
  creado_en: string;
  creado_por: number;
}

export interface APIServicio {
  id: number;
  nombre: string;
  descripcion: string;
  precio: string; // string numérico
  duracion_minutos?: number;
  corte_predeterminado?: APIServicioCorteReferencia | null;
  corte_predeterminado_id?: number | null;
  reseñas?: string | null;
  imagen?: string; // campo nuevo priorizado
  creado_en: string;
  promedio_calificacion?: string; // "0.00"
}

export interface APICorteDetalle {
  id: number;
  seccion: {
    id: number;
    codigo: string; // p.ej. FRENTE, NUCA
    nombre: string; // p.ej. Frente, Nuca
    posicion_ui: string; // p.ej. arriba-centro
  };
  descripcion: string;
  guardia_maquina?: string; // "#2"
  longitud_mm?: string; // "6.00"
  tecnica?: string; // "Fade"
  corte: number; // id del corte padre
}

export interface APICorteCreador {
  id: number;
  username: string;
  rol: string;
  nombres: string;
  apellidos: string;
  correo: string;
  // otros campos ignorados para normalización
}

export interface APICorte {
  id: number;
  creado_por: APICorteCreador;
  creado_por_id?: number;
  detalles: APICorteDetalle[];
  nombre: string;
  descripcion: string;
  imagen_referencia?: string;
  activo: boolean;
  creado_en: string;
}

// Detalle normalizado de corte
export interface CorteDetailNormalized {
  id: number;
  sectionCode: string;
  sectionName: string;
  uiPosition: string;
  description: string;
  guard?: string;
  lengthMm?: string;
  technique?: string;
}

// Shape normalizado común para el front
export interface NormalizedItem {
  id: string; // incluye prefijo de tipo
  type: 'producto' | 'servicio' | 'corte';
  name: string;
  description?: string;
  price: number; // 0 cuando no aplica (cortes)
  image: string;
  category: string; // etiqueta legible
  createdAt?: string; // ISO string desde la API (creado_en)
  stock?: number;
  originalPrice?: number;
  discount?: number;
  isOnSale?: boolean;
  durationMinutes?: number;
  averageRating?: number;
  details?: CorteDetailNormalized[]; // sólo cortes
  raw?: unknown; // opcional para depuración
}

const PLACEHOLDER_IMAGE = '/assets/placeholder-product.jpg';

// Normaliza un producto
export function normalizeProducto(p: APIProducto): NormalizedItem {
  const price = parseFloat(p.precio) || 0;
  return {
    id: `producto-${p.id}`,
    type: 'producto',
    name: p.nombre,
    description: p.descripcion,
    price,
    image: p.imagen || PLACEHOLDER_IMAGE,
    category: 'Producto',
    createdAt: p.creado_en,
    stock: p.stock,
    isOnSale: false,
    raw: p
  };
}

// Normaliza un servicio
export function normalizeServicio(s: APIServicio): NormalizedItem {
  const price = parseFloat(s.precio) || 0;
  // Construir descripción con duración y calificación si existen
  let descripcion = s.descripcion;
  if (s.duracion_minutos) {
    const horas = Math.floor(s.duracion_minutos / 60);
    const minutos = s.duracion_minutos % 60;
    const duracionTexto = horas > 0 ? `${horas}h ${minutos > 0 ? minutos + 'm' : ''}` : `${minutos}m`;
    descripcion += ` | Duración: ${duracionTexto}`;
  }
  if (s.promedio_calificacion) {
    const cal = parseFloat(s.promedio_calificacion);
    if (!isNaN(cal) && cal > 0) {
      descripcion += ` | Calificación: ${cal.toFixed(1)}/5★`;
    }
  }
  const calificacionNum = parseFloat(s.promedio_calificacion || '0') || 0;
  return {
    id: `servicio-${s.id}`,
    type: 'servicio',
    name: s.nombre,
    description: descripcion,
    price,
    image: s.imagen || s.corte_predeterminado?.imagen_referencia || PLACEHOLDER_IMAGE,
    category: 'Servicio',
    createdAt: s.creado_en,
    isOnSale: calificacionNum >= 4.5,
    durationMinutes: s.duracion_minutos,
    averageRating: calificacionNum > 0 ? calificacionNum : undefined,
    raw: s
  };
}

// Normaliza un corte
export function normalizeCorte(c: APICorte): NormalizedItem {
  // Construir descripción sintetizada a partir de los detalles
  const detallesNorm: CorteDetailNormalized[] = (c.detalles || []).map(d => ({
    id: d.id,
    sectionCode: d.seccion.codigo,
    sectionName: d.seccion.nombre,
    uiPosition: d.seccion.posicion_ui,
    description: d.descripcion,
    guard: d.guardia_maquina,
    lengthMm: d.longitud_mm,
    technique: d.tecnica
  }));

  const descripcionDetallada = detallesNorm.length > 0
    ? detallesNorm.map(d => `${d.sectionName}: ${d.description}${d.lengthMm ? ` (${d.lengthMm}mm)` : ''}`).join(' | ')
    : c.descripcion;

  return {
    id: `corte-${c.id}`,
    type: 'corte',
    name: c.nombre,
    description: descripcionDetallada,
    price: 0, // el precio se asocia normalmente a un servicio que utiliza el corte
    image: c.imagen_referencia || PLACEHOLDER_IMAGE,
    category: 'Corte',
    createdAt: c.creado_en,
    isOnSale: false,
    details: detallesNorm,
    raw: c
  };
}

// Función utilitaria para unir colecciones distintas
export function mergeNormalizedCollections(
  productos: APIProducto[],
  servicios: APIServicio[],
  cortes: APICorte[]
): NormalizedItem[] {
  return [
    ...productos.filter(p => p.stock > 0).map(normalizeProducto),
    ...servicios.map(normalizeServicio),
    ...cortes.filter(c => c.activo).map(normalizeCorte)
  ];
}
