import { useEffect, useState, type FC } from 'react';
import AdminLayoutComponent from '../../components/layout/AdminLayout';
import '../../styles/features/managecatalog.css';

type Tab = 'producto' | 'servicio' | 'corte';

const baseUrl = 'https://praedial-noemi-hyperparasitic.ngrok-free.dev/api';

type BarberOption = {
  id: number;
  label: string;
};

type CorteOption = {
  id: number;
  label: string;
};

type APIProductoRow = {
  id: number;
  nombre: string;
  descripcion?: string;
  precio?: string;
  stock?: number;
  imagen?: string;
};

type APIServicioRow = {
  id: number;
  nombre: string;
  descripcion?: string;
  precio?: string;
  duracion_minutos?: number;
  imagen?: string;
  corte_predeterminado_id?: number | null;
  corte_predeterminado?: { id: number } | null;
};

type APICorteRow = {
  id: number;
  nombre: string;
  descripcion?: string;
  imagen_referencia?: string;
  activo?: boolean;
  creado_por_id?: number;
  creado_por?: { id?: number };
};

const ManageCatalogPage: FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('producto');
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const getCommonHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      Accept: 'application/json',
      'ngrok-skip-browser-warning': 'true',
      ...(token ? { Authorization: `Token ${token}` } : {})
    } as Record<string, string>;
  };

  const getSessionUserId = (): number | null => {
    try {
      const raw = localStorage.getItem('user');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const candidate = parsed?.id ?? parsed?.user_id ?? parsed?.usuario_id ?? parsed?.pk;
      const asNumber = typeof candidate === 'string' ? Number(candidate) : candidate;
      return Number.isFinite(asNumber) ? (asNumber as number) : null;
    } catch {
      return null;
    }
  };

  const [barberOptions, setBarberOptions] = useState<BarberOption[]>([]);
  const [loadingBarbers, setLoadingBarbers] = useState(false);

  const [corteOptions, setCorteOptions] = useState<CorteOption[]>([]);
  const [loadingCortesOptions, setLoadingCortesOptions] = useState(false);

  const [productos, setProductos] = useState<APIProductoRow[]>([]);
  const [servicios, setServicios] = useState<APIServicioRow[]>([]);
  const [cortes, setCortes] = useState<APICorteRow[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  const [editingProductoId, setEditingProductoId] = useState<number | null>(null);
  const [editingServicioId, setEditingServicioId] = useState<number | null>(null);
  const [editingCorteId, setEditingCorteId] = useState<number | null>(null);

  // Producto state
  const [prodNombre, setProdNombre] = useState('');
  const [prodDescripcion, setProdDescripcion] = useState('');
  const [prodPrecio, setProdPrecio] = useState('');
  const [prodStock, setProdStock] = useState<number>(0);
  const [prodImagen, setProdImagen] = useState('');
  const [prodImagenFile, setProdImagenFile] = useState<File | null>(null);
  const [prodImageMode, setProdImageMode] = useState<'url' | 'file'>('url');
  const [prodImagenFilePreviewUrl, setProdImagenFilePreviewUrl] = useState<string>('');

  // Servicio state
  const [servNombre, setServNombre] = useState('');
  const [servDescripcion, setServDescripcion] = useState('');
  const [servPrecio, setServPrecio] = useState('');
  const [servDuracion, setServDuracion] = useState<number>(30);
  const [servImagen, setServImagen] = useState('');
  const [servImagenFile, setServImagenFile] = useState<File | null>(null);
  const [servImageMode, setServImageMode] = useState<'url' | 'file'>('url');
  const [servImagenFilePreviewUrl, setServImagenFilePreviewUrl] = useState<string>('');
  const [servCorteId, setServCorteId] = useState<number | ''>('');

  useEffect(() => {
    if (!prodImagenFile) {
      setProdImagenFilePreviewUrl('');
      return;
    }

    const objectUrl = URL.createObjectURL(prodImagenFile);
    setProdImagenFilePreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [prodImagenFile]);

  useEffect(() => {
    if (!servImagenFile) {
      setServImagenFilePreviewUrl('');
      return;
    }

    const objectUrl = URL.createObjectURL(servImagenFile);
    setServImagenFilePreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [servImagenFile]);

  // Corte state (según estructura de POST indicada)
  const [corteNombre, setCorteNombre] = useState('');
  const [corteDescripcion, setCorteDescripcion] = useState('');
  const [corteImagenRef, setCorteImagenRef] = useState('');
  const [corteImagenFile, setCorteImagenFile] = useState<File | null>(null);
  const [corteImageMode, setCorteImageMode] = useState<'url' | 'file'>('url');
  const [corteImagenFilePreviewUrl, setCorteImagenFilePreviewUrl] = useState<string>('');
  const [corteActivo, setCorteActivo] = useState(false);
  const [corteCreadoPorId, setCorteCreadoPorId] = useState<number | ''>('');

  useEffect(() => {
    if (!corteImagenFile) {
      setCorteImagenFilePreviewUrl('');
      return;
    }

    const objectUrl = URL.createObjectURL(corteImagenFile);
    setCorteImagenFilePreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [corteImagenFile]);

  useEffect(() => {
    let cancelled = false;

    const getBarberLabel = (barberProfile: any) => {
      const user = barberProfile?.usuario ?? barberProfile?.user ?? barberProfile?.usuario_detalle;

      const nombres =
        user?.nombres ??
        user?.first_name ??
        barberProfile?.nombres ??
        barberProfile?.nombre ??
        '';
      const apellidos =
        user?.apellidos ??
        user?.last_name ??
        barberProfile?.apellidos ??
        '';

      const fullName = `${String(nombres).trim()} ${String(apellidos).trim()}`.trim();
      return fullName || user?.username || user?.correo || `Barbero ${barberProfile?.id ?? ''}`.trim();
    };

    const getBarberId = (barberProfile: any): number | null => {
      const user = barberProfile?.usuario ?? barberProfile?.user ?? barberProfile?.usuario_detalle;
      const id = user?.id ?? barberProfile?.usuario_id ?? barberProfile?.user_id;
      if (typeof id === 'number') return id;
      if (typeof id === 'string' && id.trim() !== '' && !Number.isNaN(Number(id))) return Number(id);
      return null;
    };

    const fetchBarbers = async () => {
      setLoadingBarbers(true);
      try {
        const res = await fetch(`${baseUrl}/perfiles-barberos/`, {
          headers: {
            Accept: 'application/json',
            'ngrok-skip-browser-warning': 'true'
          }
        });

        if (!res.ok) throw new Error('No se pudo cargar la lista de barberos');

        const data = await res.json();
        const list = Array.isArray(data) ? data : (data?.results ?? []);

        const options: BarberOption[] = (list as any[])
          .map((bp) => {
            const id = getBarberId(bp);
            if (!id) return null;
            return { id, label: getBarberLabel(bp) };
          })
          .filter(Boolean) as BarberOption[];

        options.sort((a, b) => a.label.localeCompare(b.label));
        if (!cancelled) setBarberOptions(options);
      } catch (e) {
        if (!cancelled) {
          setBarberOptions([]);
        }
      } finally {
        if (!cancelled) setLoadingBarbers(false);
      }
    };

    fetchBarbers();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchCortesOptions = async () => {
      setLoadingCortesOptions(true);
      try {
        const res = await fetch(`${baseUrl}/cortes/`, {
          headers: {
            Accept: 'application/json',
            'ngrok-skip-browser-warning': 'true'
          }
        });

        if (!res.ok) throw new Error('No se pudo cargar la lista de cortes');

        const data = await res.json();
        const list = Array.isArray(data) ? data : (data?.results ?? []);

        const options: CorteOption[] = (list as any[])
          .map((c) => {
            const id = c?.id;
            if (typeof id !== 'number') return null;
            const label = String(c?.nombre ?? `Corte ${id}`);
            return { id, label };
          })
          .filter(Boolean) as CorteOption[];

        options.sort((a, b) => a.label.localeCompare(b.label));
        if (!cancelled) setCorteOptions(options);
      } catch (e) {
        if (!cancelled) setCorteOptions([]);
      } finally {
        if (!cancelled) setLoadingCortesOptions(false);
      }
    };

    fetchCortesOptions();
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchListForTab = async (tab: Tab, opts?: { skipLoading?: boolean }) => {
    const skipLoading = Boolean(opts?.skipLoading);
    if (!skipLoading) setLoadingList(true);
    try {
      const endpoint = tab === 'producto' ? 'productos' : tab === 'servicio' ? 'servicios' : 'cortes';
      const res = await fetch(`${baseUrl}/${endpoint}/`, {
        headers: {
          ...getCommonHeaders()
        }
      });
      if (!res.ok) throw new Error('No se pudo cargar la lista');

      const data = await res.json();
      const list = Array.isArray(data) ? data : (data?.results ?? []);

      if (tab === 'producto') setProductos(list as APIProductoRow[]);
      if (tab === 'servicio') setServicios(list as APIServicioRow[]);
      if (tab === 'corte') setCortes(list as APICorteRow[]);
    } catch (e) {
      if (tab === 'producto') setProductos([]);
      if (tab === 'servicio') setServicios([]);
      if (tab === 'corte') setCortes([]);
    } finally {
      if (!skipLoading) setLoadingList(false);
    }
  };

  const fetchAllLists = async () => {
    setLoadingList(true);
    try {
      await fetchListForTab('producto', { skipLoading: true });
      await fetchListForTab('servicio', { skipLoading: true });
      await fetchListForTab('corte', { skipLoading: true });
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchAllLists();
  }, []);

  const resetForms = () => {
    setProdNombre(''); setProdDescripcion(''); setProdPrecio(''); setProdStock(0); setProdImagen('');
    setProdImagenFile(null);
    setProdImageMode('url');
    setProdImagenFilePreviewUrl('');
    setServNombre(''); setServDescripcion(''); setServPrecio(''); setServDuracion(30); setServImagen(''); setServCorteId('');
    setServImagenFile(null);
    setServImageMode('url');
    setServImagenFilePreviewUrl('');
    setCorteNombre(''); setCorteDescripcion(''); setCorteImagenRef('');
    setCorteImagenFile(null);
    setCorteImageMode('url');
    setCorteImagenFilePreviewUrl('');
    setCorteActivo(false); setCorteCreadoPorId('');

    setEditingProductoId(null);
    setEditingServicioId(null);
    setEditingCorteId(null);
  };

  const handleSubmitProducto = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setStatusMsg('');
    try {
      const isEditing = editingProductoId !== null;

      const url = `${baseUrl}/productos/${isEditing ? `${editingProductoId}/` : ''}`;
      const method = isEditing ? 'PATCH' : 'POST';

      const hasFile = prodImageMode === 'file' && Boolean(prodImagenFile);
      const res = await fetch(url, hasFile
        ? {
            method,
            headers: { ...getCommonHeaders() },
            body: (() => {
              const formData = new FormData();
              formData.append('nombre', prodNombre);
              formData.append('descripcion', prodDescripcion);
              formData.append('precio', prodPrecio || '0.00');
              formData.append('stock', String(prodStock ?? 0));
              formData.append('imagen', prodImagenFile as File);
              return formData;
            })()
          }
        : {
            method,
            headers: { 'Content-Type': 'application/json', ...getCommonHeaders() },
            body: JSON.stringify({
              nombre: prodNombre,
              descripcion: prodDescripcion,
              precio: prodPrecio || '0.00',
              stock: prodStock,
              imagen: prodImageMode === 'url' ? (prodImagen || undefined) : undefined
            })
          }
      );
      if (!res.ok) throw new Error(isEditing ? 'Error al actualizar producto' : 'Error al crear producto');
      setStatusMsg(isEditing ? '✅ Producto actualizado correctamente' : '✅ Producto creado correctamente');
      resetForms();
      await fetchListForTab('producto');
    } catch (err) {
      setStatusMsg(`❌ ${(err as Error).message}`);
    } finally { setLoading(false); }
  };

  const handleSubmitServicio = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setStatusMsg('');
    try {
      const isEditing = editingServicioId !== null;

      const url = `${baseUrl}/servicios/${isEditing ? `${editingServicioId}/` : ''}`;
      const method = isEditing ? 'PATCH' : 'POST';

      const hasFile = servImageMode === 'file' && Boolean(servImagenFile);
      const res = await fetch(url, hasFile
        ? {
            method,
            headers: { ...getCommonHeaders() },
            body: (() => {
              const formData = new FormData();
              formData.append('nombre', servNombre);
              formData.append('descripcion', servDescripcion);
              formData.append('precio', servPrecio || '0.00');
              formData.append('duracion_minutos', String(servDuracion ?? 0));
              if (servCorteId !== '') formData.append('corte_predeterminado_id', String(Number(servCorteId)));
              formData.append('imagen', servImagenFile as File);
              return formData;
            })()
          }
        : {
            method,
            headers: { 'Content-Type': 'application/json', ...getCommonHeaders() },
            body: JSON.stringify({
              nombre: servNombre,
              descripcion: servDescripcion,
              precio: servPrecio || '0.00',
              duracion_minutos: servDuracion,
              ...(servCorteId !== '' ? { corte_predeterminado_id: Number(servCorteId) } : {}),
              imagen: servImageMode === 'url' ? (servImagen || undefined) : undefined
            })
          }
      );
      if (!res.ok) throw new Error(isEditing ? 'Error al actualizar servicio' : 'Error al crear servicio');
      setStatusMsg(isEditing ? '✅ Servicio actualizado correctamente' : '✅ Servicio creado correctamente');
      resetForms();
      await fetchListForTab('servicio');
    } catch (err) {
      setStatusMsg(`❌ ${(err as Error).message}`);
    } finally { setLoading(false); }
  };

  const handleSubmitCorte = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setStatusMsg('');
    try {
      const isEditing = editingCorteId !== null;

      const url = `${baseUrl}/cortes/${isEditing ? `${editingCorteId}/` : ''}`;
      const method = isEditing ? 'PATCH' : 'POST';

      const hasFile = corteImageMode === 'file' && Boolean(corteImagenFile);
      const creatorId = corteCreadoPorId === '' ? getSessionUserId() : Number(corteCreadoPorId);

      if (!isEditing && !creatorId) {
        throw new Error('No se pudo identificar el usuario creador (creado_por).');
      }

      const res = await fetch(
        url,
        hasFile
          ? {
              method,
              headers: { ...getCommonHeaders() },
              body: (() => {
                const formData = new FormData();
                if (!isEditing) formData.append('creado_por', String(creatorId));
                formData.append('nombre', corteNombre);
                formData.append('descripcion', corteDescripcion);
                formData.append('activo', String(Boolean(corteActivo)));
                formData.append('imagen', corteImagenFile as File);
                return formData;
              })()
            }
          : {
              method,
              headers: { 'Content-Type': 'application/json', ...getCommonHeaders() },
              body: JSON.stringify({
                ...(!isEditing ? { creado_por: creatorId } : {}),
                nombre: corteNombre,
                descripcion: corteDescripcion,
                imagen_referencia: corteImageMode === 'url' ? (corteImagenRef || '') : '',
                activo: Boolean(corteActivo)
              })
            }
      );
      if (!res.ok) throw new Error(isEditing ? 'Error al actualizar corte' : 'Error al crear corte');
      setStatusMsg(isEditing ? '✅ Corte actualizado correctamente' : '✅ Corte creado correctamente');
      resetForms();
      await fetchListForTab('corte');
    } catch (err) {
      setStatusMsg(`❌ ${(err as Error).message}`);
    } finally { setLoading(false); }
  };

  const startEditProducto = (p: APIProductoRow) => {
    setActiveTab('producto');
    setEditingProductoId(p.id);
    setProdNombre(p.nombre ?? '');
    setProdDescripcion(p.descripcion ?? '');
    setProdPrecio(p.precio ?? '');
    setProdStock(typeof p.stock === 'number' ? p.stock : 0);
    setProdImagen(p.imagen ?? '');
    setProdImagenFile(null);
    setProdImageMode('url');
    setProdImagenFilePreviewUrl('');
  };

  const startEditServicio = (s: APIServicioRow) => {
    setActiveTab('servicio');
    setEditingServicioId(s.id);
    setServNombre(s.nombre ?? '');
    setServDescripcion(s.descripcion ?? '');
    setServPrecio(s.precio ?? '');
    setServDuracion(typeof s.duracion_minutos === 'number' ? s.duracion_minutos : 30);
    setServImagen(s.imagen ?? '');
    setServImagenFile(null);
    setServImageMode('url');
    setServImagenFilePreviewUrl('');
    const corteId = s.corte_predeterminado_id ?? s.corte_predeterminado?.id ?? null;
    setServCorteId(corteId ? Number(corteId) : '');
  };

  const startEditCorte = (c: APICorteRow) => {
    setActiveTab('corte');
    setEditingCorteId(c.id);
    setCorteNombre(c.nombre ?? '');
    setCorteDescripcion(c.descripcion ?? '');
    setCorteImagenRef(c.imagen_referencia ?? '');
    setCorteImagenFile(null);
    setCorteImageMode('url');
    setCorteImagenFilePreviewUrl('');
    setCorteActivo(Boolean(c.activo));
    const creatorId = c.creado_por_id ?? c.creado_por?.id;
    setCorteCreadoPorId(typeof creatorId === 'number' ? creatorId : '');
  };

  const deleteItem = async (tab: Tab, id: number) => {
    const label = tab === 'producto' ? 'producto' : tab === 'servicio' ? 'servicio' : 'corte';
    if (!window.confirm(`¿Eliminar este ${label}? Esta acción no se puede deshacer.`)) return;

    setLoading(true);
    setStatusMsg('');
    try {
      const endpoint = tab === 'producto' ? 'productos' : tab === 'servicio' ? 'servicios' : 'cortes';
      const res = await fetch(`${baseUrl}/${endpoint}/${id}/`, {
        method: 'DELETE',
        headers: {
          ...getCommonHeaders()
        }
      });
      if (!res.ok) throw new Error(`Error al eliminar ${label}`);

      setStatusMsg(`✅ ${label} eliminado correctamente`);
      resetForms();
      await fetchListForTab(tab);
    } catch (e) {
      setStatusMsg(`❌ ${(e as Error).message}`);
    } finally {
      setLoading(false);
    }
  };

  // Los detalles no forman parte del POST simplificado para cortes según la estructura indicada

  return (
    <AdminLayoutComponent>
      <div className="admin-simple-page manage-catalog-page">
        <main className="mc-container">
          <div className="mc-layout">
            <section className="mc-left">
              <h1 className="mc-title">Gestión de Catálogo (CRUD)</h1>
              <p className="mc-subtitle">
                Crea nuevos productos, servicios o cortes. Completa los campos y envía el formulario.
              </p>

              <section className="mc-section">
                <h2 className="mc-section-title">Crear / Editar</h2>
                <div className="mc-tabs">
                  {(['producto','servicio','corte'] as Tab[]).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`mc-tab ${activeTab === tab ? 'active' : ''}`}
                    >
                      {tab.toUpperCase()}
                    </button>
                  ))}
                </div>

              {statusMsg && (
                <div className={`mc-status ${statusMsg.startsWith('✅') ? 'success' : 'error'}`}>{statusMsg}</div>
              )}

              {activeTab === 'producto' && (
                <form onSubmit={handleSubmitProducto} className="mc-form">
              <label className="mc-field">Nombre<input className="mc-input" value={prodNombre} onChange={e=>setProdNombre(e.target.value)} required /></label>
              <label className="mc-field">Descripción<textarea className="mc-textarea" value={prodDescripcion} onChange={e=>setProdDescripcion(e.target.value)} rows={3} /></label>
              <div className="mc-row">
                <label className="mc-field">Precio<input className="mc-input" value={prodPrecio} onChange={e=>setProdPrecio(e.target.value)} placeholder="0.00" /></label>
                <label className="mc-field">Stock<input className="mc-input" type="number" value={prodStock} onChange={e=>setProdStock(Number(e.target.value))} min={0} /></label>
              </div>
              <div className="mc-tabs">
                <button
                  type="button"
                  onClick={() => {
                    setProdImageMode('url');
                    setProdImagenFile(null);
                  }}
                  className={`mc-tab ${prodImageMode === 'url' ? 'active' : ''}`}
                >
                  IMAGEN URL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProdImageMode('file');
                    setProdImagen('');
                  }}
                  className={`mc-tab ${prodImageMode === 'file' ? 'active' : ''}`}
                >
                  IMAGEN ARCHIVO
                </button>
              </div>

              {prodImageMode === 'url' ? (
                <>
                  <label className="mc-field">Imagen (URL)
                    <input
                      className="mc-input"
                      value={prodImagen}
                      onChange={e=>setProdImagen(e.target.value)}
                      placeholder="https://..."
                    />
                  </label>
                  {prodImagen && (
                    <div className="mc-image-preview">
                      <img src={prodImagen} alt="Vista previa producto" onError={(e)=>{(e.target as HTMLImageElement).src='/assets/placeholder-product.jpg'}} />
                    </div>
                  )}
                </>
              ) : (
                <>
                  <label className="mc-field">Imagen (Archivo)
                    <div className="mc-file-row">
                      <input
                        id="prod-image-file"
                        className="mc-file-input"
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0] ?? null;
                          setProdImagenFile(file);
                        }}
                      />
                      <label htmlFor="prod-image-file" className="mc-submit mc-file-button">
                        Subir archivo
                      </label>
                    </div>
                  </label>
                  {prodImagenFile && (
                    <div className="mc-list-empty">Archivo seleccionado: {prodImagenFile.name}</div>
                  )}
                  {prodImagenFilePreviewUrl && (
                    <div className="mc-image-preview">
                      <img
                        src={prodImagenFilePreviewUrl}
                        alt="Vista previa producto"
                        onError={(e)=>{(e.target as HTMLImageElement).src='/assets/placeholder-product.jpg'}}
                      />
                    </div>
                  )}
                </>
              )}
              <button type="submit" disabled={loading} className="mc-submit">
                {loading ? 'Guardando...' : (editingProductoId ? 'Actualizar Producto' : 'Crear Producto')}
              </button>

              {editingProductoId && (
                <button type="button" disabled={loading} className="mc-submit mc-submit-secondary" onClick={resetForms}>
                  Cancelar edición
                </button>
              )}
                </form>
              )}

              {activeTab === 'servicio' && (
                <form onSubmit={handleSubmitServicio} className="mc-form">
              <label className="mc-field">Nombre<input className="mc-input" value={servNombre} onChange={e=>setServNombre(e.target.value)} required /></label>
              <label className="mc-field">Descripción<textarea className="mc-textarea" value={servDescripcion} onChange={e=>setServDescripcion(e.target.value)} rows={3} /></label>
              <div className="mc-row">
                <label className="mc-field">Precio<input className="mc-input" value={servPrecio} onChange={e=>setServPrecio(e.target.value)} placeholder="0.00" /></label>
                <label className="mc-field">Duración (minutos)<input className="mc-input" type="number" value={servDuracion} onChange={e=>setServDuracion(Number(e.target.value))} min={0} /></label>
              </div>
              <div className="mc-tabs">
                <button
                  type="button"
                  onClick={() => {
                    setServImageMode('url');
                    setServImagenFile(null);
                  }}
                  className={`mc-tab ${servImageMode === 'url' ? 'active' : ''}`}
                >
                  IMAGEN URL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setServImageMode('file');
                    setServImagen('');
                  }}
                  className={`mc-tab ${servImageMode === 'file' ? 'active' : ''}`}
                >
                  IMAGEN ARCHIVO
                </button>
              </div>

              {servImageMode === 'url' ? (
                <>
                  <label className="mc-field">Imagen (URL)
                    <input
                      className="mc-input"
                      value={servImagen}
                      onChange={e=>setServImagen(e.target.value)}
                      placeholder="https://..."
                    />
                  </label>
                  {servImagen && (
                    <div className="mc-image-preview">
                      <img src={servImagen} alt="Vista previa servicio" onError={(e)=>{(e.target as HTMLImageElement).src='/assets/placeholder-product.jpg'}} />
                    </div>
                  )}
                </>
              ) : (
                <>
                  <label className="mc-field">Imagen (Archivo)
                    <div className="mc-file-row">
                      <input
                        id="serv-image-file"
                        className="mc-file-input"
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0] ?? null;
                          setServImagenFile(file);
                        }}
                      />
                      <label htmlFor="serv-image-file" className="mc-submit mc-file-button">
                        Subir archivo
                      </label>
                    </div>
                  </label>
                  {servImagenFile && (
                    <div className="mc-list-empty">Archivo seleccionado: {servImagenFile.name}</div>
                  )}
                  {servImagenFilePreviewUrl && (
                    <div className="mc-image-preview">
                      <img
                        src={servImagenFilePreviewUrl}
                        alt="Vista previa servicio"
                        onError={(e)=>{(e.target as HTMLImageElement).src='/assets/placeholder-product.jpg'}}
                      />
                    </div>
                  )}
                </>
              )}
              <label className="mc-field">Corte Predeterminado (opcional)
                <select
                  className="mc-input"
                  value={servCorteId}
                  onChange={(e) => setServCorteId(e.target.value ? Number(e.target.value) : '')}
                  disabled={loadingCortesOptions}
                >
                  <option value="">
                    {loadingCortesOptions ? 'Cargando cortes...' : 'Selecciona un corte (opcional)'}
                  </option>
                  {corteOptions.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <button type="submit" disabled={loading} className="mc-submit">
                {loading ? 'Guardando...' : (editingServicioId ? 'Actualizar Servicio' : 'Crear Servicio')}
              </button>

              {editingServicioId && (
                <button type="button" disabled={loading} className="mc-submit mc-submit-secondary" onClick={resetForms}>
                  Cancelar edición
                </button>
              )}
                </form>
              )}

              {activeTab === 'corte' && (
                <form onSubmit={handleSubmitCorte} className="mc-form">
              <label className="mc-field">Nombre<input className="mc-input" value={corteNombre} onChange={e=>setCorteNombre(e.target.value)} required /></label>
              <label className="mc-field">Descripción<textarea className="mc-textarea" value={corteDescripcion} onChange={e=>setCorteDescripcion(e.target.value)} rows={3} /></label>
              <div className="mc-tabs">
                <button
                  type="button"
                  onClick={() => {
                    const wasFile = corteImageMode === 'file';
                    setCorteImageMode('url');
                    setCorteImagenFile(null);
                    if (wasFile) setCorteImagenRef('');
                  }}
                  className={`mc-tab ${corteImageMode === 'url' ? 'active' : ''}`}
                >
                  IMAGEN URL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCorteImageMode('file');
                    setCorteImagenRef('');
                  }}
                  className={`mc-tab ${corteImageMode === 'file' ? 'active' : ''}`}
                >
                  IMAGEN ARCHIVO
                </button>
              </div>

              {corteImageMode === 'url' ? (
                <>
                  <label className="mc-field">Imagen de Referencia (URL)
                    <input
                      className="mc-input"
                      value={corteImagenRef}
                      onChange={e=>setCorteImagenRef(e.target.value)}
                      placeholder="https://..."
                    />
                  </label>
                  {corteImagenRef && (
                    <div className="mc-image-preview">
                      <img src={corteImagenRef} alt="Vista previa corte" onError={(e)=>{(e.target as HTMLImageElement).src='/assets/placeholder-product.jpg'}} />
                    </div>
                  )}
                </>
              ) : (
                <>
                  <label className="mc-field">Imagen (Archivo)
                    <div className="mc-file-row">
                      <input
                        id="corte-image-file"
                        className="mc-file-input"
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0] ?? null;
                          setCorteImagenFile(file);
                          if (!file) {
                            setCorteImagenRef('');
                            return;
                          }
                        }}
                      />
                      <label htmlFor="corte-image-file" className="mc-submit mc-file-button">
                        Subir archivo
                      </label>
                    </div>
                  </label>
                  {corteImagenFile && (
                    <div className="mc-list-empty">Archivo seleccionado: {corteImagenFile.name}</div>
                  )}
                  {corteImagenFilePreviewUrl && (
                    <div className="mc-image-preview">
                      <img
                        src={corteImagenFilePreviewUrl}
                        alt="Vista previa corte"
                        onError={(e)=>{(e.target as HTMLImageElement).src='/assets/placeholder-product.jpg'}}
                      />
                    </div>
                  )}
                </>
              )}
              <div className="mc-row mc-align-center">
                <label className="mc-checkbox">
                  <input type="checkbox" checked={corteActivo} onChange={e=>setCorteActivo(e.target.checked)} /> Activo
                </label>
                <label className="mc-field">Creado por (barbero)
                  <select
                    className="mc-input"
                    value={corteCreadoPorId}
                    onChange={(e) => setCorteCreadoPorId(e.target.value ? Number(e.target.value) : '')}
                    disabled={loadingBarbers}
                  >
                    <option value="">
                      {loadingBarbers ? 'Cargando barberos...' : 'Selecciona un barbero (opcional)'}
                    </option>
                    {barberOptions.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <button type="submit" disabled={loading} className="mc-submit">
                {loading ? 'Guardando...' : (editingCorteId ? 'Actualizar Corte' : 'Crear Corte')}
              </button>

              {editingCorteId && (
                <button type="button" disabled={loading} className="mc-submit mc-submit-secondary" onClick={resetForms}>
                  Cancelar edición
                </button>
              )}
                </form>
              )}

              </section>
            </section>

            <section className="mc-right">
              <h2 className="mc-section-title">Editar / Eliminar</h2>
              <div className="mc-right-grid">
                <section className="mc-col">
                  <h3 className="mc-list-title">Servicios</h3>
                  {loadingList ? (
                    <div className="mc-list-empty">Cargando...</div>
                  ) : servicios.length === 0 ? (
                    <div className="mc-list-empty">No hay servicios.</div>
                  ) : (
                    <div className="mc-list">
                      {servicios.map((s) => (
                        <div key={s.id} className="mc-list-item">
                          <div className="mc-list-main">
                            <div className="mc-list-name">{s.nombre}</div>
                            <div className="mc-list-meta">
                              {s.precio ? `Precio: ${s.precio}` : ''}
                              {typeof s.duracion_minutos === 'number' ? `  ·  Duración: ${s.duracion_minutos} min` : ''}
                            </div>
                          </div>
                          <div className="mc-list-actions">
                            <button type="button" className="mc-action" onClick={() => startEditServicio(s)}>
                              Editar
                            </button>
                            <button type="button" className="mc-action mc-action-danger" onClick={() => deleteItem('servicio', s.id)}>
                              Eliminar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="mc-col">
                  <h3 className="mc-list-title">Productos</h3>
                  {loadingList ? (
                    <div className="mc-list-empty">Cargando...</div>
                  ) : productos.length === 0 ? (
                    <div className="mc-list-empty">No hay productos.</div>
                  ) : (
                    <div className="mc-list">
                      {productos.map((p) => (
                        <div key={p.id} className="mc-list-item">
                          <div className="mc-list-main">
                            <div className="mc-list-name">{p.nombre}</div>
                            <div className="mc-list-meta">
                              {typeof p.stock === 'number' ? `Stock: ${p.stock}` : ''}
                              {p.precio ? `  ·  Precio: ${p.precio}` : ''}
                            </div>
                          </div>
                          <div className="mc-list-actions">
                            <button type="button" className="mc-action" onClick={() => startEditProducto(p)}>
                              Editar
                            </button>
                            <button type="button" className="mc-action mc-action-danger" onClick={() => deleteItem('producto', p.id)}>
                              Eliminar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="mc-col">
                  <h3 className="mc-list-title">Cortes</h3>
                  {loadingList ? (
                    <div className="mc-list-empty">Cargando...</div>
                  ) : cortes.length === 0 ? (
                    <div className="mc-list-empty">No hay cortes.</div>
                  ) : (
                    <div className="mc-list">
                      {cortes.map((c) => (
                        <div key={c.id} className="mc-list-item">
                          <div className="mc-list-main">
                            <div className="mc-list-name">{c.nombre}</div>
                            <div className="mc-list-meta">{c.activo ? 'Activo' : 'Inactivo'}</div>
                          </div>
                          <div className="mc-list-actions">
                            <button type="button" className="mc-action" onClick={() => startEditCorte(c)}>
                              Editar
                            </button>
                            <button type="button" className="mc-action mc-action-danger" onClick={() => deleteItem('corte', c.id)}>
                              Eliminar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </section>
          </div>
        </main>
      </div>
    </AdminLayoutComponent>
  );
};

export default ManageCatalogPage;
