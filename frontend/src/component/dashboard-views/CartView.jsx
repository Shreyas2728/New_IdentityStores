import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../../AppContext';
import { useUserProfileContext } from '../../UserProfileContext';
const CartView = ({ setCurrentView }) => {
  const { cartItems, updateQuantity, removeFromCart, clearCart } = useAppContext();
  const { userProfile } = useUserProfileContext();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [amount, setamount] = useState(0);
  const handleProceedToCheckout = async () => {
    setIsSubmitting(true);
    try {
      // 1. Retrieve IDs with valid DB fallbacks for seamless flow in guest/dev mode
      const userId = userProfile?.id || "b47d840a-3017-49df-9e13-a5cf124e0a2c";
      const addressId = userProfile?.shippingAddress?.id || "b2de5988-e8c5-4972-b074-3b9d361b4a97";
      // 2. Prepare items payload (mapping to existing DB product UUIDs)
      const items = cartItems.map(item => ({
        product_id: item.product_id || "7de2ec96-c3c1-446e-8c7c-12e3c87a6306",
        quantity: item.quantity || 1,
        size: item.size || "M",
        color: item.color || "transparent",
        garment_style: item.garment || "half",
        design_image: item.designImage || "",
        custom_text: item.customText || "",
        customization_details: {
          scale: item.designScale || 100,
          rotate: item.designRotate || 0,
          opacity: item.designOpacity || 100,
          position: item.designPos || { x: 0, y: 0 }
        }
      }));
      const payload = {
        user_id: userId,
        address_id: addressId,
        items
      };
      console.log("Submitting order from CartView:", payload);
      const response = await fetch('http://localhost:3000/saveorders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      console.log("Full response", result);
      console.log("response recived from saveorder API:", result.order.total_amount)
      if (!response.ok) {
        throw new Error(result.message || "Failed to place order.");
      }
      const options = {
        key: "rzp_test_SvBUXjwZLnKihK", // Razorpay Public Key ID
        amount: Math.round(parseFloat(result.total_amount) * 100), // in paise (e.g. $29.99 * 100 = 2999)
        currency: "INR",
        name: "IdentityStores",
        description: "Custom Apparel Order",
        order_id: result.order.razorpay_order_id, // Order ID from backend
        handler: async function (response) {
          try {
            console.log("Razorpay payment success callback response:", response);
            // Verify payment on the backend
            const verifyRes = await fetch('http://localhost:3000/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                order_id: result.order.order_id,
                user_id: result.order.user_id,
                amount: result.order.total_amount
              })
            });
            const verifyResult = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(verifyResult.message || "Payment verification failed.");
            }
            alert("Order placed and payment verified successfully!");
            clearCart();
            setCurrentView('orders');
          } catch (err) {
            console.error("Payment verification failed:", err);
            alert(`Payment verification failed: ${err.message}`);
          }
        },
        prefill: {
          name: userProfile?.name || "",
          email: userProfile?.email || "",
          contact: userProfile?.phone || ""
        },
        theme: {
          color: "#5ad679ff" // Red theme
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Order submission failed:", err);
      alert(`Error submitting order: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };
  const calculateTotal = () => {
    return cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  };

  return (
    <div className="w-full max-w-[1200px] p-8 flex flex-col z-10 overflow-y-auto h-full">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white">Your Cart</h2>
        <button
          onClick={() => setCurrentView('home')}
          className="flex items-center gap-2 bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 text-white px-4 py-2 rounded-lg cursor-pointer text-sm transition-colors hover:bg-white/10"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          Back
        </button>
      </div>

      {cartItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-16 h-16 opacity-50 mb-4"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
          <p className="text-lg">Your cart is empty.</p>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8 w-full items-start pb-16">
          <div className="flex-grow w-full grid grid-cols-1 md:grid-cols-2 gap-6">
            {cartItems.map((item, idx) => (
              <div key={item.id || idx} className="group bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col sm:flex-row">
                <div className="w-full sm:w-[150px] h-[200px] sm:h-auto shrink-0 relative" style={{ backgroundColor: item.color !== 'transparent' ? item.color : '#f1f5f9' }}>
                  <img src={item.frontImage} alt="Custom Design" className="w-full h-full object-cover mix-blend-multiply" />
                  <div className="absolute inset-0 w-full h-full pointer-events-none">
                    <img src={item.designImage} className="w-full h-full object-cover" alt="Design overlay" />
                  </div>
                </div>
                <div className="p-5 flex flex-col justify-between w-full">
                  <div>
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="text-lg font-semibold text-white">Custom {item.garment.charAt(0).toUpperCase() + item.garment.slice(1)} ({item.size})</h3>
                      <button onClick={() => removeFromCart(item.id)} className="text-zinc-500 hover:text-red-500 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </div>
                    <p className="text-sm text-zinc-400 mb-4">Added {item.timestamp}</p>
                    <p className="font-bold text-red-500 text-lg">${((item.price || 29.99) * (item.quantity || 1)).toFixed(2)}</p>
                  </div>

                  <div className="flex items-center gap-4 mt-4">
                    <span className="text-sm text-zinc-400">Qty:</span>
                    <div className="flex items-center bg-black border border-zinc-800 rounded-lg overflow-hidden">
                      <button onClick={() => updateQuantity(item.id, -1)} className="px-3 py-1 hover:bg-zinc-800 text-white transition-colors">-</button>
                      <span className="px-4 py-1 font-medium text-white border-x border-zinc-800">{item.quantity || 1}</span>
                      <button onClick={() => updateQuantity(item.id, 1)} className="px-3 py-1 hover:bg-zinc-800 text-white transition-colors">+</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="w-full lg:w-[350px] shrink-0 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sticky top-0">
            <h3 className="text-xl font-bold text-white mb-6">Order Summary</h3>
            <div className="flex flex-col gap-3 mb-6">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal ({cartItems.length} items)</span>
                <span>${calculateTotal()}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Shipping</span>
                <span>Calculated at next step</span>
              </div>
              <div className="h-px w-full bg-zinc-800 my-2"></div>
              <div className="flex justify-between text-white font-bold text-xl">
                <span>Total</span>
                <span className="text-red-500">${calculateTotal()}</span>
              </div>
            </div>
            <button
              onClick={handleProceedToCheckout}
              disabled={isSubmitting}
              className="w-full block text-center bg-red-700 hover:bg-red-800 disabled:bg-zinc-800 disabled:text-zinc-500 text-white py-3 rounded-xl font-semibold transition-colors cursor-pointer shadow-lg"
            >
              {isSubmitting ? 'Processing Order...' : 'Proceed to Checkout'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartView;
