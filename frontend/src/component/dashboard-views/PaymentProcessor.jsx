import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../AppContext';
import { useUserContext } from '../../UserContext';
import { useCheckoutContext } from './CheckoutController';

const PaymentProcessor = () => {
  const navigate = useNavigate();
  const { cartItems, clearCart } = useAppContext();
  const { mockUser, mockSavedAddress } = useUserContext();
  const { orderData } = useCheckoutContext();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = async () => {
    setIsProcessing(true);

    try {
      // Calculate total amount from quantities
      const totalAmount = cartItems.reduce((total, item) => total + ((item.price || 29.99) * (item.quantity || 1)), 0);

      // Create the relational payload aligned with DB schema
      const payload = {
        UserID: mockUser.userID || "GUEST_" + Math.random().toString(36).substr(2, 9),
        Name: orderData.name || mockUser.name,
        Email: orderData.email || mockUser.email,
        AddressID: orderData.address?.id || mockSavedAddress?.addressID || "ADDR_NEW",
        AddressLine: orderData.address?.addressLine || mockSavedAddress?.addressLine,
        City: orderData.address?.city || mockSavedAddress?.city,
        PIN: orderData.address?.pin || mockSavedAddress?.pin,
        TotalAmount: parseFloat(totalAmount.toFixed(2)),
        OrderItems: cartItems.map(item => ({
          ProductID: item.id,
          Quantity: item.quantity || 1,
          Price: item.price || 29.99
        }))
      };

      console.log("FINAL RELATIONAL ORDER PAYLOAD:", JSON.stringify(payload, null, 2));

      // -------------------------------------------------------------
      // BACKEND INTEGRATION: Finalize Order
      // const response = await fetch('http://localhost:5000/api/orders', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(payload)
      // });
      // if (!response.ok) throw new Error("Payment failed");
      // const data = await response.json();
      // -------------------------------------------------------------

      // Simulate a 2-second network request to the backend
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      clearCart(); // Empty global cart state after success
      setIsProcessing(false);
      
      // Navigate to success page
      navigate('/dashboard/orders');
    } catch (error) {
      console.error("Payment Error:", error);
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
