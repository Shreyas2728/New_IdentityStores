import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserProfileContext } from '../../UserProfileContext';
import { useCheckoutContext } from './CheckoutController';

const UserForm = () => {
  const navigate = useNavigate();
  const { userProfile, updateUserProfile } = useUserProfileContext();
  const { orderData, updateData } = useCheckoutContext();
  
  const [formData, setFormData] = useState({
    name: userProfile.name || '',
    email: userProfile.email || '',
    phone: userProfile.phone || '',
    age: userProfile.age || '',
    gender: userProfile.gender || ''
  });

  useEffect(() => {
    if (userProfile) {
      setFormData(prev => ({
        ...prev,
        name: userProfile.name || prev.name,
        email: userProfile.email || prev.email,
        phone: userProfile.phone || prev.phone,
        age: userProfile.age || prev.age,
        gender: userProfile.gender || prev.gender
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
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Update local wizard buffer
    updateData({ name: formData.name, email: formData.email, phone: formData.phone });
    
    // Update Universal Profile Context
    updateUserProfile({ name: formData.name, email: formData.email, phone: formData.phone, age: formData.age, gender: formData.gender });

    // -------------------------------------------------------------
    // BACKEND INTEGRATION: Creating a new User Record
    // const payload = { Name: formData.name, Email: formData.email, Phone: formData.phone, Age: formData.age, Gender: formData.gender };
    // const response = await fetch('http://localhost:5000/api/users', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(payload)
    // });
    // const result = await response.json();
    // // Store result.UserID if needed for Address creation
    // -------------------------------------------------------------

    // Smart Navigation Post-UserForm
    if (userProfile?.shippingAddress?.addressLine) {
      navigate('/dashboard/checkout/shipping-selection');
    } else {
      // First-time user must enter a new address
      navigate('/dashboard/checkout/addressform');
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8 shadow-2xl">
      <div className="flex items-center gap-4 mb-6 text-sm font-medium">
        <span className="text-red-500">1. Contact</span>
        <span className="text-zinc-700">/</span>
        <span className="text-zinc-500">2. Shipping</span>
        <span className="text-zinc-700">/</span>
        <span className="text-zinc-500">3. Confirmation</span>
      </div>
      
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <h3 className="text-2xl font-bold text-white mb-2">Basic Details</h3>
        <p className="text-zinc-400 mb-4 text-sm">Let's get your contact information before proceeding.</p>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-zinc-400">Full Name</label>
          <input 
            type="text" 
            name="name" 
            value={formData.name} 
            onChange={handleChange}
            className={`bg-black border ${errors.name ? 'border-red-500' : 'border-zinc-800'} rounded-xl px-4 py-3 text-white focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
            placeholder="John Doe"
          />
          {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-zinc-400">Email Address</label>
          <input 
            type="email" 
            name="email" 
            value={formData.email} 
            onChange={handleChange}
            className={`bg-black border ${errors.email ? 'border-red-500' : 'border-zinc-800'} rounded-xl px-4 py-3 text-white focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
            placeholder="john@example.com"
          />
          {errors.email && <p className="text-red-500 text-xs">{errors.email}</p>}
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-zinc-400">Phone Number</label>
          <input 
            type="tel" 
            name="phone" 
            value={formData.phone} 
            onChange={handleChange}
            className={`bg-black border ${errors.phone ? 'border-red-500' : 'border-zinc-800'} rounded-xl px-4 py-3 text-white focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
            placeholder="+1 (555) 000-0000"
          />
          {errors.phone && <p className="text-red-500 text-xs">{errors.phone}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-zinc-400">Age (Optional)</label>
            <input 
              type="number" 
              name="age" 
              value={formData.age} 
              onChange={handleChange}
              className={`bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
              placeholder="e.g. 25"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-zinc-400">Gender (Optional)</label>
            <select 
              name="gender" 
              value={formData.gender} 
              onChange={handleChange}
              className={`bg-black border border-zinc-800 rounded-xl px-4 py-3 text-white focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
        </div>

        <div className="mt-4 pt-6 border-t border-zinc-800 flex justify-between items-center">
          <button type="button" onClick={() => navigate('/dashboard/cart')} className="text-zinc-400 hover:text-white font-medium transition-colors">
            Cancel
          </button>
          <button type="submit" className="bg-red-700 hover:bg-red-800 text-white font-semibold py-3 px-8 rounded-xl transition-colors cursor-pointer shadow-lg">
            Continue to Shipping
          </button>
        </div>
      </form>
    </div>
  );
};

export default UserForm;
