import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../AppContext';
import { useUserContext } from '../../UserContext';
import { useCheckoutContext } from './CheckoutController';

const Payment = () => {
  const navigate = useNavigate();
  const { cartItems, clearCart } = useAppContext();
  const { mockUser, mockSavedAddress } = useUserContext();
  const { orderData } = useCheckoutContext();
  const [isProcessing, setIsProcessing] = useState(true);
  const [orderId, setOrderId] = useState(null);

  useEffect(() => {
    const processOrder = async () => {
      // Calculate total amount from quantities
      const totalAmount = cartItems.reduce((total, item) => total + ((item.price || 29.99) * (item.quantity || 1)), 0);

      // Create the relational payload aligned with DB schema
      const payload = {
        // Users Table Map
        UserID: mockUser.userID || "GUEST_" + Math.random().toString(36).substr(2, 9),
        Name: orderData.name || mockUser.name,
        Email: orderData.email || mockUser.email,
        
        // Addresses Table Map
        AddressID: orderData.address?.id || mockSavedAddress?.addressID || "ADDR_" + Math.random().toString(36).substr(2, 9),
        AddressLine: orderData.address?.addressLine || mockSavedAddress?.addressLine,
        City: orderData.address?.city || mockSavedAddress?.city,
        PIN: orderData.address?.pin || mockSavedAddress?.pin,

        // Orders Table Map
        TotalAmount: parseFloat(totalAmount.toFixed(2)),

        // OrderItems Table Map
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
      // const data = await response.json();
      // setOrderId(data.OrderID);
      // -------------------------------------------------------------

      // Simulate network delay
      setTimeout(() => {
        setOrderId(`ORD-${Math.floor(1000 + Math.random() * 9000)}`);
        clearCart(); // Empty global cart state after success
        setIsProcessing(false);
      }, 2000);
    };

    if (isProcessing) {
      processOrder();
    }
  }, [cartItems, mockUser, orderData, mockSavedAddress, clearCart, isProcessing]);

  return (
    <div className="bg-zinc-900 border border-zinc-800/50 rounded-2xl p-8 shadow-2xl flex flex-col items-center justify-center min-h-[400px] text-center">
      {isProcessing ? (
        <div className="flex flex-col items-center gap-6 animate-pulse">
          <div className="w-16 h-16 border-4 border-zinc-700 border-t-red-600 rounded-full animate-spin"></div>
          <h3 className="text-2xl font-bold text-zinc-100">Processing Payment...</h3>
          <p className="text-zinc-400">Please do not close this window.</p>
        </div>
      ) : (
        <div className="flex flex-col items-center animate-fade-in">
          <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
            <svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-12 h-12">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <h3 className="text-3xl font-extrabold text-zinc-100 mb-2">Order Confirmed!</h3>
          <p className="text-zinc-400 text-lg mb-8 max-w-md">
            Thank you, {(orderData.name || mockUser.name).split(' ')[0]}! Your order has been placed successfully.
          </p>
          
          <div className="bg-zinc-900/60 border border-zinc-800/50 rounded-xl p-6 w-full max-w-sm mb-8">
            <p className="text-sm text-zinc-400 uppercase tracking-widest mb-1">Order Number</p>
            <p className="font-mono text-2xl font-bold text-red-500">{orderId}</p>
          </div>
          
          <button 
            onClick={() => navigate('/dashboard/orders')} 
            className="bg-red-700 hover:bg-red-800 text-zinc-100 font-semibold py-3 px-10 rounded-xl transition-colors cursor-pointer shadow-lg"
          >
            View My Orders
          </button>
        </div>
      )}
    </div>
  );
};

export default Payment;
