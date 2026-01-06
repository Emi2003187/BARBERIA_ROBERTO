import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../layout/Header';
import Footer from '../../layout/Footer';
import '../../../styles/features/shopandpay.css';

interface CartItem {
  id: string | number;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  quantity: number;
  image: string;
  color?: string;
  customization?: string;
}

interface DiscountCode {
  discount: number;
  type: 'fixed' | 'percentage';
}

const ShopAndPay: React.FC = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscountCode, setAppliedDiscountCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [discountExpanded, setDiscountExpanded] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [discountSuccess, setDiscountSuccess] = useState(false);
  const [discountError, setDiscountError] = useState(false);

  // Card form state
  const [cardNumber, setCardNumber] = useState('1234 5678 9012 3456');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVV, setCardCVV] = useState('');
  const [cardHolder, setCardHolder] = useState('');

  // Valid discount codes
  const validDiscountCodes: { [key: string]: DiscountCode } = {
    'MCQUP5': { discount: 25, type: 'fixed' },
    'SAVE10': { discount: 10, type: 'percentage' },
    'WELCOME': { discount: 15, type: 'fixed' }
  };

  // Load cart data on component mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    } else {
      // Default cart items for demonstration
      setCart([
        {
          id: 1,
          name: 'Professional Hair Clipper',
          description: 'Description, color, size',
          price: 95,
          originalPrice: 70,
          quantity: 1,
          image: '/assets/placeholder-product.jpg'
        },
        {
          id: 2,
          name: 'Hair Styling Brush',
          description: 'Description, color, size',
          price: 54,
          quantity: 2,
          image: '/assets/placeholder-product.jpg'
        }
      ]);
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (cart.length > 0) {
      localStorage.setItem('cart', JSON.stringify(cart));
    }
  }, [cart]);

  const calculateSubtotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    return Math.max(0, subtotal - discountAmount);
  };

  // Navigation handlers
  const handleNavClick = (href: string, text: string) => {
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
    // Already on cart page
    console.log('Already on cart page');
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

  const updateItemQuantity = (index: number, newQuantity: number) => {
    const newCart = [...cart];
    newCart[index].quantity = Math.max(1, Math.min(newQuantity, 99));
    setCart(newCart);
  };

  const removeItem = (index: number) => {
    if (window.confirm('Are you sure you want to remove this item from your cart?')) {
      const newCart = cart.filter((_, i) => i !== index);
      setCart(newCart);
      
      if (newCart.length === 0) {
        localStorage.removeItem('cart');
      }
    }
  };

  const applyDiscountCode = () => {
    const code = discountCode.trim().toUpperCase();
    const discountData = validDiscountCodes[code];

    if (discountData) {
      setAppliedDiscountCode(code);
      
      if (discountData.type === 'fixed') {
        setDiscountAmount(discountData.discount);
      } else {
        const subtotal = calculateSubtotal();
        setDiscountAmount((subtotal * discountData.discount) / 100);
      }
      
      setDiscountSuccess(true);
      setDiscountError(false);
      
      setTimeout(() => setDiscountSuccess(false), 2000);
    } else {
      setDiscountError(true);
      setTimeout(() => setDiscountError(false), 3000);
    }
  };

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '').replace(/\D/g, '');
    const formatted = cleaned.replace(/(.{4})/g, '$1 ').trim();
    return formatted.substring(0, 19);
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    setCardNumber(formatted);
  };

  const validateForm = () => {
    if (cart.length === 0) {
      alert('Your cart is empty');
      return false;
    }

    if (paymentMethod === 'card') {
      const cleanCardNumber = cardNumber.replace(/\s/g, '');
      
      if (!cleanCardNumber || cleanCardNumber.length < 16) {
        alert('Please enter a valid card number');
        return false;
      }
      
      if (!cardHolder.trim()) {
        alert('Please enter the cardholder name');
        return false;
      }

      if (!cardExpiry.trim()) {
        alert('Please enter the card expiry date');
        return false;
      }

      if (!cardCVV.trim()) {
        alert('Please enter the CVV');
        return false;
      }
    }

    return true;
  };

  const completePurchase = () => {
    if (!validateForm()) {
      return;
    }

    setIsProcessing(true);

    // Simulate payment processing
    setTimeout(() => {
      const orderData = {
        orderId: generateOrderId(),
        items: [...cart],
        subtotal: calculateSubtotal(),
        discount: discountAmount,
        total: calculateTotal(),
        discountCode: appliedDiscountCode,
        customerEmail: 'johndoe@gmail.com',
        date: new Date().toISOString(),
        paymentMethod: paymentMethod
      };

      // Save order data
      sessionStorage.setItem('completedOrder', JSON.stringify(orderData));
      localStorage.setItem('lastCompletedOrder', JSON.stringify(orderData));

      // Clear cart
      localStorage.removeItem('cart');
      setCart([]);
      
      // Navigate to success page
      navigate('/catalog/checkout');
    }, 2000);
  };

  const generateOrderId = () => {
    return 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();
  };

  const backToShop = () => {
    navigate('/catalog');
  };

  const openCustomerSupport = () => {
    alert('Customer support feature would be implemented here');
  };

  const scanCard = () => {
    alert('Card scanning feature would be implemented here');
  };

  const showCardHelp = () => {
    alert('CVV is the 3-digit security code on the back of your card');
  };

  const subtotal = calculateSubtotal();
  const total = calculateTotal();

  return (
    <div className="shop-pay-page">
      <Header 
        onSearch={handleSearch}
        onSearchSubmit={handleSearchSubmit}
        onNavClick={handleNavClick}
        onLogin={handleLogin}
        onWishlist={handleWishlist}
        onCart={handleCart}
        onLogoClick={handleLogoClick}
        cartCount={cart.length}
        wishlistCount={13}
        companyName="Catalogo"
        searchPlaceholder="Search products..."
      />
      
      <main className="shop-pay-main">
        {/* Navigation Header */}
        <div className="cart-navigation">
          <div className="container">
            <div className="nav-items">
              <button className="back-to-shop" onClick={backToShop}>
                <span className="back-icon">←</span>
                Back to Shop
              </button>
              <button className="customer-support" onClick={openCustomerSupport}>
                Customer Support
              </button>
            </div>
          </div>
        </div>

        {/* Shopping Cart Title */}
        <div className="cart-header">
          <div className="container">
            <h1 className="cart-title">Shopping Cart</h1>
          </div>
        </div>

        {/* Cart Content */}
        <div className="cart-content">
          <div className="container">
            <div className="cart-grid">
              {/* Left Column: Order & Billing */}
              <div className="cart-left-column">
                {/* Your Order Section */}
                <div className="order-section">
                  <h2 className="section-title">Your order</h2>
                  <div className="order-items">
                    {cart.length === 0 ? (
                      <div className="empty-cart">
                        <h3>Your cart is empty</h3>
                        <p>Add some items to get started</p>
                        <button onClick={backToShop} className="continue-shopping">
                          Continue Shopping
                        </button>
                      </div>
                    ) : (
                      cart.map((item, index) => (
                        <div key={`${item.id}-${index}`} className="order-item">
                          <div className="item-image">
                            <img src={item.image} alt={item.name} />
                          </div>
                          <div className="item-details">
                            <h3 className="item-name">{item.name}</h3>
                            <p className="item-description">{item.description}</p>
                            <div className="item-controls">
                              <div className="quantity-controls">
                                <button 
                                  className="qty-btn minus"
                                  onClick={() => updateItemQuantity(index, item.quantity - 1)}
                                >
                                  -
                                </button>
                                <input 
                                  type="number" 
                                  className="qty-input" 
                                  value={item.quantity} 
                                  min="1" 
                                  max="99"
                                  onChange={(e) => updateItemQuantity(index, parseInt(e.target.value) || 1)}
                                />
                                <button 
                                  className="qty-btn plus"
                                  onClick={() => updateItemQuantity(index, item.quantity + 1)}
                                >
                                  +
                                </button>
                              </div>
                              <button 
                                className="remove-item"
                                onClick={() => removeItem(index)}
                              >
                                🗑
                              </button>
                            </div>
                          </div>
                          <div className="item-pricing">
                            <div className="current-price">${item.price}</div>
                            {item.originalPrice && (
                              <>
                                <div className="original-price">${item.originalPrice}</div>
                                <div className="savings">
                                  You save {Math.round((1 - item.price/item.originalPrice) * 100)}%
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Billing Info Section */}
                <div className="billing-section">
                  <h2 className="section-title">Billing Info</h2>
                  <div className="billing-card">
                    <div className="user-info">
                      <div className="user-avatar">
                        <span className="avatar-icon">👤</span>
                      </div>
                      <div className="user-details">
                        <h3 className="user-name">John Doe</h3>
                        <div className="contact-info">
                          <div className="contact-item">
                            <span className="contact-label">Email</span>
                            <span className="contact-value">johndoe@gmail.com</span>
                          </div>
                          <div className="contact-item">
                            <span className="contact-label">Address</span>
                            <span className="contact-value">Ha******** 32<br />****gu1********</span>
                          </div>
                          <div className="contact-item">
                            <span className="contact-label">Mobile phone</span>
                            <span className="contact-value">+1 6*******49</span>
                          </div>
                        </div>
                        <button className="change-address">Change address</button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Discount Code Section */}
                <div className="discount-section">
                  <div className="discount-header">
                    <span className="discount-title">DISCOUNT CODE / GIFT CARD</span>
                    <button 
                      className={`discount-toggle ${discountExpanded ? 'active' : ''}`}
                      onClick={() => setDiscountExpanded(!discountExpanded)}
                    >
                      ▼
                    </button>
                  </div>
                  {discountExpanded && (
                    <div className="discount-content">
                      <div className="discount-input-group">
                        <input 
                          type="text" 
                          className={`discount-input ${discountError ? 'error' : ''}`}
                          placeholder={discountError ? "Invalid code" : "MCQUP5"}
                          value={discountCode}
                          onChange={(e) => setDiscountCode(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && applyDiscountCode()}
                        />
                        <button 
                          className="apply-discount"
                          onClick={applyDiscountCode}
                          style={{
                            backgroundColor: discountSuccess ? '#28a745' : '#1B76FC'
                          }}
                        >
                          {discountSuccess ? '✓ Applied' : 'Apply'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Summary & Payment */}
              <div className="cart-right-column">
                {/* Summary Section */}
                <div className="summary-section">
                  <h2 className="section-title">Summary</h2>
                  <div className="summary-card">
                    <div className="summary-item">
                      <span className="summary-label">Items in the Cart</span>
                      <span className="summary-value">${subtotal.toFixed(2)}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="summary-item">
                        <span className="summary-label">Savings applied</span>
                        <span className="summary-value discount">- ${discountAmount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="summary-total">
                      <span className="total-label">Total</span>
                      <span className="total-value">${total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Payment Section */}
                <div className="payment-section">
                  <h2 className="section-title">Payment</h2>
                  <div className="payment-card">
                    <div className="payment-methods">
                      <label className="payment-method">
                        <input 
                          type="radio" 
                          name="payment" 
                          value="card" 
                          checked={paymentMethod === 'card'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                        />
                        <span className="method-label">Debit / Credit Card</span>
                      </label>
                      <label className="payment-method">
                        <input 
                          type="radio" 
                          name="payment" 
                          value="paypal"
                          checked={paymentMethod === 'paypal'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                        />
                        <span className="method-label">PayPal</span>
                      </label>
                      <label className="payment-method">
                        <input 
                          type="radio" 
                          name="payment" 
                          value="cash"
                          checked={paymentMethod === 'cash'}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                        />
                        <span className="method-label">Cash</span>
                      </label>
                      <div className="card-icons">
                        <div className="card-icon visa">VISA</div>
                        <div className="card-icon mastercard">MC</div>
                        <div className="card-icon amex">AMEX</div>
                      </div>
                    </div>

                    {paymentMethod === 'card' && (
                      <div className="card-form">
                        <div className="card-input-group">
                          <input 
                            type="text" 
                            className="card-input" 
                            placeholder="1234 5678 9012 3456"
                            value={cardNumber}
                            onChange={handleCardNumberChange}
                          />
                          <button className="card-scan" onClick={scanCard}>📷</button>
                        </div>
                        <div className="card-details">
                          <input 
                            type="text" 
                            className="card-input" 
                            placeholder="MM / YY"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                          />
                          <input 
                            type="text" 
                            className="card-input" 
                            placeholder="CVV"
                            value={cardCVV}
                            onChange={(e) => setCardCVV(e.target.value)}
                          />
                          <button className="card-help" onClick={showCardHelp}>ℹ</button>
                        </div>
                        <input 
                          type="text" 
                          className="card-input" 
                          placeholder="Name of the card holder"
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                        />
                      </div>
                    )}

                    <div className="security-info">
                      <div className="security-icon">🔒</div>
                      <div className="security-text">
                        <div className="security-title">All transactions are secure and encrypted with</div>
                        <div className="security-provider">256-bit SSL (AES-256)</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Complete Purchase Button */}
            <div className="purchase-section">
              <button 
                className="complete-purchase-btn"
                onClick={completePurchase}
                disabled={isProcessing || cart.length === 0}
              >
                {isProcessing ? 'PROCESSING...' : 'COMPLETE PURCHASE'}
              </button>
              <p className="terms-text">
                By clicking "Complete purchase", I confirm that I am aware and accept that I am subject to pay for my order. 
                I accept the <a href="#">Terms and Conditions</a> and confirm that I have read the <a href="#">Privacy Policy</a>.
              </p>
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        <div className="related-products-section">
          <div className="container">
            <h2 className="section-title">Related products</h2>
            
            <div className="products-grid">
              {/* Sample related product */}
              <div className="product-card">
                <div className="product-image">
                  <div className="sale-badge">SALE</div>
                  <img src="/assets/placeholder-product.jpg" alt="Product Image" />
                </div>
                <div className="product-info">
                  <h3 className="product-name">Professional Shampoo</h3>
                  <p className="product-description">Premium quality, organic ingredients</p>
                  <div className="product-pricing">
                    <span className="current-price">$25</span>
                    <span className="original-price">$30</span>
                    <span className="discount">-17%</span>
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

export default ShopAndPay;