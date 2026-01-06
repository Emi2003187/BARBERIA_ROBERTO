import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import '../../styles/components/Header.css';
import { useAuth } from 'barbershop-main/src/context/AuthContext.js';
import {
  APICorte,
  APIProducto,
  APIServicio,
  NormalizedItem,
  mergeNormalizedCollections
} from '../../services/productMapper';

export type HeaderSearchItem = NormalizedItem;

export interface HeaderProps {
  onSearch?: (searchTerm: string) => void;
  onSearchSubmit?: (searchTerm: string) => void;
  onNavClick?: (href: string, text: string) => void;
  searchItems?: HeaderSearchItem[];
  onSuggestionSelect?: (item: HeaderSearchItem) => void;
  onLogin?: () => void;
  onWishlist?: () => void;
  onCart?: () => void;
  onLogoClick?: () => void;
  cartCount?: number;
  wishlistCount?: number;
  companyName?: string;
  searchPlaceholder?: string;
  activeNav?: string;
}

type PerfilClienteApi = {
  id: number;
  usuario: {
    id: number;
    username: string;
    nombres: string;
    apellidos: string;
    rol: unknown;
    imagen: string | null;
  };
};

const Header: React.FC<HeaderProps> = ({
  onSearch,
  onSearchSubmit,
  searchItems,
  onSuggestionSelect,
  onLogin,
  onCart,
  onLogoClick,
  companyName = "Catalogo",
  searchPlaceholder = "Buscar productos..."
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const auth = useAuth() as any;
  const user = auth?.user as any;
  const logout = (auth?.logout as (() => void) | undefined) ?? (() => undefined);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [clientProfile, setClientProfile] = useState<PerfilClienteApi | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLDivElement | null>(null);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [fallbackItems, setFallbackItems] = useState<HeaderSearchItem[] | null>(null);
  const [isFetchingFallbackItems, setIsFetchingFallbackItems] = useState(false);

  const userId = (user?.id ?? user?.usuario?.id) as number | undefined;

  const isAuthenticated = !!user;

  const showBackToCatalog = location.pathname.startsWith('/catalog/settings');

  const displayName = useMemo(() => {
    const fromProfile = clientProfile?.usuario;
    if (fromProfile?.nombres || fromProfile?.apellidos) {
      return `${fromProfile?.nombres ?? ''} ${fromProfile?.apellidos ?? ''}`.trim();
    }

    // No mostrar username/email/correo en el header del cliente.
    return user?.name || 'Usuario';
  }, [clientProfile, user]);

  const avatarUrl = useMemo(() => {
    const raw = clientProfile?.usuario?.imagen;
    if (!raw) return null;
    if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
    const base = 'https://praedial-noemi-hyperparasitic.ngrok-free.dev';
    if (raw.startsWith('/')) return `${base}${raw}`;
    return `${base}/${raw}`;
  }, [clientProfile]);

  const initials = useMemo(() => {
    const parts = displayName
      .split(' ')
      .map((p: string) => p.trim())
      .filter(Boolean);
    const first = parts[0]?.[0] ?? 'U';
    const second = parts[1]?.[0] ?? '';
    return `${first}${second}`.toUpperCase();
  }, [displayName]);

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      setClientProfile(null);
      return;
    }

    let cancelled = false;

    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(
          'https://praedial-noemi-hyperparasitic.ngrok-free.dev/api/perfiles-clientes/',
          {
            method: 'GET',
            headers: {
              Accept: 'application/json',
              'ngrok-skip-browser-warning': 'true',
              ...(token ? { Authorization: `Token ${token}` } : {})
            }
          }
        );

        if (!res.ok) return;
        const data = (await res.json()) as PerfilClienteApi[];
        const match = data.find(p => p?.usuario?.id === userId) ?? null;
        if (!cancelled) setClientProfile(match);
      } catch {
        if (!cancelled) setClientProfile(null);
      }
    };

    fetchProfile();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, userId]);

  useEffect(() => {
    if (!isUserMenuOpen) return;

    const onDocMouseDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (menuRef.current && !menuRef.current.contains(target)) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', onDocMouseDown);
    return () => document.removeEventListener('mousedown', onDocMouseDown);
  }, [isUserMenuOpen]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    if (value.length > 2) {
      onSearch && onSearch(value);
    }

    setIsSuggestionsOpen(true);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit && onSearchSubmit(searchTerm);
    setIsSuggestionsOpen(false);
  };

  const effectiveSearchItems = useMemo(() => {
    return (searchItems ?? fallbackItems ?? []) as HeaderSearchItem[];
  }, [searchItems, fallbackItems]);

  // Lazy-load catalog items for suggestions when not provided by parent.
  useEffect(() => {
    const term = searchTerm.trim();
    if (searchItems) return;
    if (fallbackItems) return;
    if (isFetchingFallbackItems) return;
    if (term.length < 2) return;

    let cancelled = false;

    const fetchAll = async () => {
      try {
        setIsFetchingFallbackItems(true);
        const baseUrl = 'https://praedial-noemi-hyperparasitic.ngrok-free.dev/api';
        const [productosRes, serviciosRes, cortesRes] = await Promise.all([
          fetch(`${baseUrl}/productos/`, {
            method: 'GET',
            headers: { Accept: 'application/json', 'ngrok-skip-browser-warning': 'true' }
          }),
          fetch(`${baseUrl}/servicios/`, {
            method: 'GET',
            headers: { Accept: 'application/json', 'ngrok-skip-browser-warning': 'true' }
          }),
          fetch(`${baseUrl}/cortes/`, {
            method: 'GET',
            headers: { Accept: 'application/json', 'ngrok-skip-browser-warning': 'true' }
          })
        ]);

        if (!productosRes.ok || !serviciosRes.ok || !cortesRes.ok) return;

        const productos = (await productosRes.json()) as APIProducto[];
        const servicios = (await serviciosRes.json()) as APIServicio[];
        const cortes = (await cortesRes.json()) as APICorte[];
        const merged = mergeNormalizedCollections(productos, servicios, cortes);
        if (!cancelled) setFallbackItems(merged);
      } catch {
        if (!cancelled) setFallbackItems([]);
      } finally {
        if (!cancelled) setIsFetchingFallbackItems(false);
      }
    };

    fetchAll();
    return () => {
      cancelled = true;
    };
  }, [fallbackItems, isFetchingFallbackItems, searchItems, searchTerm]);

  const suggestions = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (term.length < 2) return [] as HeaderSearchItem[];

    const matches = effectiveSearchItems.filter(item => {
      const name = (item.name ?? '').toLowerCase();
      const type = (item.type ?? '').toLowerCase();
      return name.includes(term) || type.includes(term);
    });

    return matches.slice(0, 8);
  }, [effectiveSearchItems, searchTerm]);

  const showSuggestions = isSuggestionsOpen && searchTerm.trim().length >= 2 && suggestions.length > 0;

  useEffect(() => {
    if (!isSuggestionsOpen) return;

    const onDocMouseDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (searchRef.current && !searchRef.current.contains(target)) {
        setIsSuggestionsOpen(false);
      }
    };

    document.addEventListener('mousedown', onDocMouseDown);
    return () => document.removeEventListener('mousedown', onDocMouseDown);
  }, [isSuggestionsOpen]);

  const resolveImageUrl = (raw: string | undefined) => {
    if (!raw) return '/assets/placeholder-product.jpg';
    if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
    if (raw.startsWith('/assets/')) return raw;
    const base = 'https://praedial-noemi-hyperparasitic.ngrok-free.dev';
    if (raw.startsWith('/')) return `${base}${raw}`;
    return `${base}/${raw}`;
  };

  const getTypeLabel = (type: HeaderSearchItem['type']) => {
    switch (type) {
      case 'producto':
        return 'Producto';
      case 'servicio':
        return 'Servicio';
      case 'corte':
        return 'Corte';
      default:
        return 'Item';
    }
  };

  const openSuggestion = (item: HeaderSearchItem) => {
    setSearchTerm(item.name);
    setIsSuggestionsOpen(false);

    if (onSuggestionSelect) {
      onSuggestionSelect(item);
      return;
    }

    // Default behavior: navigate to details. Keep guest behavior consistent with catalog main.
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const params = new URLSearchParams({
      id: item.id,
      name: encodeURIComponent(item.name),
      type: item.type,
      price: (item.price ?? 0).toString(),
      category: item.category ?? ''
    });

    if (item.image) params.set('image', encodeURIComponent(item.image));
    if (item.description) params.set('description', encodeURIComponent(item.description));
    if (typeof item.stock === 'number') params.set('stock', item.stock.toString());
    if (typeof item.originalPrice === 'number') params.set('originalPrice', item.originalPrice.toString());
    if (typeof item.discount === 'number') params.set('discount', item.discount.toString());
    if (typeof item.isOnSale === 'boolean') params.set('isOnSale', item.isOnSale.toString());

    navigate(`/catalog/product?${params.toString()}`);
  };

  const handleLogoClick = () => {
    onLogoClick && onLogoClick();
  };

  const handleLogin = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onLogin) onLogin();
    else navigate('/login');
  };

  const handleCart = () => {
    if (onCart) onCart();
    else navigate('/catalog/cart');
  };

  const handleSettings = () => {
    navigate('/catalog/settings');
    setIsUserMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    navigate('/login', { replace: true });
  };

  return (
    <header className="header">
      <div className="container">
        <div className="logo" onClick={handleLogoClick}>
          <img className="logo-icon" src="/assets/logo_spi.png" alt="Logo" />
          <span className="logo-text">{companyName}</span>
        </div>

        <div className={`search-wrapper${showSuggestions ? ' open' : ''}`} ref={searchRef}>
          <form className="search-bar" onSubmit={handleSearchSubmit}>
            <input 
              type="text" 
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={handleSearchChange}
              onFocus={() => setIsSuggestionsOpen(true)}
            />
          </form>

          {showSuggestions && (
            <div className="search-suggestions" role="listbox" aria-label="Sugerencias de búsqueda">
              {suggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="search-suggestion"
                  onClick={() => openSuggestion(item)}
                >
                  <img
                    className="search-suggestion-img"
                    src={resolveImageUrl(item.image)}
                    alt={item.name}
                    loading="lazy"
                  />
                  <span className="search-suggestion-meta">
                    <span className="search-suggestion-name">{item.name}</span>
                    <span className="search-suggestion-type">{getTypeLabel(item.type)}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
        
        <div className="header-actions">
          <div className="user-actions">
            {showBackToCatalog ? (
              <button
                type="button"
                className="user-menu-btn"
                onClick={() => navigate('/catalog')}
              >
                <span className="user-name">Volver al catálogo</span>
              </button>
            ) : isAuthenticated ? (
              <div className="user-menu" ref={menuRef}>
                <button
                  type="button"
                  className="user-menu-btn"
                  onClick={() => setIsUserMenuOpen(v => !v)}
                >
                  <span className="user-name">{displayName}</span>
                  {avatarUrl ? (
                    <img className="user-avatar" src={avatarUrl} alt={displayName} />
                  ) : (
                    <span className="user-avatar-fallback" aria-hidden="true">{initials}</span>
                  )}
                </button>

                {isUserMenuOpen && (
                  <div className="user-dropdown" role="menu">
                    <button type="button" className="user-dropdown-item" onClick={handleCart}>
                      Carrito
                    </button>
                    <button type="button" className="user-dropdown-item" onClick={handleSettings}>
                      Ajustes
                    </button>
                    <button type="button" className="user-dropdown-item" onClick={handleLogout}>
                      Cerrar sesión
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <a href="#login" className="login-btn" onClick={handleLogin}>Ingresar</a>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;