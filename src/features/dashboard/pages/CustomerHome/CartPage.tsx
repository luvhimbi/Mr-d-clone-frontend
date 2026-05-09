import { useState, useEffect } from 'react';
import { ShoppingCart, Trash2, ChevronLeft, CreditCard, Utensils, Plus, Minus, MapPin, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { cartService } from '../../../../services/cart/cart.service';
import { addressService } from '../../../../services/address/address.service';
import { orderService } from '../../../../services/order/order.service';
import { merchantService } from '../../../../services/merchant/merchant.service';
import { isMerchantOpen } from '../../../../utils/merchant.utils';
import type { CartResponse } from '../../../../services/cart/cart.service';
import type { Address } from '../../../../services/address/address.service';
import { Button } from '../../../../components/ui/Button/Button';
import { systemService, type PlatformStatus } from '../../../../services/system/system.service';
import './CartPage.css';

export function CartPage() {
  const navigate = useNavigate();
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [platformStatus, setPlatformStatus] = useState<PlatformStatus>({ isOpen: true, openHour: 6, closeHour: 22 });

  const DELIVERY_FEE = 15.00;
  const SERVICE_FEE = 5.00;

  const fetchCart = async () => {
    try {
      setLoading(true);
      const data = await cartService.getCart();
      setCart(data);
    } catch (err: any) {
      console.error('Failed to fetch cart:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAddresses = async () => {
    try {
      const data = await addressService.getMyAddresses();
      setAddresses(data);
      const defaultAddr = data.find(a => a.default) || data[0];
      if (defaultAddr) setSelectedAddressId(defaultAddr.id);
    } catch (err) {
      console.error('Failed to fetch addresses:', err);
    }
  };

  useEffect(() => {
    fetchCart();
    fetchAddresses();
    systemService.getPlatformStatus().then(setPlatformStatus).catch(console.error);
  }, []);

  const selectedAddress = addresses.find(a => a.id === selectedAddressId);


  const handleUpdateQuantity = async (itemId: string, currentQuantity: number, change: number) => {
    const newQuantity = currentQuantity + change;
    try {
      if (newQuantity <= 0) {
        const updatedCart = await cartService.removeItem(itemId);
        setCart(updatedCart);
      } else {
        const updatedCart = await cartService.updateQuantity(itemId, newQuantity);
        setCart(updatedCart);
      }
      window.dispatchEvent(new CustomEvent('cart-updated'));
    } catch (err) {
      console.error('Failed to update quantity:', err);
    }
  };

  const handleClearCart = async () => {
    Swal.fire({
      title: 'Clear Cart?',
      text: 'Are you sure you want to remove all items from your cart?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, clear it',
      cancelButtonText: 'Cancel',
      customClass: {
        popup: 'swal-custom-popup',
        confirmButton: 'swal-confirm-btn',
        cancelButton: 'swal-cancel-btn',
      },
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await cartService.clearCart();
          setCart(null);
          window.dispatchEvent(new CustomEvent('cart-updated'));
        } catch (err) {
          console.error('Failed to clear cart:', err);
        }
      }
    });
  };

  const handleCheckout = async () => {
    // 1. Validate address
    if (!selectedAddressId) {
      Swal.fire({
        title: 'No Delivery Address',
        text: 'Please select a delivery address before checking out.',
        icon: 'warning',
        confirmButtonText: 'OK',
        customClass: { popup: 'swal-custom-popup', confirmButton: 'swal-confirm-btn' },
      });
      return;
    }

    // 1.5 Check platform status
    if (!platformStatus.isOpen) {
      Swal.fire({
        title: 'Platform Closed',
        text: `Sorry, we are closed for orders until ${String(platformStatus.openHour).padStart(2, '0')}:00.`,
        icon: 'error',
        confirmButtonText: 'OK',
        customClass: { popup: 'swal-custom-popup', confirmButton: 'swal-confirm-btn' },
      });
      return;
    }

    // 2. Check merchant status
    if (cart?.merchantId) {
      try {
        const merchant = await merchantService.getMerchantById(cart.merchantId);
        if (!isMerchantOpen(merchant.openingTime, merchant.closingTime)) {
          Swal.fire({
            title: 'Restaurant Closed',
            text: `Sorry, ${cart.merchantName} is currently closed and not accepting orders.`,
            icon: 'error',
            confirmButtonText: 'OK',
            customClass: { popup: 'swal-custom-popup', confirmButton: 'swal-confirm-btn' },
          });
          return;
        }
      } catch (err) {
        console.error('Failed to verify merchant status:', err);
      }
    }

    // 3. Confirm checkout
    const result = await Swal.fire({
      html: `
        <div style="text-align: left; font-size: 0.925rem; line-height: 1.7;">
          <p><strong>Deliver to:</strong> ${selectedAddress?.streetAddress}, ${selectedAddress?.city}</p>
          <p><strong>Restaurant:</strong> ${cart?.merchantName}</p>
          <p><strong>Items:</strong> ${cart?.items.length} item${(cart?.items.length ?? 0) > 1 ? 's' : ''}</p>
          <hr style="border: none; border-top: 1px dashed #e5e5e5; margin: 0.75rem 0;" />
          <p><strong>Subtotal:</strong> R${cart?.totalPrice.toFixed(2)}</p>
          <p><strong>Delivery Fee:</strong> R${DELIVERY_FEE.toFixed(2)}</p>
          <p><strong>Service Fee:</strong> R${SERVICE_FEE.toFixed(2)}</p>
          <p style="font-size: 1.1rem; font-weight: 700; color: #ef4444;"><strong>Total: R${((cart?.totalPrice ?? 0) + DELIVERY_FEE + SERVICE_FEE).toFixed(2)}</strong></p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Pay & Place Order',
      cancelButtonText: 'Cancel',
      customClass: { popup: 'swal-custom-popup', confirmButton: 'swal-confirm-btn', cancelButton: 'swal-cancel-btn' },
    });

    if (!result.isConfirmed) return;

    // 3. Mock payment processing
    setCheckingOut(true);
    Swal.fire({
      title: 'Processing Payment...',
      html: '<p style="color: #666;">Please wait while we process your payment.</p>',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading(),
      customClass: { popup: 'swal-custom-popup' },
    });

    // Simulate payment delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
      // 4. Place Order
      await orderService.checkout({ addressId: selectedAddressId });
      window.dispatchEvent(new CustomEvent('cart-updated'));

      Swal.fire({
        title: 'Order Placed!',
        html: '<p style="color: #666;">Your order has been placed successfully. The restaurant has been notified!</p>',
        icon: 'success',
        confirmButtonText: 'View My Orders',
        customClass: { popup: 'swal-custom-popup', confirmButton: 'swal-confirm-btn' },
      }).then(() => {
        navigate('/dashboard/customer/orders');
      });
    } catch (err: any) {
      console.error('Checkout failed:', err);
      Swal.fire({
        title: 'Checkout Failed',
        text: err?.message || 'Something went wrong. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK',
        customClass: { popup: 'swal-custom-popup', confirmButton: 'swal-confirm-btn' },
      });
    } finally {
      setCheckingOut(false);
    }
  };

  if (loading) {
    return (
      <div className="cart-page-loading">
        <ShoppingCart size={40} className="animate-pulse" />
        <p>Loading your cart...</p>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="cart-page-empty animate-fade-in">
        <div className="empty-cart-visual">
          <div className="visual-circle">
            <Utensils size={48} strokeWidth={1.5} />
          </div>
        </div>
        <h1 className="empty-title">Your cart is feeling lonely</h1>
        <p className="empty-subtitle">
          Discover the best meals from top-rated restaurants near you and fill it up!
        </p>
        <div className="empty-actions">
          <Button onClick={() => navigate('/dashboard/customer')} variant="primary" size="lg">
            Find Food Nearby
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page animate-fade-in">
      <header className="cart-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <ChevronLeft size={24} />
        </button>
        <h1>Checkout</h1>
        <button className="clear-btn" onClick={handleClearCart}>
          <Trash2 size={20} />
        </button>
      </header>

      <div className="cart-grid">
        <div className="cart-main">
          {/* Merchant Header */}
          <div className="cart-venue-card">
            <div className="venue-icon">
              <Utensils size={20} />
            </div>
            <div className="venue-details">
              <p className="venue-label">Ordering from</p>
              <h3 className="venue-name">{cart.merchantName}</h3>
            </div>
          </div>

          {/* Items List */}
          <section className="cart-section">
            <h3 className="section-title">Order Summary</h3>
            <div className="cart-items-list">
              {cart.items.map((item) => (
                <div key={item.id} className="cart-card item-card">
                  <div className="item-thumbnail">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.itemName} />
                    ) : (
                      <Utensils size={20} />
                    )}
                  </div>
                  <div className="item-content">
                    <h4 className="item-name">{item.itemName}</h4>
                    <p className="item-price">R{item.price.toFixed(2)}</p>
                  </div>
                  <div className="item-actions">
                    <div className="qty-stepper">
                      <button onClick={() => handleUpdateQuantity(item.id, item.quantity, -1)}>
                        <Minus size={14} />
                      </button>
                      <span>{item.quantity}</span>
                      <button onClick={() => handleUpdateQuantity(item.id, item.quantity, 1)}>
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Delivery Address */}
          <section className="cart-section">
            <h3 className="section-title">Delivery Address</h3>
            <div className="address-container">
              {addresses.length === 0 ? (
                <div className="cart-card empty-card" onClick={() => navigate('/dashboard/customer/profile')}>
                  <MapPin size={24} />
                  <p>Add a delivery address</p>
                </div>
              ) : (
                addresses.map(addr => (
                  <div
                    key={addr.id}
                    className={`cart-card address-card ${selectedAddressId === addr.id ? 'active' : ''}`}
                    onClick={() => setSelectedAddressId(addr.id)}
                  >
                    <div className="card-selection">
                      <CheckCircle2 size={20} />
                    </div>
                    <div className="card-body">
                      <div className="card-header-row">
                        <span className="address-tag">Home</span>
                        {addr.default && <span className="default-badge">Default</span>}
                      </div>
                      <p className="address-text">{addr.streetAddress}</p>
                      <p className="address-sub">{addr.suburb}, {addr.city}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Payment Method */}
          <section className="cart-section">
            <h3 className="section-title">Payment Method</h3>
            <div className="cart-card payment-card active">
              <div className="card-selection">
                <CheckCircle2 size={20} />
              </div>
              <div className="payment-icon">
                <CreditCard size={20} />
              </div>
              <div className="card-body">
                <p className="payment-name">Card Payment</p>
                <p className="payment-sub">**** **** **** 4242</p>
              </div>
              <span className="mock-tag">TEST</span>
            </div>
          </section>
        </div>

        <div className="cart-sidebar">
          <div className="bill-details-card">
            <h3 className="bill-title">Bill Details</h3>
            <div className="bill-lines">
              <div className="bill-line">
                <span>Item Total</span>
                <span>R{cart.totalPrice.toFixed(2)}</span>
              </div>
              <div className="bill-line">
                <span>Delivery Fee</span>
                <span>R{DELIVERY_FEE.toFixed(2)}</span>
              </div>
              <div className="bill-line">
                <span>Service Fee</span>
                <span>R{SERVICE_FEE.toFixed(2)}</span>
              </div>
              <div className="bill-divider"></div>
              <div className="bill-line total">
                <span>To Pay</span>
                <span>R{(cart.totalPrice + DELIVERY_FEE + SERVICE_FEE).toFixed(2)}</span>
              </div>
            </div>

            <Button
              className="pay-button"
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleCheckout}
              disabled={checkingOut || !platformStatus.isOpen}
            >
              {!platformStatus.isOpen
                ? `Closed • Reopens at ${String(platformStatus.openHour).padStart(2, '0')}:00`
                : checkingOut ? 'Ordering...' : `Place Order • R${(cart.totalPrice + DELIVERY_FEE + SERVICE_FEE).toFixed(2)}`}
            </Button>
          </div>

          <div className="secure-checkout-tag">
            <CheckCircle2 size={14} />
            Safe and secure payments
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartPage;
