import { useCart } from '../../../context/CartContext'
import '../../../styles/features/cart.css'

export default function Cart() {
  const { state, removeItem, updateQuantity, clearCart, setCartOpen } = useCart();

  if (!state.isOpen) return null;

  const handleQuantityChange = (id: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(id);
    } else {
      updateQuantity(id, newQuantity);
    }
  };

  const handleCheckout = () => {
    // Redirect to checkout or payment processing
    window.location.href = '/catalog/checkout';
  };

  return (
    <div className="cart-overlay" onClick={() => setCartOpen(false)}>
      <div className="cart-panel" onClick={e => e.stopPropagation()}>
        <div className="cart-header">
          <h2>Carrito de Compras</h2>
          <button className="cart-close" onClick={() => setCartOpen(false)}>
            ✕
          </button>
        </div>

        <div className="cart-content">
          {state.items.length === 0 ? (
            <div className="cart-empty">
              <p>Tu carrito está vacío</p>
              <button onClick={() => setCartOpen(false)}>Continuar Comprando</button>
            </div>
          ) : (
            <>
              <div className="cart-items">
                {state.items.map(item => (
                  <div key={item.id} className="cart-item">
                    <div className="cart-item-image">
                      <img src={item.image || '/api/placeholder/80/80'} alt={item.title} />
                    </div>
                    <div className="cart-item-details">
                      <h4>{item.title}</h4>
                      <p>{item.description}</p>
                      <div className="cart-item-price">${item.price.toFixed(2)}</div>
                    </div>
                    <div className="cart-item-controls">
                      <div className="quantity-controls">
                        <button 
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          className="quantity-btn"
                        >
                          -
                        </button>
                        <span className="quantity">{item.quantity}</span>
                        <button 
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          className="quantity-btn"
                        >
                          +
                        </button>
                      </div>
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="remove-btn"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="cart-footer">
                <div className="cart-summary">
                  <div className="cart-total">
                    <strong>Total: ${state.totalPrice.toFixed(2)}</strong>
                  </div>
                  <div className="cart-actions">
                    <button className="clear-cart" onClick={clearCart}>
                      Vaciar Carrito
                    </button>
                    <button className="checkout-btn" onClick={handleCheckout}>
                      Proceder al Pago
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}