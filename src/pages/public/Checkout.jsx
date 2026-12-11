import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { publicService } from '../../services/publicService';
import { usePageMeta } from '../../hooks/usePageMeta';
import { trackEvent } from '../../utils/analytics';
import {
  AlertCircle,
  ArrowLeft,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  MessageCircle,
  ShieldCheck,
  Bike,
  Loader2,
} from 'lucide-react';

const formatWhatsappNumber = (value) => {
  const digits = value.replace(/\D/g, '');

  if (digits.startsWith('234')) {
    return `+${digits}`;
  }

  if (digits.startsWith('0')) {
    return `+234${digits.slice(1)}`;
  }

  return `+234${digits}`;
};

const getFieldClass = (hasError) =>
  `w-full rounded-xl bg-[#FAF7EE] dark:bg-[#111111] border-2 py-3.5 text-base font-medium text-gray-950 dark:text-[#FAFAFA] placeholder:text-gray-500 dark:placeholder:text-[#737373] focus:outline-none focus:ring-3 transition-colors ${
    hasError
      ? 'border-red-600 dark:border-red-500 focus:border-red-600 focus:ring-red-500/20'
      : 'border-black/80 dark:border-[#333333] focus:border-[#FA6131] focus:ring-[#FA6131]/20'
  }`;

