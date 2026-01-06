import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Header, { type HeaderSearchItem } from '../../layout/Header';
import Footer from '../../layout/Footer';
import '../../../styles/features/productdetails.css';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  rating: number;
  reviewCount: number;
  images: string[];
  availability: boolean;
  features: string[];
  colors?: string[];
  specifications?: { [key: string]: string };
  type: 'producto' | 'servicio' | 'corte';
  category: string;
  stock?: number;
  isOnSale?: boolean;
}

interface HeadArea {
  id: 'top' | 'temple' | 'crown' | 'nape';
  name: string;
  description: string;
}

interface HairDiagramProps {
  selectedAreas?: string[];
  onAreaClick?: (areaId: string) => void;
  interactive?: boolean;
}

const HairDiagram: React.FC<HairDiagramProps> = ({
  selectedAreas = [],
  onAreaClick,
  interactive = true
}) => {
  const [currentArea, setCurrentArea] = useState<string | null>(null);

  const areas: HeadArea[] = [
    { id: 'top', name: 'Superior', description: 'Zona central superior de la cabeza' },
    { id: 'temple', name: 'Sienes', description: 'Zonas laterales de las sienes' },
    { id: 'crown', name: 'Coronilla', description: 'Área de la coronilla en la parte posterior' },
    { id: 'nape', name: 'Nuca', description: 'Zona de la nuca y parte trasera' }
  ];

  const handleAreaClick = (areaId: string) => {
    if (!interactive) return;
    setCurrentArea(areaId);
    onAreaClick && onAreaClick(areaId);
  };

  const getAreaColor = (areaId: string) => {
    if (selectedAreas.includes(areaId) || currentArea === areaId) {
      return '#1B76FC';
    }
    return '#e0e0e0';
  };

  const getTextColor = (areaId: string) => {
    if (selectedAreas.includes(areaId) || currentArea === areaId) {
      return '#ffffff';
    }
    return '#666666';
  };

  return (
    <div className="hair-diagram">
      <div className="diagram-container" style={{
        display: 'flex',
        gap: '2rem',
        alignItems: 'flex-start',
        marginBottom: '1rem'
      }}>
        <div className="svg-container" style={{ flex: '0 0 auto' }}>
          <svg width="240" height="300" viewBox="0 0 240 300" style={{ maxWidth: '240px' }}>
            {/* Contorno de la cabeza */}
            <path
              d="M22.777 142.496c1.655-6.821-2.886-8.12-2.782-17.801.353-32.886 5.219-57.406 15.006-73.608C55.775 16.692 86.738 5.98 103.387 2.538c20.75-4.29 68.72-3.134 91.028 15.065 40.324 32.9 46.857 79.771 41.59 106.817-8.233 42.283-33.742 62.294-37.933 101.18-.493 4.575-.691 9.41-.531 14.574.602 19.434 5.011 27.044 8.459 35.995l-107.092 19.98c-3.327-9.543-6.92-16.012-12.768-23.468-3.234-3.856-25.459-1.286-34.925-.289-8.439.889-21.706 5.444-27.089 1.19-5.77-4.561-5.379-10.826-2.785-14.776 2.008-3.057 6.609-7.637 5.183-9.658-2.243-3.181-8.075-3.575-8.516-8.473-.111-3.649.313-9.113 2.22-13.134-3.29-3.2-8.803-6.348-8.493-10.723.372-5.257 8.667-14.72 8.667-14.72-13.479.927-23.347-9.185-18.852-17.42 4.746-8.697 17.103-25.182 21.227-42.179z"
              strokeWidth="1"
              stroke="#333"
              fill="#f5f5f5"
            />

            {/* Área Posterior (Nuca) */}
            <path
              d="M174.972 160.833c-.722-2.063 2.961-4.761 4.521-9.186 3.878-10.991.417-16.149-1.442-18.577-1.812-2.365-4.338-4.259-7.238-5.502.608-24.441-.19-47.15-1.378-70.813 19.915-3.187 33.008-8.315 47.85-14.51 19.843 28.869 22.769 61.382 18.72 82.176-8.274 42.489-33.992 62.488-37.993 101.748-15.871-.28-18.805-22.317-18.831-28.05-.028-5.847-3.218-34.456-4.209-37.286"
              strokeWidth="1"
              stroke="#333"
              fill={getAreaColor('nape')}
              style={{ cursor: interactive ? 'pointer' : 'default' }}
              onClick={() => handleAreaClick('nape')}
            />

            {/* Área Coronilla */}
            <path
              d="M169.435 56.755c19.915-3.187 33.008-8.315 47.85-14.51-6.033-8.684-13.548-17.035-22.87-24.64-7.385-6.025-17.582-10.182-28.715-12.901z"
              strokeWidth="1"
              stroke="#333"
              fill={getAreaColor('crown')}
              style={{ cursor: interactive ? 'pointer' : 'default' }}
              onClick={() => handleAreaClick('crown')}
            />

            {/* Área Lateral (Sienes) */}
            <path
              d="M171.039 127.669c-7.102-3.324-16.908-2.466-22.644 5.676-1.432 2.031-2.424 4.616-2.557 8.526-.222 6.542.915 15.171-2.527 19.184-6.472 7.541-13.589 1.653-13.92-1.666-6.039-27.863-8.55-51.564-27.029-65.206-13.033-9.621-14.181-24.289-18.611-33.655 40.368.933 66.38-.466 85.683-3.774 1.189 23.663 1.987 46.371 1.605 70.915z"
              strokeWidth="1"
              stroke="#333"
              fill={getAreaColor('temple')}
              style={{ cursor: interactive ? 'pointer' : 'default' }}
              onClick={() => handleAreaClick('temple')}
            />

            {/* Área Interior (Superior) */}
            <path
              d="M169.435 56.755c-19.303 3.306-45.316 4.706-85.683 3.774-.731-2.032-1.972-3.986-3.653-5.399-7.703-6.476-29.784-4.997-45.099-4.042C55.775 16.692 86.738 5.98 103.387 2.538c13.836-2.86 39.773-3.299 62.204 2.138l3.845 52.077z"
              strokeWidth="1"
              stroke="#333"
              fill={getAreaColor('top')}
              style={{ cursor: interactive ? 'pointer' : 'default' }}
              onClick={() => handleAreaClick('top')}
            />
          </svg>
        </div>

        {/* Panel de información del área */}
        {interactive && (
          <div className="area-info-panel" style={{
            flex: '1',
            padding: '1rem',
            backgroundColor: '#f8f9fa',
            borderRadius: '8px',
            minHeight: '200px'
          }}>
            {currentArea ? (
              <div>
                <h4 style={{
                  margin: '0 0 0.5rem 0',
                  color: '#1B76FC',
                  fontSize: '1.1rem'
                }}>
                  {areas.find(a => a.id === currentArea)?.name}
                </h4>
                <p style={{
                  margin: '0 0 1rem 0',
                  color: '#666',
                  lineHeight: '1.4'
                }}>
                  {areas.find(a => a.id === currentArea)?.description}
                </p>
                <div style={{
                  padding: '0.75rem',
                  backgroundColor: '#e3f2fd',
                  borderRadius: '4px',
                  fontSize: '0.9rem'
                }}>
                  <strong>Técnicas recomendadas:</strong>
                  <ul style={{
                    margin: '0.5rem 0 0 0',
                    paddingLeft: '1.2rem'
                  }}>
                    {currentArea === 'top' && (
                      <>
                        <li>Tijera sobre peine</li>
                        <li>Degradado suave</li>
                        <li>Texturizado</li>
                      </>
                    )}
                    {currentArea === 'temple' && (
                      <>
                        <li>Corta pelos con guía</li>
                        <li>Degradado lateral</li>
                        <li>Definición de patillas</li>
                      </>
                    )}
                    {currentArea === 'crown' && (
                      <>
                        <li>Corte direccional</li>
                        <li>Trabajo con remolinos</li>
                        <li>Balance de volumen</li>
                      </>
                    )}
                    {currentArea === 'nape' && (
                      <>
                        <li>Degradado con máquina</li>
                        <li>Definición del contorno del cuello</li>
                        <li>Acabado preciso</li>
                      </>
                    )}
                  </ul>
                </div>
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                color: '#666',
                padding: '2rem 1rem'
              }}>
                <p style={{ margin: '0 0 1rem 0' }}>
                  Haz clic en un área del diagrama para ver información detallada
                </p>
                <small>
                  Las áreas se muestran según las técnicas utilizadas en este corte
                </small>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Botones de áreas (solo si es interactivo) */}
      {interactive && (
        <div className="area-buttons" style={{
          display: 'flex',
          gap: '0.5rem',
          flexWrap: 'wrap',
          justifyContent: 'center',
          marginTop: '1rem'
        }}>
          {areas.map(area => (
            <button
              key={area.id}
              onClick={() => handleAreaClick(area.id)}
              style={{
                padding: '0.5rem 1rem',
                border: 'none',
                borderRadius: '4px',
                backgroundColor: getAreaColor(area.id),
                color: getTextColor(area.id),
                cursor: 'pointer',
                fontSize: '0.9rem',
                transition: 'all 0.2s ease'
              }}
            >
              {area.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

interface Review {
  id: string;
  author: string;
  rating: number;
  title: string;
  text: string;
  date: string;
}

const ProductDetails: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const idParam = searchParams.get('id');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedColor, setSelectedColor] = useState('Negro');
  const [customDetails, setCustomDetails] = useState('');
  const [activeAccordion, setActiveAccordion] = useState<string | null>(null);
  const [currentColorIndex, setCurrentColorIndex] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);

  // Always start details at the top when opening/switching items
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [idParam]);

  // Product data - load from URL params
  const [product, setProduct] = useState<Product>({
    id: 'product-1',
    name: 'Cargando...',
    description: 'Cargando detalles del producto...',
    price: 0,
    rating: 0,
    reviewCount: 0,
    images: ['/assets/placeholder-product.jpg'],
    availability: true,
    features: [],
    type: 'producto',
    category: 'Cargando...'
  });

  // Load product data from URL parameters
  useEffect(() => {
    const loadProductFromParams = () => {
      const id = searchParams.get('id');
      const name = searchParams.get('name');
      const type = searchParams.get('type') as 'producto' | 'servicio' | 'corte';
      const price = parseFloat(searchParams.get('price') || '0');
      const category = searchParams.get('category');
      const description = searchParams.get('description');
      const image = searchParams.get('image');
      const stock = parseInt(searchParams.get('stock') || '0');
      const originalPrice = parseFloat(searchParams.get('originalPrice') || '0');
      const discount = parseInt(searchParams.get('discount') || '0');
      const isOnSale = searchParams.get('isOnSale') === 'true';

      if (id && name && type) {
        // Create features and specifications based on product type
        let features: string[] = [];
        let specifications: { [key: string]: string } = {};
        let colors: string[] = [];

        switch (type) {
          case 'producto':
            features = [
              'Calidad profesional garantizada',
              'Materiales duraderos',
              'Fácil mantenimiento',
              'Garantía incluida'
            ];
            specifications = {
              'Categoría': 'Producto profesional',
              'Disponibilidad': stock > 0 ? `${stock} en stock` : 'Consultar disponibilidad',
              'Garantía': '1 año',
              'Origen': 'Importado'
            };
            colors = ['Negro', 'Plateado', 'Azul'];
            break;
          case 'servicio':
            features = [
              'Servicio profesional especializado',
              'Personal capacitado',
              'Productos de calidad premium',
              'Satisfacción garantizada'
            ];
            specifications = {
              'Categoría': 'Servicio profesional',
              'Duración': description?.includes('Duración:')
                ? description.split('Duración: ')[1]?.split(' |')[0] || 'Consultar'
                : 'Consultar',
              'Calificación': description?.includes('Calificación:')
                ? description.split('Calificación: ')[1]?.split('/5')[0] + '/5' || 'Sin calificar'
                : 'Sin calificar',
              'Disponibilidad': 'Disponible con cita previa'
            };
            break;
          case 'corte':
            features = [
              'Técnica especializada',
              'Estilo personalizado',
              'Asesoría profesional',
              'Acabado perfecto'
            ];
            specifications = {
              'Categoría': 'Corte especializado',
              'Técnicas': 'Múltiples técnicas disponibles',
              'Personalización': 'Adaptado a cada cliente',
              'Disponibilidad': 'Disponible con cita previa'
            };
            break;
        }

        const newProduct: Product = {
          id: id,
          name: decodeURIComponent(name),
          description: description ? decodeURIComponent(description) : `Descripción detallada del ${type}`,
          price: price,
          originalPrice: originalPrice > 0 ? originalPrice : undefined,
          discount: discount > 0 ? discount : undefined,
          rating: type === 'servicio' && description?.includes('Calificación:')
            ? parseFloat(description.split('Calificación: ')[1]?.split('/5')[0] || '0')
            : 4.2,
          reviewCount: Math.floor(Math.random() * 20) + 5, // Random review count for demo
          images: image ? [decodeURIComponent(image)] : ['/assets/placeholder-product.jpg'],
          availability: type === 'producto' ? (stock || 0) > 0 : true,
          features,
          colors: type === 'producto' ? colors : undefined,
          specifications,
          type,
          category: category ? decodeURIComponent(category) : 'General',
          stock: type === 'producto' ? stock : undefined,
          isOnSale: isOnSale
        };

        setProduct(newProduct);
      }
    };

    loadProductFromParams();
  }, [searchParams]);

  const reviews: Review[] = [
    {
      id: '1',
      author: 'Juan D.',
      rating: 5,
      title: '¡Producto de gran calidad!',
      text: 'Excelente acabado y materiales. Muy satisfecho con el rendimiento en el día a día.',
      date: 'Hace 2 semanas'
    },
    {
      id: '2',
      author: 'Sara M.',
      rating: 4,
      title: 'Buena relación calidad-precio',
      text: 'Buen desempeño por el precio. Repetiría la compra.',
      date: '1 month ago'
    }
  ];

  // Load wishlist status from localStorage
  useEffect(() => {
    const wishlistItems = JSON.parse(localStorage.getItem('wishlist') || '[]');
    setIsWishlisted(wishlistItems.includes(product.id));
  }, [product.id]);

  // Set initial color
  useEffect(() => {
    if (product.colors && product.colors.length > 0) {
      setSelectedColor(product.colors[0]);
    }
  }, [product.colors]);

  // Keyboard navigation for image gallery
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        previousImage();
      } else if (e.key === 'ArrowRight') {
        nextImage();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [currentImageIndex, product.images.length]);

  const changeMainImage = (index: number) => {
    setCurrentImageIndex(index);
  };

  const previousImage = () => {
    const newIndex = currentImageIndex > 0 ? currentImageIndex - 1 : product.images.length - 1;
    setCurrentImageIndex(newIndex);
  };

  const nextImage = () => {
    const newIndex = currentImageIndex < product.images.length - 1 ? currentImageIndex + 1 : 0;
    setCurrentImageIndex(newIndex);
  };

  const toggleWishlist = () => {
    let wishlistItems = JSON.parse(localStorage.getItem('wishlist') || '[]');

    if (isWishlisted) {
      wishlistItems = wishlistItems.filter((id: string) => id !== product.id);
    } else {
      wishlistItems.push(product.id);
    }

    localStorage.setItem('wishlist', JSON.stringify(wishlistItems));
    setIsWishlisted(!isWishlisted);
  };

  const addToCart = () => {
    const cartItem = {
      id: product.id,
      name: product.name,
      price: product.price,
      color: selectedColor,
      customization: customDetails,
      image: product.images[currentImageIndex],
      addedAt: new Date().toISOString()
    };

    let cartItems = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItemIndex = cartItems.findIndex((item: any) =>
      item.id === cartItem.id &&
      item.color === cartItem.color &&
      item.customization === cartItem.customization
    );

    if (existingItemIndex > -1) {
      cartItems[existingItemIndex].quantity += 1;
    } else {
      cartItems.push({ ...cartItem, quantity: 1 });
    }

    localStorage.setItem('cart', JSON.stringify(cartItems));
    setAddedToCart(true);

    // Reset button state after 2 seconds
    setTimeout(() => {
      setAddedToCart(false);
    }, 2000);
  };

  const toggleAccordion = (accordionId: string) => {
    setActiveAccordion(activeAccordion === accordionId ? null : accordionId);
  };

  const changeColor = () => {
    if (product.colors && product.colors.length > 1) {
      const newIndex = (currentColorIndex + 1) % product.colors.length;
      setCurrentColorIndex(newIndex);
      setSelectedColor(product.colors[newIndex]);
    }
  };

  const renderStars = (rating: number, small = false) => {
    const fullStars = Math.floor(rating);
    const stars = [];

    for (let i = 0; i < 5; i++) {
      stars.push(
        <span
          key={i}
          className={`star ${i < fullStars ? 'filled' : ''}`}
        >
          ★
        </span>
      );
    }

    return <div className={`stars ${small ? 'small' : ''}`}>{stars}</div>;
  };

  // Navigation handlers
  const handleNavClick = (href: string, text: string) => {
    switch (href) {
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

  const handleSearch = () => {
    // Handle search as user types
  };

  const handleSearchSubmit = (searchTerm: string) => {
    navigate(`/catalog?search=${encodeURIComponent(searchTerm)}`);
  };

  const handleSuggestionSelect = (item: HeaderSearchItem) => {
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

  return (
    <div className="product-details-page">
      <Header
        onSearch={handleSearch}
        onSearchSubmit={handleSearchSubmit}
        onNavClick={handleNavClick}
        onSuggestionSelect={handleSuggestionSelect}
        onLogin={handleLogin}
        onWishlist={handleWishlist}
        onCart={handleCart}
        onLogoClick={handleLogoClick}
        cartCount={0}
        wishlistCount={13}
        companyName="Catalogo"
        searchPlaceholder="Buscar productos..."
      />

      <main className="product-details-main">
        {/* Breadcrumbs */}
        <div className="breadcrumbs">
          <div className="container">
            <nav className="breadcrumb-nav">
              <button
                className="breadcrumb-link"
                onClick={() => navigate('/catalog')}
                style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
              >
                Catálogo
              </button>
              <span className="breadcrumb-separator">›</span>
              <button
                className="breadcrumb-link"
                onClick={() => navigate(`/catalog?category=${product.type.toUpperCase()}`)}
                style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer' }}
              >
                {product.type === 'producto' ? 'Productos' :
                  product.type === 'servicio' ? 'Servicios' : 'Cortes'}
              </button>
              <span className="breadcrumb-separator">›</span>
              <span className="breadcrumb-current">
                {product.name}
              </span>
            </nav>
          </div>
        </div>

        {/* Product Details Section */}
        <div className="product-details-section">
          <div className="container">
            <div className="product-details-grid">
              {/* Product Images */}
              <div className="product-images">
                <div className="main-image">
                  <img
                    src={product.images[currentImageIndex]}
                    alt="Product Image"
                    id="main-product-image"
                  />
                </div>
                <div className="thumbnail-images">
                  {product.images.map((image, index) => (
                    <div
                      key={index}
                      className={`thumbnail ${index === currentImageIndex ? 'active' : ''}`}
                      onClick={() => changeMainImage(index)}
                    >
                      <img src={image} alt={`Product Thumbnail ${index + 1}`} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Product Information */}
              <div className="product-info">
                <div className="product-header">
                  <h1 className="product-title">{product.name}</h1>
                  <button
                    className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
                    onClick={toggleWishlist}
                  >
                    <span className="wishlist-icon">
                      {isWishlisted ? '♥' : '♡'}
                    </span>
                  </button>
                </div>

                <p className="product-description">{product.description}</p>

                {/* Pricing */}
                <div className="product-pricing">
                  {product.price > 0 ? (
                    <>
                      <span className="current-price">${product.price}</span>
                      {product.originalPrice && (
                        <span className="original-price">${product.originalPrice}</span>
                      )}
                      {product.discount && (
                        <span className="discount">-{product.discount}%</span>
                      )}
                    </>
                  ) : (
                    <span className="price-consultation">Consultar precio</span>
                  )}
                </div>

                {product.price > 0 && (
                  <p className="tax-info">${(product.price * 0.79).toFixed(2)} excl taxes</p>
                )}

                {/* Rating */}
                <div className="product-rating">
                  {renderStars(product.rating)}
                  <span className="rating-count">({product.reviewCount})</span>
                </div>

                {/* Product Options */}
                <div className="product-options">
                  {product.colors && product.colors.length > 0 && (
                    <div className="color-option">
                      <label className="option-label">Color:</label>
                      <div className="color-selection">
                        <span className="selected-color">{selectedColor}</span>
                        <button className="change-color" onClick={changeColor}>
                          Cambiar
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="custom-details">
                    <label className="option-label">
                      {product.type === 'producto' ? 'Detalles personalizados:' :
                        product.type === 'servicio' ? 'Notas especiales:' :
                          'Preferencias del corte:'}
                    </label>
                    <textarea
                      className="custom-input"
                      placeholder={
                        product.type === 'producto' ? 'Escribe detalles adicionales...' :
                          product.type === 'servicio' ? 'Menciona alguna preferencia especial...' :
                            'Describe el estilo que prefieres...'
                      }
                      value={customDetails}
                      onChange={(e) => setCustomDetails(e.target.value)}
                    />
                  </div>
                </div>

                {/* Add to Cart */}
                <button
                  className="add-to-cart-btn"
                  onClick={addToCart}
                  style={{
                    backgroundColor: addedToCart ? '#28a745' : '#1B76FC'
                  }}
                >
                  <span className="cart-icon">
                    {addedToCart ? '✓' :
                      product.type === 'producto' ? '🛒' :
                        product.type === 'servicio' ? '📅' : '✂️'}
                  </span>
                  {addedToCart ?
                    (product.type === 'producto' ? 'AGREGADO AL CARRITO' :
                      product.type === 'servicio' ? 'SERVICIO AGREGADO' :
                        'CORTE AGREGADO') :
                    (product.type === 'producto' ? 'AGREGAR AL CARRITO' :
                      product.type === 'servicio' ? 'RESERVAR SERVICIO' :
                        'RESERVAR CORTE')
                  }
                </button>

                {/* Availability */}
                <div className="availability">
                  <span className={`availability-indicator ${product.availability ? 'available' : 'unavailable'}`}></span>
                  <span className="availability-text">
                    {product.type === 'producto' ?
                      (product.availability ?
                        (product.stock ? `Disponible (${product.stock} en stock)` : 'Disponible') :
                        'Agotado'
                      ) :
                      (product.availability ? 'Disponible con cita previa' : 'No disponible')
                    }
                  </span>
                </div>
              </div>
            </div>

            {/* Secondary Grid: Accordion (izquierda) y Características (derecha) */}
            <div className="product-secondary-grid">
              {/* Columna Izquierda: Diagrama + Acordeón de detalles */}
              <div className="product-details-accordion">
                {(product.type === 'servicio' || product.type === 'corte' || product.type === 'producto') && (
                  <div className="hair-diagram-wrapper" style={{
                    margin: '0 0 1.5rem 0',
                    padding: '1rem',
                    backgroundColor: '#ffffff',
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                  }}>
                    <h3 style={{ margin: '0 0 0.75rem 0' }}>
                      {product.type === 'corte'
                        ? 'Áreas del Corte y Técnicas'
                        : product.type === 'servicio'
                          ? 'Áreas del Servicio y Técnicas'
                          : 'Áreas de Uso y Aplicación'}
                    </h3>
                    <p style={{ margin: '0 0 1rem 0', color: '#666' }}>
                      {product.type === 'corte'
                        ? 'Diagrama interactivo que muestra las áreas del corte y las técnicas utilizadas.'
                        : product.type === 'servicio'
                          ? 'Diagrama interactivo que muestra las áreas del servicio y las técnicas aplicadas.'
                          : 'Diagrama interactivo que indica zonas de aplicación o influencia del producto.'}
                    </p>
                    <HairDiagram selectedAreas={[]} interactive={true} />
                  </div>
                )}
                <div className="details-accordion">
              {/* Left Column: Product Details Sections */}
                
                  {/* Detalles del Producto */}
                  <div className="accordion-item">
                    <button
                      className={`accordion-header ${activeAccordion === 'product-details' ? 'active' : ''}`}
                      onClick={() => toggleAccordion('product-details')}
                    >
                      <span className="accordion-title">Detalles del Producto</span>
                      <span className="accordion-icon">›</span>
                    </button>
                    <div
                      className={`accordion-content ${activeAccordion === 'product-details' ? 'active' : ''}`}
                    >
                      <div className="accordion-body">
                        <p>Información detallada del producto y especificaciones:</p>
                        {product.specifications && (
                          <div className="specifications-grid">
                            {Object.entries(product.specifications).map(([key, value]) => (
                              <div key={key} className="spec-item">
                                <span className="spec-label">{key}:</span>
                                <span className="spec-value">{value}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tamaño y Especificaciones / Áreas */}
                  <div className="accordion-item">
                    <button
                      className={`accordion-header ${activeAccordion === 'size-measurements' ? 'active' : ''}`}
                      onClick={() => toggleAccordion('size-measurements')}
                    >
                      <span className="accordion-title">
                        {product.type === 'corte' ? 'Áreas del Corte y Técnicas' :
                          product.type === 'servicio' ? 'Detalles del Servicio y Áreas' :
                            'Tamaño y Especificaciones'}
                      </span>
                      <span className="accordion-icon">›</span>
                    </button>
                    <div
                      className={`accordion-content ${activeAccordion === 'size-measurements' ? 'active' : ''}`}
                    >
                      <div className="accordion-body">
                        {product.type === 'corte' ? (
                          <div>
                            <p style={{ marginBottom: '1rem' }}>Información detallada del corte:</p>
                            <div className="service-details" style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                              gap: '1rem',
                              marginBottom: '2rem'
                            }}>
                              <div className="detail-card" style={{
                                padding: '1rem',
                                backgroundColor: '#f8f9fa',
                                borderRadius: '6px'
                              }}>
                                <h5 style={{ margin: '0 0 0.5rem 0', color: '#1B76FC' }}>
                                  Duración Estimada
                                </h5>
                                <p style={{ margin: 0 }}>
                                  {product.description?.includes('Duración:')
                                    ? product.description.split('Duración: ')[1]?.split(' |')[0] || 'A consultar'
                                    : 'A consultar'
                                  }
                                </p>
                              </div>
                              <div className="detail-card" style={{
                                padding: '1rem',
                                backgroundColor: '#f8f9fa',
                                borderRadius: '6px'
                              }}>
                                <h5 style={{ margin: '0 0 0.5rem 0', color: '#1B76FC' }}>
                                  Calificación
                                </h5>
                                <p style={{ margin: 0 }}>
                                  {product.description?.includes('Calificación:')
                                    ? product.description.split('Calificación: ')[1]?.split(' |')[0] || 'Sin calificar'
                                    : 'Sin calificar'
                                  }
                                </p>
                              </div>
                              <div className="detail-card" style={{
                                padding: '1rem',
                                backgroundColor: '#f8f9fa',
                                borderRadius: '6px'
                              }}>
                                <h5 style={{ margin: '0 0 0.5rem 0', color: '#1B76FC' }}>
                                  Incluye
                                </h5>
                                <ul style={{ margin: '0', paddingLeft: '1.2rem' }}>
                                  <li>Consulta personalizada</li>
                                  <li>Productos premium</li>
                                  <li>Acabado profesional</li>
                                </ul>
                              </div>
                            </div>
                            <p style={{ marginBottom: '1.5rem' }}>
                              Diagrama interactivo que muestra diferentes áreas del corte y técnicas utilizadas:
                            </p>
                            <HairDiagram
                              selectedAreas={[]}
                              interactive={true}
                            />
                          </div>
                        ) : product.type === 'servicio' ? (
                          <div>
                            <p style={{ marginBottom: '1rem' }}>Información detallada del servicio:</p>
                            <div className="service-details" style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                              gap: '1rem',
                              marginBottom: '2rem'
                            }}>
                              <div className="detail-card" style={{
                                padding: '1rem',
                                backgroundColor: '#f8f9fa',
                                borderRadius: '6px'
                              }}>
                                <h5 style={{ margin: '0 0 0.5rem 0', color: '#1B76FC' }}>
                                  Duración Estimada
                                </h5>
                                <p style={{ margin: 0 }}>
                                  {product.description?.includes('Duración:')
                                    ? product.description.split('Duración: ')[1]?.split(' |')[0] || 'A consultar'
                                    : 'A consultar'
                                  }
                                </p>
                              </div>
                              <div className="detail-card" style={{
                                padding: '1rem',
                                backgroundColor: '#f8f9fa',
                                borderRadius: '6px'
                              }}>
                                <h5 style={{ margin: '0 0 0.5rem 0', color: '#1B76FC' }}>
                                  Calificación
                                </h5>
                                <p style={{ margin: 0 }}>
                                  {product.description?.includes('Calificación:')
                                    ? product.description.split('Calificación: ')[1]?.split(' |')[0] || 'Sin calificar'
                                    : 'Sin calificar'
                                  }
                                </p>
                              </div>
                              <div className="detail-card" style={{
                                padding: '1rem',
                                backgroundColor: '#f8f9fa',
                                borderRadius: '6px'
                              }}>
                                <h5 style={{ margin: '0 0 0.5rem 0', color: '#1B76FC' }}>
                                  Incluye
                                </h5>
                                <ul style={{ margin: '0', paddingLeft: '1.2rem' }}>
                                  <li>Consulta personalizada</li>
                                  <li>Productos premium</li>
                                  <li>Acabado profesional</li>
                                </ul>
                              </div>
                            </div>
                            {/* El diagrama ahora se muestra siempre arriba; se elimina duplicado aquí */}
                          </div>
                        ) : (
                          <div>
                            <p>Medidas y especificaciones del producto:</p>
                            <div className="size-chart" style={{ marginTop: '1rem' }}>
                              <table style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                backgroundColor: '#f8f9fa',
                                borderRadius: '6px',
                                overflow: 'hidden'
                              }}>
                                <thead>
                                  <tr style={{ backgroundColor: '#1B76FC', color: 'white' }}>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Especificación</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left' }}>Detalles</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  <tr>
                                    <td style={{ padding: '0.75rem', borderBottom: '1px solid #dee2e6' }}>
                                      Dimensiones
                                    </td>
                                    <td style={{ padding: '0.75rem', borderBottom: '1px solid #dee2e6' }}>
                                      A consultar
                                    </td>
                                  </tr>
                                  <tr>
                                    <td style={{ padding: '0.75rem', borderBottom: '1px solid #dee2e6' }}>
                                      Peso
                                    </td>
                                    <td style={{ padding: '0.75rem', borderBottom: '1px solid #dee2e6' }}>
                                      A consultar
                                    </td>
                                  </tr>
                                  <tr>
                                    <td style={{ padding: '0.75rem' }}>
                                      Material
                                    </td>
                                    <td style={{ padding: '0.75rem' }}>
                                      Materiales de calidad profesional
                                    </td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Reseñas */}
                  <div className="accordion-item">
                    <button
                      className={`accordion-header ${activeAccordion === 'reviews' ? 'active' : ''}`}
                      onClick={() => toggleAccordion('reviews')}
                    >
                      <span className="accordion-title">Reseñas</span>
                      <div className="reviews-preview">
                        {renderStars(product.rating, true)}
                        <span className="review-count">({product.reviewCount})</span>
                      </div>
                      <span className="accordion-icon">›</span>
                    </button>
                    <div
                      className={`accordion-content ${activeAccordion === 'reviews' ? 'active' : ''}`}
                    >
                      <div className="accordion-body">
                        <div className="reviews-section">
                          <div className="reviews-summary">
                            <div className="overall-rating">
                              <span className="rating-score">{product.rating}</span>
                              {renderStars(product.rating)}
                              <span className="total-reviews">Basado en {product.reviewCount} reseñas</span>
                            </div>
                          </div>

                          <div className="individual-reviews">
                            {reviews.map((review) => (
                              <div key={review.id} className="review-item">
                                <div className="review-header">
                                  {renderStars(review.rating, true)}
                                  <span className="review-author">{review.author}</span>
                                  <span className="review-date">{review.date}</span>
                                </div>
                                <h4 className="review-title">{review.title}</h4>
                                <p className="review-text">{review.text}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Columna Derecha: Características del Producto */}
              <div className="product-features">
                <h3 className="features-title">Características del Producto</h3>
                <p className="feature-intro">Características de nivel profesional que hacen este producto excepcional</p>
                <ul className="feature-list">
                  {product.features.map((feature, index) => (
                    <li key={index} className="feature-item">
                      <span className="check-icon">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* Información Adicional del Producto */}
                <div className="additional-info">
                  <h4 className="info-title">Información Adicional</h4>
                  <div className="info-grid">
                    <div className="info-item">
                      <span className="info-label">SKU:</span>
                      <span className="info-value">{product.id.toUpperCase()}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Categoría:</span>
                      <span className="info-value">Herramientas Profesionales</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Marca:</span>
                      <span className="info-value">Barbershop Pro</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Disponibilidad:</span>
                      <span className={`info-value ${product.availability ? 'availability-status' : 'out-of-stock'}`}>
                        {product.availability ? 'En Stock' : 'Agotado'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetails;