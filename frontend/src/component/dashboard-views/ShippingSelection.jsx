import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAppContext } from '../../AppContext';
import { useUserContext } from '../../UserContext';
import { useCheckoutContext } from './CheckoutController';

const ShippingSelection = () => {
  const navigate = useNavigate();
  const { mockUser, mockSavedAddress } = useUserContext();
  const { updateData } = useCheckoutContext();
  
  // Default to Option A if a saved address exists, otherwise Option B
  const [selectedOption, setSelectedOption] = useState(mockSavedAddress ? 'saved' : 'new');

  const handleProceed = () => {
    if (selectedOption === 'saved' && mockSavedAddress) {
      updateData({ 
        address: mockSavedAddress,
        name: mockUser.name,
        email: mockUser.email
      });
      // Option A -> Maps('/payment')
      navigate('/dashboard/checkout/payment');
    } else {
      // Option B -> Maps('/addressform')
      navigate('/dashboard/checkout/addressform');
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8 shadow-2xl">
      <div className="flex items-center gap-4 mb-6 text-sm font-medium">
        <span className="text-red-500">1. Shipping</span>
        <span className="text-zinc-700">/</span>
        <span className="text-zinc-500">2. Payment</span>
      </div>
      
      <div className="flex flex-col gap-6">
        <div>
          <h3 className="text-2xl font-bold text-white mb-2">Shipping Details</h3>
          <p className="text-zinc-400 text-sm">Where should we deliver your order?</p>
        </div>

        <div className="flex flex-col gap-4">
          {mockSavedAddress && (
            <label className={`relative flex items-start gap-4 p-5 rounded-xl border cursor-pointer transition-all ${selectedOption === 'saved' ? 'border-red-600 bg-red-600/10' : 'border-zinc-800 bg-black/50 hover:border-zinc-700'}`}>
              <input 
                type="radio" 
                name="shippingOption" 
                value="saved"
                checked={selectedOption === 'saved'}
                onChange={() => setSelectedOption('saved')}
                className="mt-1 w-4 h-4 accent-red-600 cursor-pointer"
              />
              <div className="flex flex-col">
                <span className="font-semibold text-white block mb-1">Use Saved Address</span>
                <span className="text-sm text-zinc-400 block">{mockSavedAddress.addressLine}, {mockSavedAddress.city}, {mockSavedAddress.pin}</span>
              </div>
              {selectedOption === 'saved' && (
                <motion.div layoutId="outline" className="absolute inset-0 border-2 border-red-600 rounded-xl" initial={false} transition={{ type: "spring", bounce: 0.2, duration: 0.6 }} />
              )}
            </label>
          )}

          <label className={`relative flex items-center gap-4 p-5 rounded-xl border cursor-pointer transition-all ${selectedOption === 'new' ? 'border-red-600 bg-red-600/10' : 'border-zinc-800 bg-black/50 hover:border-zinc-700'}`}>
            <input 
              type="radio" 
              name="shippingOption" 
              value="new"
              checked={selectedOption === 'new'}
              onChange={() => setSelectedOption('new')}
              className="w-4 h-4 accent-red-600 cursor-pointer"
            />
            <span className="font-semibold text-white block">Add New Address</span>
            {selectedOption === 'new' && (
              <motion.div layoutId="outline" className="absolute inset-0 border-2 border-red-600 rounded-xl" initial={false} transition={{ type: "spring", bounce: 0.2, duration: 0.6 }} />
            )}
          </label>
        </div>

        <div className="mt-4 pt-6 border-t border-zinc-800 flex justify-between items-center">
          <button type="button" onClick={() => navigate('/dashboard/cart')} className="text-zinc-400 hover:text-white font-medium transition-colors">
            Return to Cart
          </button>
          <button onClick={handleProceed} className="bg-red-700 hover:bg-red-800 text-white font-semibold py-3 px-8 rounded-xl transition-colors cursor-pointer shadow-lg">
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShippingSelection;
