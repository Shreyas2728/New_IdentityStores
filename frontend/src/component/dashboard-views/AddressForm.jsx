import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserProfileContext } from '../../UserProfileContext';
import { useCheckoutContext } from './CheckoutController';

const AddressForm = () => {
  const navigate = useNavigate();
  const { userProfile, updateUserProfile } = useUserProfileContext();
  const { orderData, updateData } = useCheckoutContext();

  const [formData, setFormData] = useState({
    addressLine: userProfile?.shippingAddress?.addressLine || '',
    city: userProfile?.shippingAddress?.city || '',
    pin: userProfile?.shippingAddress?.pin || ''
  });

  useEffect(() => {
    if (userProfile?.shippingAddress) {
      setFormData(prev => ({
        ...prev,
        addressLine: userProfile.shippingAddress.addressLine || prev.addressLine,
        city: userProfile.shippingAddress.city || prev.city,
        pin: userProfile.shippingAddress.pin || prev.pin
      }));
    }
  }, [userProfile]);
  
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) {
      setErrors(prev => ({ ...prev, [e.target.name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!formData.addressLine.trim()) newErrors.addressLine = 'Address is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.pin.trim()) newErrors.pin = 'PIN code is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const newAddress = {
      id: "NEW_" + Math.random().toString(36).substr(2, 9),
      ...formData
    };

    // Update local wizard buffer
    updateData({ address: newAddress });

    // Update Universal Profile Context
    updateUserProfile({ shippingAddress: formData });

    // -------------------------------------------------------------
    // BACKEND INTEGRATION: Creating a new Address Record
    // const payload = { 
    //   UserID: orderData.userID || mockUser.userID, // Need User ID mapping
    //   AddressLine: formData.addressLine, 
    //   City: formData.city, 
    //   PIN: formData.pin 
    // };
    // const response = await fetch('http://localhost:5000/api/addresses', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(payload)
    // });
    // const result = await response.json();
    // -------------------------------------------------------------

    // Navigate to payment
    navigate('/dashboard/checkout/payment');
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8 shadow-2xl">
      <div className="flex items-center gap-4 mb-6 text-sm font-medium">
        <span className="text-red-500">1. Contact</span>
        <span className="text-zinc-700">/</span>
        <span className="text-red-500">2. Shipping</span>
        <span className="text-zinc-700">/</span>
        <span className="text-zinc-500">3. Confirmation</span>
      </div>
      
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <h3 className="text-2xl font-bold text-white mb-2">Shipping Details</h3>
        <p className="text-zinc-400 mb-4 text-sm">Where should we send your order?</p>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-zinc-400">Street Address</label>
          <input 
            type="text" 
            name="addressLine" 
            value={formData.addressLine} 
            onChange={handleChange}
            className={`bg-black border ${errors.addressLine ? 'border-red-500' : 'border-zinc-800'} rounded-xl px-4 py-3 text-white focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
            placeholder="123 Main St, Apt 4B"
          />
          {errors.addressLine && <p className="text-red-500 text-xs">{errors.addressLine}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-zinc-400">City</label>
            <input 
              type="text" 
              name="city" 
              value={formData.city} 
              onChange={handleChange}
              className={`bg-black border ${errors.city ? 'border-red-500' : 'border-zinc-800'} rounded-xl px-4 py-3 text-white focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
              placeholder="New York"
            />
            {errors.city && <p className="text-red-500 text-xs">{errors.city}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-zinc-400">PIN / ZIP Code</label>
            <input 
              type="text" 
              name="pin" 
              value={formData.pin} 
              onChange={handleChange}
              className={`bg-black border ${errors.pin ? 'border-red-500' : 'border-zinc-800'} rounded-xl px-4 py-3 text-white focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
              placeholder="10001"
            />
            {errors.pin && <p className="text-red-500 text-xs">{errors.pin}</p>}
          </div>
        </div>

        <div className="mt-4 pt-6 border-t border-zinc-800 flex justify-between items-center">
          <button type="button" onClick={() => navigate(-1)} className="text-zinc-400 hover:text-white font-medium transition-colors">
            Back
          </button>
          <button type="submit" className="bg-red-700 hover:bg-red-800 text-white font-semibold py-3 px-8 rounded-xl transition-colors cursor-pointer shadow-lg">
            Continue to Payment
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddressForm;
