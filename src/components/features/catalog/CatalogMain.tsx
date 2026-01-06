import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Header, { HeaderSearchItem } from '../../layout/Header';
import Footer from '../../layout/Footer';
import HeroCarousel from './HeroCarousel';
import '../../../styles/globals/main.css';
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import { useAuth } from 'barbershop-main/src/context/AuthContext.js';
import GuestPromptModal from '../../common/GuestPromptModal';
import {
  APIProducto,
  APIServicio,
  APICorte,
  NormalizedItem as Product,
  mergeNormalizedCollections
} from '../../../services/productMapper';

// Interfaces API y shape de Product importadas desde productMapper.ts

interface CatalogMainProps {
  onProductClick?: (product: Product) => void;
  onCategoryChange?: (category: string) => void;
  onLoadMore?: () => void;
  products?: Product[];
  categories?: string[];
  activeCategory?: string;
}

const CatalogMain: React.FC<CatalogMainProps> = ({
  onProductClick,
  onCategoryChange,
  products = [],
  categories = ['ALL', 'PRODUCTOS', 'SERVICIOS', 'CORTES'],
  activeCategory: initialActiveCategory = 'ALL'
}) => {
  const auth = (useAuth as any)?.();
  const isAuthenticated = !!auth?.isAuthenticated;
  const DETAILS_GUEST_MESSAGE = 'Inicie sesion o registrese para ver los detalles';

  const [isGuestDetailsModalOpen, setIsGuestDetailsModalOpen] = useState(false);
  const [cartCount] = useState(0);
  const [wishlistCount] = useState(13);
  const [apiProducts, setApiProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState(initialActiveCategory);
  const navigate = useNavigate();

  // Function to fetch data from API endpoints
  const fetchApiData = async () => {
    try {
      setLoading(true);
      setError(null);

      const baseUrl = 'https://praedial-noemi-hyperparasitic.ngrok-free.dev/api';

      // Fetch data from all endpoints
      const [productosResponse, serviciosResponse, cortesResponse] = await Promise.all([
        fetch(`${baseUrl}/productos/`, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'ngrok-skip-browser-warning': 'true',
          },
        }),
        fetch(`${baseUrl}/servicios/`, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'ngrok-skip-browser-warning': 'true',
          },
        }),
        fetch(`${baseUrl}/cortes/`, {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'ngrok-skip-browser-warning': 'true',
          },
        }),
      ]);

      if (!productosResponse.ok || !serviciosResponse.ok || !cortesResponse.ok) {
        throw new Error('Error al obtener datos de la API');
      }

      const productos: APIProducto[] = await productosResponse.json();
      const servicios: APIServicio[] = await serviciosResponse.json();
      const cortes: APICorte[] = await cortesResponse.json();

      // Usar utilidad centralizada para normalizar y fusionar colecciones
      const transformedData: Product[] = mergeNormalizedCollections(productos, servicios, cortes);
      setApiProducts(transformedData);
    } catch (err) {
      console.error('Error fetching API data:', err);
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  // Add catalog layout class to body and fetch API data
  useEffect(() => {
    document.body.classList.add('catalog-layout');
    document.body.classList.remove('admin-layout');
    fetchApiData();
    
    return () => {
      document.body.classList.remove('catalog-layout');
    };
  }, []);

  // Filter products by active category and organize by type
  const getOrganizedProducts = () => {
    const allProducts = products.length > 0 ? products : apiProducts;
    
    // Filter by category first
    let filteredProducts = allProducts;
    if (activeCategory !== 'ALL') {
      filteredProducts = allProducts.filter(product => {
        switch (activeCategory) {
          case 'PRODUCTOS':
            return product.type === 'producto';
          case 'SERVICIOS':
            return product.type === 'servicio';
          case 'CORTES':
            return product.type === 'corte';
          default:
            return true;
        }
      });
    }
    
    // Organize by type
    const productsByType = {
      productos: filteredProducts.filter(p => p.type === 'producto'),
      servicios: filteredProducts.filter(p => p.type === 'servicio'),
      cortes: filteredProducts.filter(p => p.type === 'corte')
    };
    
    return productsByType;
  };
  
  const organizedProducts = getOrganizedProducts();

  const getCreatedAtMs = (item: Product) => {
    const createdAt =
      (item as any)?.createdAt ??
      (item as any)?.raw?.creado_en;

    const ms = createdAt ? new Date(createdAt).getTime() : 0;
    return Number.isFinite(ms) ? ms : 0;
  };

  const getNewestIds = (items: Product[], count = 3) => {
    const sorted = [...items].sort((a, b) => getCreatedAtMs(b) - getCreatedAtMs(a));
    return new Set(sorted.slice(0, count).map(i => i.id));
  };

  const newestProductoIds = getNewestIds(organizedProducts.productos, 3);
  const newestServicioIds = getNewestIds(organizedProducts.servicios, 3);
  const newestCorteIds = getNewestIds(organizedProducts.cortes, 3);

  const carouselImages = useMemo(() => {
    const allItems = (products.length > 0 ? products : apiProducts) as Product[];

    const pickLatestByType = (type: Product['type']) => {
      const candidates = allItems.filter(i => i.type === type);
      if (candidates.length === 0) return undefined;
      return [...candidates].sort((a, b) => getCreatedAtMs(b) - getCreatedAtMs(a))[0];
    };

    const latestProducto = pickLatestByType('producto');
    const latestServicio = pickLatestByType('servicio');
    const latestCorte = pickLatestByType('corte');

    return [
      {
        src: latestProducto?.image || '/assets/placeholder-product.jpg',
        alt: latestProducto ? `Producto: ${latestProducto.name}` : 'Producto'
      },
      {
        src: latestServicio?.image || '/assets/placeholder-product.jpg',
        alt: latestServicio ? `Servicio: ${latestServicio.name}` : 'Servicio'
      },
      {
        src: latestCorte?.image || '/assets/placeholder-product.jpg',
        alt: latestCorte ? `Corte: ${latestCorte.name}` : 'Corte'
      }
    ];
  }, [apiProducts, products]);

  const handleCategoryClick = (category: string) => {
    setActiveCategory(category);
    onCategoryChange && onCategoryChange(category);
  };

  const handleProductClick = (product: Product) => {
    if (!isAuthenticated) {
      setIsGuestDetailsModalOpen(true);
      return;
    }

    // Create URL with product data based on type
    const params = new URLSearchParams({
      id: product.id,
      name: encodeURIComponent(product.name),
      type: product.type,
      price: product.price.toString(),
      category: product.category
    });
    
    // Add optional parameters if they exist
    if (product.image) {
      params.set('image', encodeURIComponent(product.image));
    }
    if (product.description) {
      params.set('description', encodeURIComponent(product.description));
    }
    if (product.stock) {
      params.set('stock', product.stock.toString());
    }
    if (product.originalPrice) {
      params.set('originalPrice', product.originalPrice.toString());
    }
    if (product.discount) {
      params.set('discount', product.discount.toString());
    }
    if (product.isOnSale) {
      params.set('isOnSale', product.isOnSale.toString());
    }
    
    // Redirect to product details page
    navigate(`/catalog/product?${params.toString()}`);
    onProductClick && onProductClick(product);
  };

  // Header event handlers
  const handleSearch = (searchTerm: string) => {
    console.log('Searching for:', searchTerm);
  };

  const handleSearchSubmit = (searchTerm: string) => {
    navigate(`/catalog?search=${encodeURIComponent(searchTerm)}`);
  };

  const handleNavClick = (href: string, text: string) => {
    // Map navigation items to actual routes
    switch(href) {
      case '#products':
        navigate('/catalog');
        break;
      case '#sale':
        navigate('/catalog?category=sale');
        break;
      case '#inspiration':
        navigate('/catalog?category=inspiration');
        break;
      case '#brands':
        navigate('/catalog?category=brands');
        break;
      case '#outlet':
        navigate('/catalog?category=outlet');
        break;
      case '#shipping':
        navigate('/info/shipping');
        break;
      case '#returns':
        navigate('/info/returns');
        break;
      case '#contact':
        navigate('/contact');
        break;
      case '#manage':
        navigate('/catalog/manage');
        break;
      default:
        console.log('Navigation clicked:', text, href);
    }
  };

  const handleLogin = () => {
    navigate('/login');
  };

  const handleWishlist = () => {
    navigate('/catalog/wishlist');
  };

  const handleCart = () => {
    navigate('/catalog/cart');
  };

  const handleLogoClick = () => {
    navigate('/catalog');
  };

  // Footer event handlers
  const handleNewsletterSubscribe = async (email: string) => {
    console.log('Newsletter subscription:', email);
    // Simulate API call
    return new Promise(resolve => setTimeout(resolve, 1000));
  };

  const handleContact = () => {
    console.log('Contact form requested');
  };

  const handleSocialClick = (platform: string, href: string) => {
    console.log('Social media clicked:', platform);
    if (href) {
      window.open(href, '_blank');
    }
  };

  const handleFooterLinkClick = (href: string, text: string) => {
    // Handle footer navigation
    switch(href) {
      case '#about':
        navigate('/about');
        break;
      case '#careers':
        navigate('/careers');
        break;
      case '#privacy':
        navigate('/privacy');
        break;
      case '#terms':
        navigate('/terms');
        break;
      case '#support':
        navigate('/support');
        break;
      default:
        if (href.startsWith('http')) {
          window.open(href, '_blank');
        } else {
          console.log('Footer link clicked:', text, href);
        }
    }
  };

  return (
    <div className="catalog-main">
      <GuestPromptModal
        open={isGuestDetailsModalOpen}
        message={DETAILS_GUEST_MESSAGE}
        onAcknowledge={() => {
          setIsGuestDetailsModalOpen(false);
          navigate('/login');
        }}
      />

      {/* Header */}
      <Header
        onSearch={handleSearch}
        onSearchSubmit={handleSearchSubmit}
        onNavClick={handleNavClick}
        searchItems={(products.length > 0 ? products : apiProducts) as unknown as HeaderSearchItem[]}
        onSuggestionSelect={(item) => handleProductClick(item as unknown as Product)}
        onLogin={handleLogin}
        onWishlist={handleWishlist}
        onCart={handleCart}
        onLogoClick={handleLogoClick}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
      />

      {/* Hero Section */}
      <section className="hero">
        <HeroCarousel images={carouselImages} />
        
        <div className="hero-content">
          <h1>Your Style, Just One Tap Away.</h1>
          <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla quam velit, vulputate eu pharetra nec, mattis ac neque.</p>
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories">
        <div className="container">
          <div className="category-tabs">
            {categories.map((category) => (
              <button
                key={category}
                className={`category-tab ${activeCategory === category ? 'active' : ''}`}
                onClick={() => handleCategoryClick(category)}
              >
                {category === 'ALL' ? 'TODOS' : category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section className="products">
        <div className="container">
          <div className="section-header">
            <h2>
              {activeCategory === 'ALL' ? 'Nuestros productos y servicios' : 
               activeCategory === 'PRODUCTOS' ? 'Nuestros Productos' :
               activeCategory === 'SERVICIOS' ? 'Nuestros Servicios' :
               activeCategory === 'CORTES' ? 'Nuestros Cortes' : 'Nuestros productos y servicios'}
            </h2>
          </div>
          
          {loading && (
            <div className="loading-state" style={{ textAlign: 'center', padding: '2rem' }}>
              <p>Cargando productos...</p>
            </div>
          )}
          
          {error && (
            <div className="error-state" style={{ textAlign: 'center', padding: '2rem', color: 'red' }}>
              <p>Error: {error}</p>
              <button 
                onClick={fetchApiData} 
                style={{ marginTop: '1rem', padding: '0.5rem 1rem', cursor: 'pointer' }}
              >
                Reintentar
              </button>
            </div>
          )}
          
          {!loading && !error && (
            <>
              {/* Sección de Productos */}
              {(activeCategory === 'ALL' || activeCategory === 'PRODUCTOS') && organizedProducts.productos.length > 0 && (
                <div className="products-section">
                  <h3 className="section-subtitle" style={{ 
                    fontSize: '1.5rem', 
                    marginBottom: '1.5rem', 
                    color: '#333',
                    borderBottom: '2px solid #1B76FC',
                    paddingBottom: '0.5rem',
                    display: 'inline-block'
                  }}>
                    Productos ({organizedProducts.productos.length})
                  </h3>
                  <div className="products-grid">
                    {organizedProducts.productos.map((product) => (
                      <div
                        key={product.id}
                        className="product-card"
                        onClick={() => handleProductClick(product)}
                      >
                        <div className="product-image" style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'10px' }}>
                          {product.isOnSale && product.type === 'producto' && (
                            <span className="sale-badge">SALE</span>
                          )}
                          {product.stock && product.stock <= 5 && product.stock > 0 && (
                            <span className="low-stock-badge" style={{
                              position: 'absolute',
                              top: '8px',
                              right: (product.isOnSale) ? '60px' : '8px',
                              background: '#ff9800',
                              color: 'white',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75em',
                              fontWeight: 'bold'
                            }}>
                              ¡Últimas {product.stock}!
                            </span>
                          )}
                          <img 
                            src={product.image || '/assets/placeholder-product.jpg'} 
                            alt={product.name}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/assets/placeholder-product.jpg';
                            }}
                          />
                        </div>
                        <div className="product-info">
                          <h3>{product.name}</h3>
                          <p className="product-category">{product.category}</p>
                          {newestProductoIds.has(product.id) && (
                            <span
                              className="new-badge"
                              style={{
                                background: '#1B76FC',
                                color: 'white',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '0.75em',
                                fontWeight: 'bold',
                                display: 'inline-flex',
                                alignItems: 'center',
                                width: 'fit-content',
                                marginRight: '0.5rem',
                                marginBottom: '0.5rem'
                              }}
                            >
                              NUEVO
                            </span>
                          )}
                          {product.isOnSale && product.type === 'servicio' && (
                            <span
                              className="popular-badge"
                              style={{
                                background: '#4CAF50',
                                color: 'white',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '0.75em',
                                fontWeight: 'bold',
                                display: 'inline-flex',
                                alignItems: 'center',
                                width: 'fit-content',
                                marginRight: '0.5rem',
                                marginBottom: '0.5rem'
                              }}
                            >
                              ★ POPULAR
                            </span>
                          )}
                          {product.description && (
                            <p className="product-description" style={{ 
                              fontSize: '0.85em', 
                              color: '#666', 
                              marginBottom: '0.5rem',
                              lineHeight: '1.3'
                            }}>
                              {product.description}
                            </p>
                          )}
                          {isAuthenticated && (
                            <div className="price-info">
                              {product.price > 0 ? (
                                <>
                                  <p className="price">${product.price.toFixed(2)}</p>
                                  {product.originalPrice && (
                                    <p className="original-price">${product.originalPrice.toFixed(2)}</p>
                                  )}
                                  {product.discount && (
                                    <span className="discount">-{product.discount}%</span>
                                  )}
                                </>
                              ) : (
                                <p className="price-info-text">Consultar precio</p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sección de Servicios */}
              {(activeCategory === 'ALL' || activeCategory === 'SERVICIOS') && organizedProducts.servicios.length > 0 && (
                <div className="services-section" style={{ marginTop: activeCategory === 'ALL' ? '3rem' : '0' }}>
                  <h3 className="section-subtitle" style={{ 
                    fontSize: '1.5rem', 
                    marginBottom: '1.5rem', 
                    color: '#333',
                    borderBottom: '2px solid #4CAF50',
                    paddingBottom: '0.5rem',
                    display: 'inline-block'
                  }}>
                    Servicios ({organizedProducts.servicios.length})
                  </h3>
                  <div className="products-grid">
                    {organizedProducts.servicios.map((product) => (
                      <div
                        key={product.id}
                        className="product-card"
                        onClick={() => handleProductClick(product)}
                      >
                        <div className="product-image" style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'10px' }}>
                          {product.isOnSale && product.type === 'producto' && (
                            <span className="sale-badge">SALE</span>
                          )}
                          {product.stock && product.stock <= 5 && product.stock > 0 && (
                            <span className="low-stock-badge" style={{
                              position: 'absolute',
                              top: '8px',
                              right: (product.isOnSale) ? '60px' : '8px',
                              background: '#ff9800',
                              color: 'white',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75em',
                              fontWeight: 'bold'
                            }}>
                              ¡Últimas {product.stock}!
                            </span>
                          )}
                          <img 
                            src={product.image || '/assets/placeholder-product.jpg'} 
                            alt={product.name}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/assets/placeholder-product.jpg';
                            }}
                          />
                        </div>
                        <div className="product-info">
                          <h3>{product.name}</h3>
                          <p className="product-category">{product.category}</p>
                          {newestServicioIds.has(product.id) && (
                            <span
                              className="new-badge"
                              style={{
                                background: '#1B76FC',
                                color: 'white',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '0.75em',
                                fontWeight: 'bold',
                                display: 'inline-flex',
                                alignItems: 'center',
                                width: 'fit-content',
                                marginRight: '0.5rem',
                                marginBottom: '0.5rem'
                              }}
                            >
                              NUEVO
                            </span>
                          )}
                          {product.isOnSale && product.type === 'servicio' && (
                            <span
                              className="popular-badge"
                              style={{
                                background: '#4CAF50',
                                color: 'white',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '0.75em',
                                fontWeight: 'bold',
                                display: 'inline-flex',
                                alignItems: 'center',
                                width: 'fit-content',
                                marginRight: '0.5rem',
                                marginBottom: '0.5rem'
                              }}
                            >
                              ★ POPULAR
                            </span>
                          )}
                          {product.description && (
                            <p className="product-description" style={{ 
                              fontSize: '0.85em', 
                              color: '#666', 
                              marginBottom: '0.5rem',
                              lineHeight: '1.3'
                            }}>
                              {product.description}
                            </p>
                          )}
                          {isAuthenticated && (
                            <div className="price-info">
                              {product.price > 0 ? (
                                <>
                                  <p className="price">${product.price.toFixed(2)}</p>
                                  {product.originalPrice && (
                                    <p className="original-price">${product.originalPrice.toFixed(2)}</p>
                                  )}
                                  {product.discount && (
                                    <span className="discount">-{product.discount}%</span>
                                  )}
                                </>
                              ) : (
                                <p className="price-info-text">Consultar precio</p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sección de Cortes */}
              {(activeCategory === 'ALL' || activeCategory === 'CORTES') && organizedProducts.cortes.length > 0 && (
                <div className="cuts-section" style={{ marginTop: activeCategory === 'ALL' ? '3rem' : '0' }}>
                  <h3 className="section-subtitle" style={{ 
                    fontSize: '1.5rem', 
                    marginBottom: '1.5rem', 
                    color: '#333',
                    borderBottom: '2px solid #FF9800',
                    paddingBottom: '0.5rem',
                    display: 'inline-block'
                  }}>
                    Cortes ({organizedProducts.cortes.length})
                  </h3>
                  <div className="products-grid">
                    {organizedProducts.cortes.map((product) => (
                      <div
                        key={product.id}
                        className="product-card"
                        onClick={() => handleProductClick(product)}
                      >
                        <div className="product-image" style={{ display:'flex', alignItems:'center', justifyContent:'center', padding:'10px' }}>
                          {product.isOnSale && product.type === 'producto' && (
                            <span className="sale-badge">SALE</span>
                          )}
                          {product.stock && product.stock <= 5 && product.stock > 0 && (
                            <span className="low-stock-badge" style={{
                              position: 'absolute',
                              top: '8px',
                              right: (product.isOnSale) ? '60px' : '8px',
                              background: '#ff9800',
                              color: 'white',
                              padding: '2px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75em',
                              fontWeight: 'bold'
                            }}>
                              ¡Últimas {product.stock}!
                            </span>
                          )}
                          <img 
                            src={product.image || '/assets/placeholder-product.jpg'} 
                            alt={product.name}
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = '/assets/placeholder-product.jpg';
                            }}
                          />
                        </div>
                        <div className="product-info">
                          <h3>{product.name}</h3>
                          <p className="product-category">{product.category}</p>
                          {newestCorteIds.has(product.id) && (
                            <span
                              className="new-badge"
                              style={{
                                background: '#1B76FC',
                                color: 'white',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '0.75em',
                                fontWeight: 'bold',
                                display: 'inline-flex',
                                alignItems: 'center',
                                width: 'fit-content',
                                marginRight: '0.5rem',
                                marginBottom: '0.5rem'
                              }}
                            >
                              NUEVO
                            </span>
                          )}
                          {product.isOnSale && product.type === 'servicio' && (
                            <span
                              className="popular-badge"
                              style={{
                                background: '#4CAF50',
                                color: 'white',
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '0.75em',
                                fontWeight: 'bold',
                                display: 'inline-flex',
                                alignItems: 'center',
                                width: 'fit-content',
                                marginRight: '0.5rem',
                                marginBottom: '0.5rem'
                              }}
                            >
                              ★ POPULAR
                            </span>
                          )}
                          {product.description && (
                            <p className="product-description" style={{ 
                              fontSize: '0.85em', 
                              color: '#666', 
                              marginBottom: '0.5rem',
                              lineHeight: '1.3'
                            }}>
                              {product.description}
                            </p>
                          )}
                          {isAuthenticated && (
                            <div className="price-info">
                              {product.price > 0 ? (
                                <>
                                  <p className="price">${product.price.toFixed(2)}</p>
                                  {product.originalPrice && (
                                    <p className="original-price">${product.originalPrice.toFixed(2)}</p>
                                  )}
                                  {product.discount && (
                                    <span className="discount">-{product.discount}%</span>
                                  )}
                                </>
                              ) : (
                                <p className="price-info-text">Consultar precio</p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Mensaje cuando no hay productos en ninguna sección */}
              {organizedProducts.productos.length === 0 && 
               organizedProducts.servicios.length === 0 && 
               organizedProducts.cortes.length === 0 && (
                <div className="no-products" style={{ textAlign: 'center', padding: '2rem' }}>
                  <p>No se encontraron productos en esta categoría.</p>
                </div>
              )}
              
            </>
          )}
        </div>
      </section>

      {/* Footer */}
      <Footer
        onNewsletterSubscribe={handleNewsletterSubscribe}
        onContact={handleContact}
        onSocialClick={handleSocialClick}
        onFooterLinkClick={handleFooterLinkClick}
      />
    </div>
  );
};

export default CatalogMain;