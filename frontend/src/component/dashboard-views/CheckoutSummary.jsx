import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const CheckoutSummary = ({ mockUser, mockSavedAddress, updateData }) => {
  const navigate = useNavigate();
  const [selectedOption, setSelectedOption] = useState('saved'); // 'saved' or 'new'

  const handleProceed = () => {
    if (selectedOption === 'saved') {
      // Use existing address and go straight to payment
      updateData({ 
        address: mockSavedAddress,
        name: mockUser.name,
        email: mockUser.email
      });
      navigate('/dashboard/checkout/payment');
    } else {
      // User wants a new address, clear current and redirect to address form
      updateData({ 
        address: null,
        name: mockUser.name,
        email: mockUser.email
      });
      navigate('/dashboard/checkout/addressform');
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800/50 rounded-2xl p-6 md:p-8 shadow-2xl">
      <div className="flex items-center gap-4 mb-6 text-sm font-medium">
        <span className="text-red-500">1. Summary</span>
        <span className="text-zinc-700">/</span>
        <span className="text-zinc-500">2. Confirmation</span>
      </div>
      
      <div className="flex flex-col gap-6">
        <div>
          <h3 className="text-2xl font-bold text-zinc-100 mb-2">Welcome Back, {mockUser.name.split(' ')[0]}!</h3>
          <p className="text-zinc-400 text-sm">We have your details saved to make checkout faster.</p>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/50 rounded-xl p-5">
          <p className="text-sm text-zinc-500 mb-1">Contact Email</p>
          <p className="text-zinc-100 font-medium">{mockUser.email}</p>
        </div>

        <div className="flex flex-col gap-4">
          <h4 className="text-lg font-semibold text-zinc-100">Shipping Address</h4>
          
          {/* Option 1: Saved Address */}
          <label className={`relative flex items-start gap-4 p-5 rounded-xl border cursor-pointer transition-all ${selectedOption === 'saved' ? 'border-red-600 bg-red-600/10' : 'border-zinc-800/50 bg-zinc-900/60 hover:border-zinc-700'}`}>
            <input 
              type="radio" 
              name="shippingOption" 
              value="saved"
              checked={selectedOption === 'saved'}
              onChange={() => setSelectedOption('saved')}
              className="mt-1 w-4 h-4 accent-red-600"
            />
            <div className="flex flex-col">
              <span className="font-medium text-zinc-100 block mb-1">Use Previous Stored Address</span>
              <span className="text-sm text-zinc-400 block">{mockSavedAddress.addressLine}</span>
              <span className="text-sm text-zinc-400 block">{mockSavedAddress.city}, PIN {mockSavedAddress.pin}</span>
            </div>
            {selectedOption === 'saved' && (
              <motion.div layoutId="outline" className="absolute inset-0 border-2 border-red-600 rounded-xl" initial={false} transition={{ type: "spring", bounce: 0.2, duration: 0.6 }} />
            )}
          </label>

          {/* Option 2: New Address */}
          <label className={`relative flex items-center gap-4 p-5 rounded-xl border cursor-pointer transition-all ${selectedOption === 'new' ? 'border-red-600 bg-red-600/10' : 'border-zinc-800/50 bg-zinc-900/60 hover:border-zinc-700'}`}>
            <input 
              type="radio" 
              name="shippingOption" 
              value="new"
              checked={selectedOption === 'new'}
              onChange={() => setSelectedOption('new')}
              className="w-4 h-4 accent-red-600"
            />
            <span className="font-medium text-zinc-100 block">Add New Address</span>
            {selectedOption === 'new' && (
              <motion.div layoutId="outline" className="absolute inset-0 border-2 border-red-600 rounded-xl" initial={false} transition={{ type: "spring", bounce: 0.2, duration: 0.6 }} />
            )}
          </label>
        </div>

        <div className="mt-4 pt-6 border-t border-zinc-800/50 flex justify-between items-center">
          <button type="button" onClick={() => navigate('/dashboard/cart')} className="text-zinc-400 hover:text-zinc-100 font-medium transition-colors">
            Return to Cart
          </button>
          <button onClick={handleProceed} className="bg-red-700 hover:bg-red-800 text-zinc-100 font-semibold py-3 px-8 rounded-xl transition-colors cursor-pointer shadow-lg">
            {selectedOption === 'saved' ? 'Place Order' : 'Enter Address'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutSummary;
