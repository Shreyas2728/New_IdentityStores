import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUserProfileContext } from '../../UserProfileContext';

const ProfilePage = () => {
  const { userProfile, updateUserProfile } = useUserProfileContext();
  const [formData, setFormData] = useState({
    name: userProfile.name || '',
    email: userProfile.email || '',
    phone: userProfile.phone || '',
    age: userProfile.age || '',
    gender: userProfile.gender || '',
    shippingAddress: userProfile.shippingAddress || { addressLine: '', city: '', pin: '' }
  });
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setFormData(prev => ({
        ...prev,
        name: userProfile.name || prev.name,
        email: userProfile.email || prev.email,
        phone: userProfile.phone || prev.phone,
        age: userProfile.age || prev.age,
        gender: userProfile.gender || prev.gender,
        shippingAddress: userProfile.shippingAddress || prev.shippingAddress
      }));
    }
  }, [userProfile]);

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
    }, 2000);
  };

  return (
    <div className="w-full h-full max-w-[1200px] mx-auto p-8 flex flex-col z-10 overflow-y-auto relative">
      <div className="mb-8 flex flex-col gap-2 shrink-0">
        <h1 className="text-3xl font-bold text-white tracking-wider uppercase">User Settings</h1>
        <p className="text-zinc-400">Manage your profile details and shipping preferences.</p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8 shadow-2xl relative">
        <AnimatePresence>
          {showToast && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-4 right-4 bg-green-600 text-white font-bold px-4 py-2 rounded-lg shadow-lg"
            >
              Profile Successfully Saved!
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSave} className="flex flex-col gap-8">
          {/* Basic Info */}
          <div>
            <h3 className="text-xl font-bold text-white mb-4 border-b border-zinc-800 pb-2">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-zinc-400">Full Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-red-600 outline-none transition-colors" />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-zinc-400">Email Address</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className="bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-red-600 outline-none transition-colors" />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-zinc-400">Phone</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-red-600 outline-none transition-colors" />
              </div>

              <div className="flex gap-6">
                <div className="flex flex-col gap-2 flex-1">
                  <label className="text-sm font-medium text-zinc-400">Age</label>
                  <input type="number" name="age" value={formData.age} onChange={handleChange} className="bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-red-600 outline-none transition-colors" />
                </div>
                <div className="flex flex-col gap-2 flex-1">
                  <label className="text-sm font-medium text-zinc-400">Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleChange} className="bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-red-600 outline-none transition-colors">
                    <option value="">Select...</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Shipping Info */}
          <div>
            <h3 className="text-xl font-bold text-white mb-4 border-b border-zinc-800 pb-2">Default Shipping Address</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2 md:col-span-2">
                <label className="text-sm font-medium text-zinc-400">Address Line</label>
                <input type="text" name="address.addressLine" value={formData.shippingAddress.addressLine} onChange={handleChange} className="bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-red-600 outline-none transition-colors" />
              </div>
              
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-zinc-400">City</label>
                <input type="text" name="address.city" value={formData.shippingAddress.city} onChange={handleChange} className="bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-red-600 outline-none transition-colors" />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-zinc-400">PIN Code</label>
                <input type="text" name="address.pin" value={formData.shippingAddress.pin} onChange={handleChange} className="bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-red-600 outline-none transition-colors" />
              </div>
            </div>
          </div>

          <div className="mt-4 pt-6 border-t border-zinc-800 flex justify-end">
            <button type="submit" className="bg-red-700 hover:bg-red-800 text-white font-bold py-3 px-8 rounded-xl transition-colors shadow-lg">
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
