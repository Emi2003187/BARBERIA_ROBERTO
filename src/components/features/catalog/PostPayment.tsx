import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../layout/Header';
import Footer from '../../layout/Footer';
import '../../../styles/features/postpay.css';

interface OrderItem {
  id: string | number;
  name: string;
  quantity: number;
  price: number;
}

interface OrderData {
  orderId: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  discountCode?: string;
  customerEmail: string;
  date: string;
  paymentMethod: string;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  image: string;
  onSale: boolean;
}

const PostPayment: React.FC = () => {
  const navigate = useNavigate();
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [wishlistedProducts, setWishlistedProducts] = useState<string[]>([]);

  const relatedProducts: Product[] = [
    {
      id: 'related-1',
      name: 'Professional Hair Trimmer',
      description: 'Precision trimming tool',
      price: 95,
      originalPrice: 119,
      discount: 20,
      image: '/assets/placeholder-product.jpg',
      onSale: true
    },
    {
      id: 'related-2',
      name: 'Hair Styling Gel',
      description: 'Strong hold styling gel',
      price: 95,
      image: '/assets/placeholder-product.jpg',
      onSale: false
    },
    {
      id: 'related-3',
      name: 'Beard Oil Premium',
      description: 'Nourishing beard oil',
      price: 95,
      image: '/assets/placeholder-product.jpg',
      onSale: false
    },
    {
      id: 'related-4',
      name: 'Hair Dryer Pro',
      description: 'Professional hair dryer',
      price: 95,
      image: '/assets/placeholder-product.jpg',
      onSale: false
    },
    {
      id: 'related-5',
      name: 'Styling Comb Set',
      description: 'Complete comb collection',
      price: 95,
      image: '/assets/placeholder-product.jpg',
      onSale: false
    }
  ];

  // Load order data and wishlist on component mount
  useEffect(() => {
    // Load order data
    const completedOrder = sessionStorage.getItem('completedOrder');
    if (completedOrder) {
      setOrderData(JSON.parse(completedOrder));
      sessionStorage.removeItem('completedOrder');
    }

    // Load wishlist
    const savedWishlist = localStorage.getItem('wishlist');
    if (savedWishlist) {
      setWishlistedProducts(JSON.parse(savedWishlist));
    }
  }, []);

  const generateOrderId = () => {
    return 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();
  };

  const getDefaultOrderData = (): OrderData => ({
    orderId: generateOrderId(),
    items: [
      { id: 1, name: 'Professional Hair Clipper', quantity: 1, price: 95.00 },
      { id: 2, name: 'Hair Styling Brush Set', quantity: 1, price: 45.00 }
    ],
    subtotal: 140.00,
    discount: 0,
    total: 140.00,
    customerEmail: 'customer@email.com',
    date: new Date().toLocaleDateString(),
    paymentMethod: 'card'
  });

  const currentOrderData = orderData || getDefaultOrderData();

  const printReceipt = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const receiptHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Order Receipt</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          .receipt-header { text-align: center; margin-bottom: 30px; }
          .order-info { margin-bottom: 20px; }
          .order-items { width: 100%; border-collapse: collapse; }
          .order-items th, .order-items td { 
            border: 1px solid #ddd; 
            padding: 8px; 
            text-align: left; 
          }
          .order-items th { background-color: #f2f2f2; }
          .total { font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="receipt-header">
          <h1>Your Company Barbershop</h1>
          <h2>Order Receipt</h2>
        </div>
        
        <div class="order-info">
          <p><strong>Order ID:</strong> ${currentOrderData.orderId}</p>
          <p><strong>Date:</strong> ${currentOrderData.date}</p>
          <p><strong>Customer:</strong> ${currentOrderData.customerEmail}</p>
        </div>
        
        <table class="order-items">
          <thead>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${currentOrderData.items.map(item => `
              <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>$${item.price.toFixed(2)}</td>
                <td>$${(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            ${currentOrderData.discount > 0 ? `
              <tr>
                <td colspan="3">Subtotal:</td>
                <td>$${currentOrderData.subtotal.toFixed(2)}</td>
              </tr>
              <tr>
                <td colspan="3">Discount:</td>
                <td>-$${currentOrderData.discount.toFixed(2)}</td>
              </tr>
            ` : ''}
            <tr class="total">
              <td colspan="3">Total:</td>
              <td>$${currentOrderData.total.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
        
        <div style="margin-top: 30px; text-align: center;">
          <p>Thank you for your purchase!</p>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(receiptHTML);
    printWindow.document.close();
    printWindow.print();
  };

  const toggleWishlist = (productId: string) => {
    let newWishlist = [...wishlistedProducts];

    if (newWishlist.includes(productId)) {
      newWishlist = newWishlist.filter(id => id !== productId);
    } else {
      newWishlist.push(productId);
    }

    setWishlistedProducts(newWishlist);
    localStorage.setItem('wishlist', JSON.stringify(newWishlist));
  };

  const navigateToProduct = (productId: string) => {
    navigate(`/catalog/product?id=${productId}&category=Related%20Products&subcategory=Recommended`);
  };

  const showQuickView = (productId: string) => {
    // For now, just navigate to product details
    navigateToProduct(productId);
  };

  const backToShop = () => {
    navigate('/catalog');
  };

  return (
    <div className="post-pay-page">
      <Header />

      <main className="post-pay-main">
        {/* Thank You Section */}
        <div className="thank-you-section">
          <div className="container">
            <div className="thank-you-content">
              <h1 className="thank-you-title">Thank You!</h1>
              <p className="thank-you-subtitle">Your order was completed successfully.</p>

              {/* Order Confirmation Card */}
              <div className="confirmation-card">
                <div className="confirmation-icon">
                  <div className="check-circle">
                    <span className="check-mark">✓</span>
                  </div>
                </div>

                <div className="confirmation-details">
                  <div className="confirmation-text">
                    <p className="receipt-info">
                      An email receipt, including all details about your order, has been sent
                      to <strong>{currentOrderData.customerEmail}</strong>. Please keep it for your records.
                    </p>

                    <p className="account-info">
                      You can visit My Account page at any time to check the status of your
                      order. Or click here to{' '}
                      <button
                        className="receipt-link"
                        onClick={printReceipt}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#1B76FC',
                          textDecoration: 'underline',
                          cursor: 'pointer',
                          padding: 0,
                          font: 'inherit'
                        }}
                      >
                        print a copy of your receipt
                      </button>.
                    </p>
                  </div>

                  <button className="back-to-shop-btn" id="back-to-shop" onClick={backToShop}>
                    Go back to Shop
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        <div className="related-products-section">
          <div className="container">
            <h2 className="section-title">Related products</h2>

            <div className="products-grid">
              {relatedProducts.map((product) => (
                <div
                  key={product.id}
                  className="product-card"
                  onClick={() => navigateToProduct(product.id)}
                >
                  <div className="product-image">
                    {product.onSale && <div className="sale-badge">SALE</div>}
                    <img src={product.image} alt={product.name} />
                    <div className="product-overlay">
                      <button
                        className={`btn-wishlist ${wishlistedProducts.includes(product.id) ? 'active' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(product.id);
                        }}
                      >
                        <span className="wishlist-icon">
                          {wishlistedProducts.includes(product.id) ? '♥' : '♡'}
                        </span>
                      </button>
                      <button
                        className="btn-quick-view"
                        onClick={(e) => {
                          e.stopPropagation();
                          showQuickView(product.id);
                        }}
                      >
                        <span className="view-icon">👁</span>
                      </button>
                    </div>
                  </div>
                  <div className="product-info">
                    <h3 className="product-name">{product.name}</h3>
                    <p className="product-description">{product.description}</p>
                    <div className="product-pricing">
                      <span className="current-price">${product.price}</span>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <>
                          <span className="original-price">${product.originalPrice}</span>
                          <span className="discount">-{product.discount}%</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PostPayment;