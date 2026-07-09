import React, { useState } from 'react';
import { useAppContext } from '../../AppContext';
import { useUserContext } from '../../UserContext';

const ProfileView = ({ setCurrentView }) => {
  const { mockUser, mockSavedAddress, updateProfile } = useUserContext();
  
  const [formData, setFormData] = useState({
    name: mockUser.name || 'Identity User',
    email: mockUser.email || 'user@identitystores.com',
    phone: mockUser.phone || '+1 (555) 123-4567',
    addressText: mockSavedAddress 
      ? `${mockSavedAddress.addressLine}\n${mockSavedAddress.city}\n${mockSavedAddress.pin}`
      : '123 Identity Street\nFashion District\nNY 10001'
  });
  const [isSaved, setIsSaved] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setIsSaved(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Naively parse the textarea into relational DB fields
    const lines = formData.addressText.split('\n').filter(line => line.trim() !== '');
    const addressData = {
      addressLine: lines[0] || '123 Identity Street',
      city: lines[1] || 'New York',
      pin: lines[2] || '10001',
      addressID: "ADDR_" + Math.random().toString(36).substr(2, 9)
    };

    updateProfile({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      address: addressData
    });
    
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const avatarUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.name)}&background=8b5cf6&color=fff&rounded=true`;

  return (
    <div className="w-full h-full max-w-[1200px] p-8 flex flex-col z-10 overflow-y-auto">
      <div className="mb-8 flex items-center gap-4 shrink-0">
        <button 
          onClick={() => setCurrentView('home')} 
          className="text-zinc-400 hover:text-zinc-100 transition-colors bg-zinc-900 hover:bg-zinc-800 p-2 rounded-full border border-zinc-800/50 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-black"
          aria-label="Go back"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        </button>
        <h2 className="text-3xl font-bold text-zinc-100">Your Profile</h2>
      </div>
      <div className="bg-zinc-900 border border-zinc-800/50 rounded-xl p-8 max-w-2xl">
        <div className="flex items-center gap-6 mb-8 pb-8 border-b border-zinc-800/50">
          <img src={avatarUrl} alt="Avatar" className="w-24 h-24 rounded-full border-4 border-zinc-800/50" />
          <div>
            <button className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 px-4 py-2 rounded-lg text-sm font-medium transition-colors">Change Avatar</button>
          </div>
        </div>
        <form className="flex flex-col gap-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-zinc-400">Full Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} className="bg-zinc-900 border border-zinc-800/50 rounded-lg px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-zinc-400">Email Address</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} className="bg-zinc-900 border border-zinc-800/50 rounded-lg px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all" />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-zinc-400">Phone Number</label>
              <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="bg-zinc-900 border border-zinc-800/50 rounded-lg px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all" />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-zinc-400">Shipping Address (Line, City, PIN)</label>
            <textarea rows="3" name="addressText" value={formData.addressText} onChange={handleChange} className="bg-zinc-900 border border-zinc-800/50 rounded-lg px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none resize-none transition-all"></textarea>
          </div>
          <div className="flex items-center gap-4 mt-4">
            <button type="submit" className="bg-red-700 hover:bg-red-800 text-zinc-100 font-medium py-3 px-6 rounded-xl transition-colors cursor-pointer">Save Profile Settings</button>
            {isSaved && <span className="text-green-500 font-medium animate-fade-in flex items-center gap-2"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg> Saved Successfully!</span>}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileView;
