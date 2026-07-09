import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUserProfileContext } from '../UserProfileContext';

const ProfileWidgetModal = ({ isOpen, onClose }) => {
  const { userProfile, updateUserProfile } = useUserProfileContext();
  const [formData, setFormData] = useState(userProfile);
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData(userProfile);
    }
  }, [isOpen, userProfile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('address.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        shippingAddress: { ...prev.shippingAddress, [field]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateUserProfile(formData);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
      onClose();
    }, 1500);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-zinc-950/60 backdrop-blur-sm z-[100]"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-zinc-950 border-l border-zinc-800 shadow-2xl z-[101] overflow-y-auto flex flex-col"
          >
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-900 sticky top-0 z-10">
              <h2 className="text-xl font-bold text-zinc-100">Your Profile</h2>
              <button onClick={onClose} className="text-zinc-400 hover:text-white transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 flex-grow flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-zinc-400">Full Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="bg-zinc-900 border border-zinc-800/50 rounded-lg px-4 py-2.5 text-zinc-100 focus:border-red-600 outline-none" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-zinc-400">Email Address</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className="bg-zinc-900 border border-zinc-800/50 rounded-lg px-4 py-2.5 text-zinc-100 focus:border-red-600 outline-none" />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-zinc-400">Phone</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="bg-zinc-900 border border-zinc-800/50 rounded-lg px-4 py-2.5 text-zinc-100 focus:border-red-600 outline-none" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-zinc-400">Age</label>
                  <input type="number" name="age" value={formData.age} onChange={handleChange} className="bg-zinc-900 border border-zinc-800/50 rounded-lg px-4 py-2.5 text-zinc-100 focus:border-red-600 outline-none" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-zinc-400">Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleChange} className="bg-zinc-900 border border-zinc-800/50 rounded-lg px-4 py-2.5 text-zinc-100 focus:border-red-600 outline-none">
                    <option value="">Select...</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-zinc-800">
                <h3 className="text-lg font-semibold text-zinc-100 mb-4">Shipping Address</h3>
                
                <div className="flex flex-col gap-1.5 mb-4">
                  <label className="text-sm font-medium text-zinc-400">Address Line</label>
                  <input type="text" name="address.addressLine" value={formData.shippingAddress.addressLine} onChange={handleChange} className="bg-zinc-900 border border-zinc-800/50 rounded-lg px-4 py-2.5 text-zinc-100 focus:border-red-600 outline-none" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-400">City</label>
                    <input type="text" name="address.city" value={formData.shippingAddress.city} onChange={handleChange} className="bg-zinc-900 border border-zinc-800/50 rounded-lg px-4 py-2.5 text-zinc-100 focus:border-red-600 outline-none" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-zinc-400">PIN Code</label>
                    <input type="text" name="address.pin" value={formData.shippingAddress.pin} onChange={handleChange} className="bg-zinc-900 border border-zinc-800/50 rounded-lg px-4 py-2.5 text-zinc-100 focus:border-red-600 outline-none" />
                  </div>
                </div>
              </div>

              <div className="mt-auto pt-6 pb-4">
                <button type="submit" className="w-full bg-red-700 hover:bg-red-800 text-white font-bold py-3 rounded-xl transition-colors relative overflow-hidden">
                  <AnimatePresence>
                    {showToast && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-green-600 flex items-center justify-center font-bold"
                      >
                        Profile Saved!
                      </motion.div>
                    )}
                  </AnimatePresence>
                  Save Profile
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ProfileWidgetModal;
