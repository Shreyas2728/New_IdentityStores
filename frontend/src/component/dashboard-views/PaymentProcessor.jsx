import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../AppContext';
import { useUserContext } from '../../UserContext';
import { useCheckoutContext } from './CheckoutController';
import { useUserProfileContext } from '../../UserProfileContext';
import { authenicatedFetch } from '../../../utils/api'
import { getToken } from '@clerk/react';
const PaymentProcessor = () => {
  const navigate = useNavigate();
  const { cartItems, clearCart } = useAppContext();
  const { mockUser, mockSavedAddress } = useUserContext();
  const { userProfile } = useUserProfileContext();
  const { orderData } = useCheckoutContext();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = async () => {
    setIsProcessing(true);

    try {
      const userId = userProfile?.id || "b47d840a-3017-49df-9e13-a5cf124e0a2c";
      const addressId = userProfile?.shippingAddress?.id || "b2de5988-e8c5-4972-b074-3b9d361b4a97";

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

      console.log("Submitting order from PaymentProcessor:", payload);

      const response = await fetch('http://localhost:3000/saveorders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Failed to place order.");
      }

      const options = {
        key: "rzp_test_SvBUXjwZLnKihK",
        amount: Math.round(cartItems.reduce((total, item) => total + ((item.price || 29.99) * (item.quantity || 1)), 0) * 100),
        currency: "INR",
        name: "IdentityStores",
        description: "Custom Apparel Order",
        order_id: result.order.razorpay_order_id,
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
            try {
              await authenicatedFetch(
                'http://localhost:3000/clearCart',
                {
                  method: 'DELETE',
                  headers: {
                    'Content-Type': 'application/json'
                  }
                },
                getToken
              )
              console.log("Cart cleared successfully");
            } catch (error) {
              console.error("Failed to delete the items from cart", error);
            }
            navigate('/dashboard/orders');
          } catch (err) {
            console.error("Payment verification failed:", err);
            alert(`Payment verification failed: ${err.message}`);
          }
        },
        prefill: {
          name: userProfile?.name || mockUser?.name || "",
          email: userProfile?.email || mockUser?.email || "",
          contact: userProfile?.phone || mockUser?.phone || ""
        },
        theme: {
          color: "#43c062ff"
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error("Payment Error:", error);
      alert(`Error submitting order: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl flex flex-col items-center justify-center min-h-[400px] text-center">
      <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
        <svg viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-12 h-12">
          <rect x="2" y="5" width="20" height="14" rx="2"></rect>
          <line x1="2" y1="10" x2="22" y2="10"></line>
        </svg>
      </div>
      <h3 className="text-3xl font-extrabold text-white mb-2">Final Step</h3>
      <p className="text-zinc-400 text-lg mb-8 max-w-md">
        Review your details and complete the payment to place your order.
      </p>

      <div className="bg-black/50 border border-zinc-800 rounded-xl p-6 w-full max-w-sm mb-8">
        <p className="text-sm text-zinc-400 uppercase tracking-widest mb-1">Total Amount Due</p>
        <p className="font-mono text-3xl font-bold text-white">
          ${cartItems.reduce((total, item) => total + ((item.price || 29.99) * (item.quantity || 1)), 0).toFixed(2)}
        </p>
      </div>

      <button
        onClick={handlePayment}
        disabled={isProcessing}
        className="w-full max-w-sm bg-red-700 hover:bg-red-800 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-semibold py-4 px-10 rounded-xl transition-colors cursor-pointer shadow-lg flex justify-center items-center gap-3"
      >
        {isProcessing ? (
          <>
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing Payment...
          </>
        ) : (
          'Pay Now'
        )}
      </button>
    </div>
  );
};

export default PaymentProcessor;