const Checkout = () => {
  usePageMeta({
    title: 'Checkout | Bukka AI',
    description: 'Complete your food order securely with Bachs.',
    noIndex: true,
  });

  const { cartItems, cartTotal, addToCart, decrementQuantity, clearCart } = useCart();
  const navigate = useNavigate();

  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [orderType, setOrderType] = useState('pickup');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const [deliveryAreas, setDeliveryAreas] = useState([]);
  const [selectedAreaId, setSelectedAreaId] = useState('');
  const [deliveryFee, setDeliveryFee] = useState(0);
  const [vendorInfo, setVendorInfo] = useState(null);

  const [formError, setFormError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const whatsappRef = useRef(null);
  const customerNameRef = useRef(null);
  const customerPhoneRef = useRef(null);
  const areaRef = useRef(null);
  const addressRef = useRef(null);

  const [paymentRef] = useState(
    () => `bukka_web_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  );
  const createdOrderRef = useRef(null);

  const vendorSlug = cartItems[0]?.vendorSlug;

  // Ensure Bachs SDK is loaded
  useEffect(() => {
    if (!window.Bachs) {
      const script = document.createElement('script');
      script.src = 'https://checkout.bachs.io/bachs.js';
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  useEffect(() => {
    if (vendorSlug) {
      Promise.all([
        publicService.getVendorBySlug(vendorSlug).catch(() => null),
        publicService.getVendorDeliveryAreas(vendorSlug).catch(() => []),
      ]).then(([vendorData, areasData]) => {
        if (vendorData) {
          setVendorInfo(vendorData);
          const offersDelivery = vendorData.offers_delivery !== false;
          const offersPickup = Boolean(vendorData.offers_pickup);
          if (offersDelivery && !offersPickup) {
            setOrderType('delivery');
          } else if (!offersDelivery && offersPickup) {
            setOrderType('pickup');
          }
        }
        setDeliveryAreas(areasData || []);
      });
    }
  }, [vendorSlug]);

  const clearFieldError = (key) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleAreaChange = (e) => {
    const areaId = e.target.value;
    setSelectedAreaId(areaId);
    clearFieldError('selectedAreaId');
    const selectedArea = deliveryAreas.find((a) => a.id === parseInt(areaId, 10));
    setDeliveryFee(selectedArea ? selectedArea.price : 0);
  };

  const CONVENIENCE_FEE = 50;
  const finalTotal = cartTotal + CONVENIENCE_FEE + (orderType === 'delivery' ? deliveryFee : 0);

  const onSuccess = async (eventData) => {
    try {
      const txRef = eventData?.reference || createdOrderRef.current?.payment_reference || paymentRef;
      const checkoutId = eventData?.checkout_id || createdOrderRef.current?.bachs_checkout_id || null;
      const createdOrderId = createdOrderRef.current?.order_id || createdOrderRef.current?.id || null;

      const verified = await publicService.verifyOrderPayment(checkoutId || txRef, createdOrderId);

      const receiptData = {
        reference: txRef,
        checkoutId,
        orderId: verified?.order_id || createdOrderId,
        orderNumber: verified?.order_number || createdOrderRef.current?.order_number,
        items: cartItems.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
        subtotal: cartTotal,
        convenienceFee: CONVENIENCE_FEE,
        deliveryFee: orderType === 'delivery' ? deliveryFee : 0,
        total: finalTotal,
        orderType,
        vendorSlug: cartItems[0]?.vendorSlug,
        vendorName: cartItems[0]?.vendorName || cartItems[0]?.vendorSlug,
        customerName: customerName || null,
        timestamp: new Date().toISOString(),
      };
      clearCart();
      navigate('/success', { state: receiptData });
    } catch (err) {
      console.error('Order verification failed:', err);
      const txRef = eventData?.reference || createdOrderRef.current?.payment_reference || paymentRef;
      const errDetail =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Could not verify payment with server.';
      setFormError(
        `Payment verification notice (Ref: ${txRef}): ${errDetail} Please keep your reference and contact hello@bukkaai.com if you were debited.`
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const onClose = () => {
    setIsProcessing(false);
  };

  const handlePayClick = async (e) => {
    e.preventDefault();
    if (isProcessing) return;

    const nextErrors = {};
    if (whatsappNumber.replace(/\D/g, '').length < 10) {
      nextErrors.whatsappNumber = 'Enter a valid 10 to 11 digit WhatsApp number.';
    }

    if (orderType === 'delivery') {
      if (!customerName.trim()) {
        nextErrors.customerName = "Enter the recipient's full name.";
      }
      if (customerPhone.replace(/\D/g, '').length < 10) {
        nextErrors.customerPhone = "Enter a valid recipient phone number.";
      }
      if (!selectedAreaId) {
        nextErrors.selectedAreaId = 'Select a delivery area.';
      }
      if (!deliveryAddress.trim()) {
        nextErrors.deliveryAddress = 'Enter your delivery address or landmark.';
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setFormError('Please fill in the highlighted fields before continuing to payment.');
      if (nextErrors.whatsappNumber) whatsappRef.current?.focus();
      else if (nextErrors.customerName) customerNameRef.current?.focus();
      else if (nextErrors.customerPhone) customerPhoneRef.current?.focus();
      else if (nextErrors.selectedAreaId) areaRef.current?.focus();
      else if (nextErrors.deliveryAddress) addressRef.current?.focus();
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setIsProcessing(true);

    trackEvent('checkout_pay_initiated', {
      order_type: orderType,
      item_count: cartItems.length,
      total: finalTotal,
    });

    try {
      const normalizedWhatsapp = formatWhatsappNumber(whatsappNumber);
      const notes = [orderNotes.trim(), `WhatsApp: ${normalizedWhatsapp}`].filter(Boolean).join(' | ');

      const createdOrder = await publicService.createOrder({
        vendor_slug: cartItems[0]?.vendorSlug,
        items: cartItems.map((item) => ({
          menu_item_id: item.id,
          quantity: item.quantity,
          unit_price: item.price,
        })),
        order_type: orderType,
        customer_name: orderType === 'delivery' ? customerName.trim() : null,
        customer_phone:
          orderType === 'delivery' ? formatWhatsappNumber(customerPhone) : normalizedWhatsapp,
        delivery_area_id: orderType === 'delivery' ? parseInt(selectedAreaId, 10) : null,
        delivery_address: orderType === 'delivery' ? deliveryAddress.trim() : 'Store Pickup',
        notes,
        delivery_note: orderNotes.trim() || null,
        payment_reference: paymentRef,
      });
      createdOrderRef.current = createdOrder;

      if (createdOrder.checkout_url && window.Bachs && window.Bachs.Checkout) {
        window.Bachs.Checkout.open({
          checkoutUrl: createdOrder.checkout_url,
          onEvent: (event) => {
            if (event.type === 'checkout.completed') {
              onSuccess(event.data);
            } else if (event.type === 'checkout.closed') {
              onClose();
            } else if (event.type === 'checkout.failed') {
              setIsProcessing(false);
              setFormError('Payment was not completed. Please try again.');
            }
          },
        });
      } else if (createdOrder.checkout_url) {
        window.location.href = createdOrder.checkout_url;
      } else {
        throw new Error('Unable to generate Bachs checkout session. Please try again.');
      }
    } catch (err) {
      console.error('Order creation failed:', err);
      const errorMsg =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        'We could not create your order right now. Please try again.';
      setFormError(errorMsg);
      setIsProcessing(false);
    }
  };

  if (cartItems.length === 0 && !isProcessing) {
    return (
      <main className="min-h-screen bg-[#FAF7EE] dark:bg-[#0D0D0D] text-gray-950 dark:text-[#FAFAFA] flex flex-col items-center justify-center p-6 transition-colors">
        <div className="w-full max-w-sm text-center">
          <div className="bg-white dark:bg-[#171717] p-8 rounded-3xl border-3 border-black dark:border-[#2E2E2E] shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#2A2A2A] flex flex-col items-center">
            <div className="w-16 h-16 bg-[#FFE600] border-2 border-black rounded-2xl flex items-center justify-center mb-4 text-black shadow-[3px_3px_0px_0px_#000]">
              <ShoppingBag size={28} className="stroke-[2.5]" />
            </div>
            <h1 className="font-display text-2xl font-black text-gray-950 dark:text-[#FAFAFA] mb-2">
              Your cart is empty
            </h1>
            <p className="text-sm text-gray-700 dark:text-[#A3A3A3] mb-6 font-medium">
              Looks like you haven&apos;t added any meals yet.
            </p>
            <button
              type="button"
              onClick={() => navigate('/vendors')}
              className="w-full px-7 py-3.5 bg-[#FA6131] hover:bg-[#ff7244] text-white rounded-xl font-display font-extrabold text-sm uppercase tracking-wide border-2 border-black shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] hover:translate-x-0.5 hover:translate-y-0.5 transition-all cursor-pointer"
            >
              Browse Food Vendors
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7EE] dark:bg-[#0D0D0D] text-gray-950 dark:text-[#FAFAFA] pb-10 transition-colors">
      {/* Header */}
      <header className="bg-[#FAF7EE]/95 dark:bg-[#0D0D0D]/95 backdrop-blur-md px-4 py-4 sticky top-0 z-10 flex items-center border-b-3 border-black dark:border-[#262626]">
        <div className="max-w-lg mx-auto w-full flex items-center">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="mr-3 p-2.5 min-w-[40px] min-h-[40px] flex items-center justify-center bg-white dark:bg-[#171717] border-2 border-black dark:border-[#333333] rounded-xl text-gray-950 dark:text-[#FAFAFA] shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#2A2A2A] transition-all cursor-pointer"
          >
            <ArrowLeft size={18} className="stroke-[2.5]" />
          </button>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-xl font-black tracking-tight text-gray-950 dark:text-[#FAFAFA]">
              Checkout
            </h1>
            <span className="px-2.5 py-0.5 bg-[#FFE600] text-black border-2 border-black text-xs font-display font-black rounded-md">
              {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
            </span>
          </div>
        </div>
      </header>

      <main className="p-4 max-w-lg mx-auto space-y-5 pt-5">
        {/* Global Inline Error Banner */}
        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 bg-red-50 dark:bg-[#261414] border-2 border-red-600/40 dark:border-red-500/40 text-red-800 dark:text-red-200 px-4 py-3.5 rounded-2xl text-sm font-semibold leading-snug"
          >
            <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
            <span>{formError}</span>
          </div>
        )}

        {/* Order Review */}
        <section className="bg-white dark:bg-[#171717] rounded-2xl border-2 border-black dark:border-[#2E2E2E] shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A] overflow-hidden">
          <div className="px-5 py-4 border-b-2 border-black/10 dark:border-[#262626] flex items-center justify-between">
            <h2 className="font-display font-black text-gray-950 dark:text-[#FAFAFA] flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#FA6131] rounded-full"></span>
              <span>Your Order</span>
            </h2>
            <span className="text-xs font-bold text-gray-600 dark:text-[#8A8A8A]">
              {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="p-3.5 space-y-3">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 bg-[#FAF7EE] dark:bg-[#111111] border-2 border-black/10 dark:border-[#262626] rounded-xl"
              >
                {item.image && (
                  <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 border border-black/20">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-bold text-gray-950 dark:text-[#FAFAFA] text-sm truncate">
                    {item.name}
                  </h3>
                  <p className="text-[#FA6131] font-display font-black text-base tabular-nums mt-0.5">
                    ₦{(item.price * item.quantity).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center bg-white dark:bg-[#171717] rounded-xl p-1 border-2 border-black/20 dark:border-[#333333]">
                  <button
                    type="button"
                    onClick={() => decrementQuantity(item.id)}
                    aria-label={item.quantity === 1 ? `Remove ${item.name}` : `Decrease ${item.name} quantity`}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-700 dark:text-[#E5E5E5] hover:bg-gray-100 dark:hover:bg-[#222222] transition-colors cursor-pointer"
                  >
                    {item.quantity === 1 ? <Trash2 size={14} className="text-red-500" /> : <Minus size={14} />}
                  </button>
                  <span className="w-8 text-center font-display font-black text-sm tabular-nums text-gray-950 dark:text-[#FAFAFA]">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => addToCart(item, item.vendorSlug, item.vendorName, item.vendorId)}
                    aria-label={`Increase ${item.name} quantity`}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-700 dark:text-[#E5E5E5] hover:bg-gray-100 dark:hover:bg-[#222222] transition-colors cursor-pointer"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Order Summary */}
        <section className="bg-white dark:bg-[#171717] rounded-2xl p-5 border-2 border-black dark:border-[#2E2E2E] shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A]">
          <h2 className="font-display font-black text-gray-950 dark:text-[#FAFAFA] mb-4 flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-[#25D366] rounded-full"></span>
            <span>Order Summary</span>
          </h2>

          <div className="space-y-2.5 text-sm font-medium">
            <div className="flex justify-between text-gray-700 dark:text-[#B5B5B5]">
              <span>Subtotal (Food)</span>
              <span className="tabular-nums font-bold">₦{cartTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-gray-700 dark:text-[#B5B5B5]">
              <span>Service Fee</span>
              <span className="tabular-nums font-bold">₦{CONVENIENCE_FEE.toLocaleString()}</span>
            </div>
            {orderType === 'delivery' && (
              <div className="flex justify-between text-gray-700 dark:text-[#B5B5B5]">
                <span>Delivery Fee</span>
                <span className="tabular-nums font-bold">₦{deliveryFee.toLocaleString()}</span>
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t-2 border-dashed border-black/15 dark:border-[#2E2E2E] flex justify-between items-center">
            <div>
              <span className="text-xs font-display font-bold uppercase tracking-wider text-gray-600 dark:text-[#8A8A8A]">
                Total to pay
              </span>
              <p className="font-display text-2xl font-black text-[#FA6131] tabular-nums tracking-tight">
                ₦{finalTotal.toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl border-2 border-black bg-[#BBF7D0] text-black flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
              <ShieldCheck size={24} className="stroke-[2.5]" />
            </div>
          </div>
        </section>

        {/* Order Type Toggle / Single Channel Banner */}
        {vendorInfo && vendorInfo.offers_delivery !== false && !vendorInfo.offers_pickup ? (
          <section className="bg-white dark:bg-[#171717] rounded-2xl p-4 border-2 border-black dark:border-[#2E2E2E] shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl border-2 border-black bg-[#2CD6EB] text-black flex items-center justify-center shrink-0">
                <Bike size={20} className="stroke-[2.5]" />
              </div>
              <div>
                <p className="font-display text-[11px] font-black uppercase tracking-wider text-[#FA6131]">
                  Delivery Only
                </p>
                <p className="font-display text-sm font-black text-gray-950 dark:text-[#FAFAFA]">
                  Delivered straight to your doorstep
                </p>
              </div>
            </div>
            <span className="text-xs font-display font-black px-2.5 py-1 rounded-md border-2 border-black bg-[#25D366] text-black shrink-0">
              Active
            </span>
          </section>
        ) : vendorInfo && vendorInfo.offers_delivery === false && vendorInfo.offers_pickup ? (
          <section className="bg-white dark:bg-[#171717] rounded-2xl p-4 border-2 border-black dark:border-[#2E2E2E] shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl border-2 border-black bg-[#FFE600] text-black flex items-center justify-center shrink-0">
                <ShoppingBag size={20} className="stroke-[2.5]" />
              </div>
              <div>
                <p className="font-display text-[11px] font-black uppercase tracking-wider text-[#FA6131]">
                  Store Pickup Only
                </p>
                <p className="font-display text-sm font-black text-gray-950 dark:text-[#FAFAFA]">
                  Collect in person at the kitchen
                </p>
              </div>
            </div>
            <span className="text-xs font-display font-black px-2.5 py-1 rounded-md border-2 border-black bg-[#FFE600] text-black shrink-0">
              Active
            </span>
          </section>
        ) : (
          <section className="bg-white dark:bg-[#171717] rounded-2xl p-5 border-2 border-black dark:border-[#2E2E2E] shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A]">
            <h2 className="font-display font-black text-gray-950 dark:text-[#FAFAFA] mb-3.5">
              How do you want your order?
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setOrderType('pickup');
                  setFieldErrors({});
                  setFormError(null);
                }}
                className={`py-3.5 px-4 rounded-xl font-display font-black text-sm transition-all flex items-center justify-center gap-2 border-2 cursor-pointer ${
                  orderType === 'pickup'
                    ? 'bg-[#FA6131] text-white border-black shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#FFE600]'
                    : 'bg-[#FAF7EE] dark:bg-[#111111] text-gray-800 dark:text-[#E5E5E5] border-black/25 dark:border-[#333333] hover:border-black'
                }`}
              >
                <ShoppingBag size={17} className="stroke-[2.5]" />
                <span>Pickup</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOrderType('delivery');
                  setFieldErrors({});
                  setFormError(null);
                }}
                className={`py-3.5 px-4 rounded-xl font-display font-black text-sm transition-all flex items-center justify-center gap-2 border-2 cursor-pointer ${
                  orderType === 'delivery'
                    ? 'bg-[#FA6131] text-white border-black shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#FFE600]'
                    : 'bg-[#FAF7EE] dark:bg-[#111111] text-gray-800 dark:text-[#E5E5E5] border-black/25 dark:border-[#333333] hover:border-black'
                }`}
              >
                <Bike size={17} className="stroke-[2.5]" />
                <span>Delivery</span>
              </button>
            </div>
          </section>
        )}

        {/* Contact & Delivery Form */}
        <form
          onSubmit={handlePayClick}
          noValidate
          className="bg-white dark:bg-[#171717] rounded-2xl p-5 border-2 border-black dark:border-[#2E2E2E] shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#2A2A2A] space-y-4"
        >
          <div className="flex items-center gap-2 pb-1">
            <MessageCircle className="text-[#128C7E] dark:text-[#25D366]" size={20} />
            <h2 className="font-display font-black text-gray-950 dark:text-[#FAFAFA]">
              Contact &amp; Delivery Details
            </h2>
          </div>

          <div>
            <label
              htmlFor="whatsapp"
              className="block font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] mb-1.5"
            >
              WhatsApp Number (for order alerts) <span className="text-[#FA6131]">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-display font-black text-gray-600 dark:text-[#8A8A8A]">
                +234
              </span>
              <input
                ref={whatsappRef}
                id="whatsapp"
                type="tel"
                inputMode="tel"
                placeholder="803 123 4567"
                aria-invalid={Boolean(fieldErrors.whatsappNumber)}
                value={whatsappNumber}
                onChange={(e) => {
                  setWhatsappNumber(e.target.value);
                  clearFieldError('whatsappNumber');
                }}
                className={`${getFieldClass(fieldErrors.whatsappNumber)} pl-14 pr-4`}
                required
              />
            </div>
            {fieldErrors.whatsappNumber && (
              <p className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
                {fieldErrors.whatsappNumber}
              </p>
            )}
          </div>

          {orderType === 'delivery' && (
            <>
              <div>
                <label
                  htmlFor="recipient-name"
                  className="block font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] mb-1.5"
                >
                  Recipient Name <span className="text-[#FA6131]">*</span>
                </label>
                <input
                  ref={customerNameRef}
                  id="recipient-name"
                  type="text"
                  placeholder="Enter full name"
                  aria-invalid={Boolean(fieldErrors.customerName)}
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    clearFieldError('customerName');
                  }}
                  className={`${getFieldClass(fieldErrors.customerName)} px-4`}
                  required
                />
                {fieldErrors.customerName && (
                  <p className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
                    {fieldErrors.customerName}
                  </p>
                )}
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label
                    htmlFor="recipient-phone"
                    className="font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5]"
                  >
                    Recipient Phone <span className="text-[#FA6131]">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomerPhone(whatsappNumber);
                      clearFieldError('customerPhone');
                    }}
                    className="text-xs font-display font-bold text-[#D94C20] dark:text-[#FA6131] hover:underline cursor-pointer"
                  >
                    Use WhatsApp No.
                  </button>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-display font-black text-gray-600 dark:text-[#8A8A8A]">
                    +234
                  </span>
                  <input
                    ref={customerPhoneRef}
                    id="recipient-phone"
                    type="tel"
                    inputMode="tel"
                    placeholder="803 123 4567"
                    aria-invalid={Boolean(fieldErrors.customerPhone)}
                    value={customerPhone}
                    onChange={(e) => {
                      setCustomerPhone(e.target.value);
                      clearFieldError('customerPhone');
                    }}
                    className={`${getFieldClass(fieldErrors.customerPhone)} pl-14 pr-4`}
                    required
                  />
                </div>
                {fieldErrors.customerPhone && (
                  <p className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
                    {fieldErrors.customerPhone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="delivery-area"
                  className="block font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] mb-1.5"
                >
                  Delivery Area <span className="text-[#FA6131]">*</span>
                </label>
                <select
                  ref={areaRef}
                  id="delivery-area"
                  value={selectedAreaId}
                  aria-invalid={Boolean(fieldErrors.selectedAreaId)}
                  onChange={handleAreaChange}
                  className={`${getFieldClass(fieldErrors.selectedAreaId)} px-4`}
                  required
                >
                  <option value="">Select delivery area...</option>
                  {deliveryAreas.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.name} (+₦{area.price.toLocaleString()})
                    </option>
                  ))}
                </select>
                {fieldErrors.selectedAreaId && (
                  <p className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
                    {fieldErrors.selectedAreaId}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="delivery-address"
                  className="block font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] mb-1.5"
                >
                  Delivery Address <span className="text-[#FA6131]">*</span>
                </label>
                <textarea
                  ref={addressRef}
                  id="delivery-address"
                  value={deliveryAddress}
                  aria-invalid={Boolean(fieldErrors.deliveryAddress)}
                  onChange={(e) => {
                    setDeliveryAddress(e.target.value);
                    clearFieldError('deliveryAddress');
                  }}
                  rows={3}
                  placeholder="Street address, estate, landmark, or building..."
                  className={`${getFieldClass(fieldErrors.deliveryAddress)} px-4 resize-none`}
                  required
                />
                {fieldErrors.deliveryAddress && (
                  <p className="mt-1 text-xs font-semibold text-red-600 dark:text-red-400">
                    {fieldErrors.deliveryAddress}
                  </p>
                )}
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="order-notes"
              className="block font-display text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-[#E5E5E5] mb-1.5"
            >
              Extra Notes / Cooking Instructions
            </label>
            <textarea
              id="order-notes"
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              rows={2}
              placeholder="Extra pepper, no onions, pack separately..."
              className={`${getFieldClass(false)} px-4 resize-none`}
            />
          </div>

          <button
            type="submit"
            disabled={isProcessing}
            className="w-full py-4 px-6 rounded-xl font-display font-extrabold text-base uppercase tracking-wide bg-[#FA6131] hover:bg-[#ff7244] text-white border-2 border-black shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#FFE600] hover:translate-x-0.5 hover:translate-y-0.5 active:translate-x-1 active:translate-y-1 active:shadow-none flex justify-center items-center gap-2 transition-all disabled:opacity-60 disabled:shadow-none cursor-pointer"
          >
            {isProcessing ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <ShieldCheck size={20} className="stroke-[2.5]" />
                <span>Pay ₦{finalTotal.toLocaleString()}</span>
              </>
            )}
          </button>

          <p className="text-xs text-center text-gray-600 dark:text-[#8A8A8A] font-medium flex items-center justify-center gap-1.5 pt-1">
            <ShieldCheck size={13} className="text-[#128C7E] dark:text-[#25D366]" />
            <span>Secured by Bachs</span>
          </p>
        </form>

        {/* Branding Footer */}
        <div className="pt-2 flex justify-center items-center w-full">
          <img
            src="/bukkaai-logo-dark.webp"
            alt="Powered by Bukka AI"
            width={24}
            height={24}
            className="h-6 w-auto opacity-70 dark:hidden"
          />
          <img
            src="/bukkaai-logo-light.webp"
            alt="Powered by Bukka AI"
            width={24}
            height={24}
            className="h-6 w-auto opacity-70 hidden dark:block"
          />
        </div>
      </main>
    </div>
  );
};

export default Checkout;
