import { useState, useEffect } from 'react';
import { Utensils, Star, Clock, Minus, Plus, ChevronLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../../../../components/ui/Button/Button';
import { cartService } from '../../../../services/cart/cart.service';
import { menuService } from '../../../../services/merchant/menu.service';
import { useToast } from '../../../../components/feedback/Toast';
import Swal from 'sweetalert2';
import type { DiscoverItem } from './CustomerHome';
import type { MenuItem } from '../../../../types/menu.types';
import './ProductDetailsPage.css';

export function ProductDetailsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const product = location.state?.product as DiscoverItem | undefined;

  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [addons, setAddons] = useState<MenuItem[]>([]);

  useEffect(() => {
    if (!product) {
      navigate('/dashboard/customer', { replace: true });
      return;
    }

    const fetchAddons = async () => {
      try {
        const menu = await menuService.getMerchantMenu(product.merchantId);
        const allItems = menu.flatMap(cat => cat.menuItems || []);
        const otherItems = allItems.filter(item => item.id !== product.id);
        setAddons(otherItems.sort(() => 0.5 - Math.random()).slice(0, 4));
      } catch (err) {
        console.error('Failed to fetch addons:', err);
      }
    };
    
    fetchAddons();
  }, [product, navigate]);

  if (!product) return null;

  const handleAdd = async () => {
    setLoading(true);
    try {
      await cartService.addItem({ menuItemId: product.id, quantity });
      showToast({ title: `${quantity}x ${product.name} added to cart`, type: 'success' });
      window.dispatchEvent(new CustomEvent('cart-updated'));
      navigate(-1);
    } catch (error: any) {
      const msg = error.message || error.response?.data?.message || '';
      if (msg.toLowerCase().includes('another merchant') || msg.toLowerCase().includes('clear cart')) {
        const result = await Swal.fire({
          title: 'Start a new order?',
          text: `You can only order from one restaurant at a time. Clear your current cart and add items from ${product.merchantName} instead?`,
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Clear cart & add',
          cancelButtonText: 'Keep current cart',
          confirmButtonColor: 'var(--color-primary-600)',
          cancelButtonColor: 'var(--color-neutral-400)',
          customClass: { popup: 'swal-custom-popup', confirmButton: 'swal-confirm-btn', cancelButton: 'swal-cancel-btn' },
        });

        if (result.isConfirmed) {
          try {
            await cartService.clearCart();
            await cartService.addItem({ menuItemId: product.id, quantity });
            showToast({ title: 'Cart cleared and item added', type: 'success' });
            window.dispatchEvent(new CustomEvent('cart-updated'));
            navigate(-1);
          } catch (clearErr: any) {
            showToast({ title: clearErr.message || 'Failed to update cart', type: 'error' });
          }
        }
      } else {
        showToast({ title: msg || 'Failed to add item to cart', type: 'error' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="product-page animate-fade-in">
      <header className="product-page-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <ChevronLeft size={20} />
        </button>
        <span className="merchant-name-badge">{product.merchantName}</span>
      </header>

      <div className="product-page-content">
        <div className="product-image-container">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="product-hero-image" />
          ) : (
            <div className="product-hero-placeholder">
              <Utensils size={64} />
            </div>
          )}
        </div>

        <div className="product-info-wrapper">
          <div className="product-header">
            <h1 className="product-title">{product.name}</h1>
            <span className="product-price">R{product.price.toFixed(2)}</span>
          </div>

          <div className="product-meta-row">
            <span className="meta-pill">
              <Star size={16} fill="currentColor" className="star-icon" /> 
              {(product as any).merchantRating?.toFixed(1) || '0.0'} Rating
            </span>
            <span className="meta-pill"><Clock size={16} /> 25-35 min</span>
          </div>

          <p className="product-desc-text">{product.description || "A delicious treat prepared fresh to order."}</p>

          {/* Cart controls directly under the product info */}
          <div className="product-cart-controls">
            <div className="quantity-selector">
              <button
                className="qty-btn"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >
                <Minus size={18} />
              </button>
              <span className="qty-display">{quantity}</span>
              <button
                className="qty-btn"
                onClick={() => setQuantity(quantity + 1)}
              >
                <Plus size={18} />
              </button>
            </div>

            <Button
              className="add-to-cart-submit"
              variant="primary"
              size="lg"
              onClick={handleAdd}
              isLoading={loading}
            >
              Add {quantity} to Cart - R{(product.price * quantity).toFixed(2)}
            </Button>
          </div>
        </div>
      </div>

      {addons.length > 0 && (
        <div className="product-addons-section">
          <h3>Also from {product.merchantName}</h3>
          <div className="addons-grid">
            {addons.map(addon => (
              <div 
                key={addon.id}
                className="addon-card"
                onClick={() => {
                  navigate(`/dashboard/customer/product/${addon.id}`, { replace: true, state: { product: { ...addon, merchantId: product.merchantId, merchantName: product.merchantName, merchantRating: (product as any).merchantRating } } });
                  setQuantity(1);
                  window.scrollTo(0, 0);
                }}
              >
                {addon.imageUrl ? (
                  <div className="addon-image">
                    <img src={addon.imageUrl} alt={addon.name} />
                  </div>
                ) : (
                  <div className="addon-placeholder">
                    <Utensils size={18} />
                  </div>
                )}
                <div className="addon-info">
                   <span className="addon-name">{addon.name}</span>
                   <span className="addon-price">R{addon.price.toFixed(2)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductDetailsPage;
