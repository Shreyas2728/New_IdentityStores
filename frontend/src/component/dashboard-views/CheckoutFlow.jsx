import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/react';
import { useNavigate } from 'react-router-dom';

const CheckoutFlow = ({ cartItems }) => {
  const { isLoaded, isSignedIn, user } = useUser();
  const navigate = useNavigate();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    useSavedAddress: false,
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  useEffect(() => {
    if (isLoaded && isSignedIn && user) {
      setFormData(prev => ({
        ...prev,
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.primaryEmailAddress?.emailAddress || '',
      }));
    }
  }, [isLoaded, isSignedIn, user]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' || type === 'radio' ? checked : value
    }));
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setCurrentStep(2);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const orderPayload = {
      user: formData,
      items: cartItems,
      clerkId: user?.id || 'guest',
    };
    
    console.log("FINAL ORDER PAYLOAD:", JSON.stringify(orderPayload, null, 2));
    
    try {
      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderPayload),
      });

      if (response.ok) {
        alert('Order placed successfully!');
        setOrderNumber(`ORD-${Math.floor(1000 + Math.random() * 9000)}`);
        setCurrentStep(3);
      } else {
        console.error("Order failed:", response.status);
      }
    } catch (error) {
      console.error("Order failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-[1000px] mx-auto p-8 flex flex-col z-10 overflow-y-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-zinc-100 mb-2">Checkout</h2>
        <div className="flex items-center gap-4 text-sm font-medium">
          <span className={`${currentStep >= 1 ? 'text-red-500' : 'text-zinc-500'}`}>1. Contact</span>
          <span className="text-zinc-700">/</span>
          <span className={`${currentStep >= 2 ? 'text-red-500' : 'text-zinc-500'}`}>2. Shipping</span>
          <span className="text-zinc-700">/</span>
          <span className={`${currentStep >= 3 ? 'text-red-500' : 'text-zinc-500'}`}>3. Confirmation</span>
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8 shadow-2xl">
        {currentStep === 1 && (
          <form onSubmit={handleContactSubmit} className="flex flex-col gap-5 animate-fade-in">
            <h3 className="text-xl font-bold text-zinc-100 mb-2">Contact Details</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-zinc-400">First Name</label>
                <input 
                  type="text" name="firstName" required
                  value={formData.firstName} onChange={handleInputChange}
                  className="bg-zinc-900 border border-zinc-800/50 rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all" 
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-zinc-400">Last Name</label>
                <input 
                  type="text" name="lastName" required
                  value={formData.lastName} onChange={handleInputChange}
                  className="bg-zinc-900 border border-zinc-800/50 rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all" 
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-zinc-400">Email Address</label>
                <input 
                  type="email" name="email" required
                  value={formData.email} onChange={handleInputChange}
                  className="bg-zinc-900 border border-zinc-800/50 rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all" 
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-zinc-400">Phone Number (Optional)</label>
                <input 
                  type="tel" name="phone"
                  value={formData.phone} onChange={handleInputChange}
                  className="bg-zinc-900 border border-zinc-800/50 rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all" 
                />
              </div>
            </div>
            
            <div className="mt-4 pt-6 border-t border-zinc-800 flex justify-between items-center">
              <button type="button" onClick={() => navigate('/dashboard/cart')} className="text-zinc-400 hover:text-zinc-100 font-medium transition-colors">Return to Cart</button>
              <div className="flex gap-4">
                {isSignedIn && (
                  <button type="button" onClick={() => setCurrentStep(2)} className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-semibold py-3 px-6 rounded-xl transition-colors cursor-pointer">
                    Skip to Shipping
                  </button>
                )}
                <button type="submit" className="bg-red-700 hover:bg-red-800 text-zinc-100 font-semibold py-3 px-8 rounded-xl transition-colors cursor-pointer shadow-lg">
                  Continue
                </button>
              </div>
            </div>
          </form>
        )}

        {currentStep === 2 && (
          <form onSubmit={handlePlaceOrder} className="flex flex-col gap-5 animate-fade-in">
            <h3 className="text-xl font-bold text-zinc-100 mb-2">Shipping Address</h3>
            
            <div className="flex gap-6 mb-4">
              <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                <input 
                  type="radio" name="useSavedAddress" 
                  checked={formData.useSavedAddress}
                  onChange={() => setFormData({...formData, useSavedAddress: true})}
                  className="accent-red-600 w-4 h-4"
                />
                Use Saved Address
              </label>
              <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                <input 
                  type="radio" name="useSavedAddress" 
                  checked={!formData.useSavedAddress}
                  onChange={() => setFormData({...formData, useSavedAddress: false})}
                  className="accent-red-600 w-4 h-4"
                />
                Enter New Address
              </label>
            </div>
            
            {!formData.useSavedAddress && (
              <>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-zinc-400">Street Address</label>
                  <input 
                    type="text" name="address" required
                    value={formData.address} onChange={handleInputChange}
                    className="bg-zinc-900 border border-zinc-800/50 rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all" 
                  />
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                  <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="text-sm font-medium text-zinc-400">City</label>
                    <input 
                      type="text" name="city" required
                      value={formData.city} onChange={handleInputChange}
                      className="bg-zinc-900 border border-zinc-800/50 rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all" 
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-zinc-400">State</label>
                    <input 
                      type="text" name="state" required
                      value={formData.state} onChange={handleInputChange}
                      className="bg-zinc-900 border border-zinc-800/50 rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all" 
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-zinc-400">ZIP</label>
                    <input 
                      type="text" name="zip" required
                      value={formData.zip} onChange={handleInputChange}
                      className="bg-zinc-900 border border-zinc-800/50 rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all" 
                    />
                  </div>
                </div>
              </>
            )}
            
            <div className="mt-4 pt-6 border-t border-zinc-800 flex justify-between items-center">
              <button type="button" onClick={() => setCurrentStep(1)} className="text-zinc-400 hover:text-zinc-100 font-medium transition-colors">Back</button>
              <button type="submit" disabled={isSubmitting} className="bg-red-700 hover:bg-red-800 text-zinc-100 font-semibold py-3 px-8 rounded-xl transition-colors cursor-pointer shadow-lg disabled:opacity-50">
                {isSubmitting ? 'Placing Order...' : 'Place Order'}
              </button>
            </div>
          </form>
        )}

        {currentStep === 3 && (
          <div className="text-center py-10 flex flex-col items-center animate-fade-in">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
              <svg viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-10 h-10"><polyline points="20 6 9 17 4 12"></polyline></svg>
            </div>
            <h3 className="text-3xl font-extrabold text-zinc-100 mb-2">Order Confirmed!</h3>
            <p className="text-zinc-400 text-lg mb-8 max-w-md">Thank you for your purchase. We'll send you an email with shipping updates soon.</p>
            
            <div className="bg-zinc-900/60 border border-zinc-800/50 rounded-xl p-6 w-full max-w-sm mb-8">
              <p className="text-sm text-zinc-400 uppercase tracking-widest mb-1">Order Number</p>
              <p className="font-mono text-xl font-bold text-red-500">{orderNumber}</p>
            </div>
            
            <button onClick={() => navigate('/dashboard')} className="bg-red-700 hover:bg-red-800 text-zinc-100 font-semibold py-3 px-10 rounded-xl transition-colors cursor-pointer shadow-lg">
              Return to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutFlow;
