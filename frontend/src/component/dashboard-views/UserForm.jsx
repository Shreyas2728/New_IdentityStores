import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '@clerk/react';
import { useUserProfileContext } from '../../UserProfileContext';
import { useCheckoutContext } from './CheckoutController';
import { userSchema } from '../../../../backend/SchemaValidation/userValidation.js';

const UserForm = () => {
  console.log("Component Rendered - UserForm");
  const navigate = useNavigate();
  const { isLoaded, isSignedIn, user } = useUser();
  console.log("user", user)
  const { userProfile, updateUserProfile } = useUserProfileContext();
  const { orderData, updateData } = useCheckoutContext();

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone_number: '',
    date_of_birth: '',
    gender: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const initializedFromProfile = useRef(false);

  // Sync profile details if they load late
  useEffect(() => {
    if (userProfile && !initializedFromProfile.current) {
      initializedFromProfile.current = true;
      const nameParts = (userProfile.name || '').trim().split(/\s+/);
      const initialFirstName = nameParts[0] || '';
      const initialLastName = nameParts.slice(1).join(' ') || '';

      setFormData(prev => ({
        ...prev,
        first_name: prev.first_name || initialFirstName,
        last_name: prev.last_name || initialLastName,
        email: prev.email || userProfile.email || '',
        phone_number: prev.phone_number || userProfile.phone || '',
        date_of_birth: prev.date_of_birth || userProfile.dateOfBirth || '',
        gender: prev.gender || (["Male", "Female", "Other"].includes(userProfile.gender) ? userProfile.gender : ''),
      }));
    }
  }, [userProfile?.email, userProfile?.name]);

  const initializedFromClerk = useRef(false);

  // Pre-fill fields from Clerk if signed in
  useEffect(() => {
    if (isLoaded && isSignedIn && user && !initializedFromClerk.current) {
      initializedFromClerk.current = true;
      setFormData(prev => ({
        ...prev,
        first_name: prev.first_name || user.firstName || '',
        last_name: prev.last_name || user.lastName || '',
        email: prev.email || user.primaryEmailAddress?.emailAddress || '',
      }));
    }
  }, [isLoaded, isSignedIn, user?.id]);

  const calculateAge = (dobString) => {
    if (!dobString) return '';
    const birthDate = new Date(dobString);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age.toString();
  };

  const handleChange = (e) => {
    try {
      const { name, value } = e.target;
      setFormData(prev => ({ ...prev, [name]: value }));

      // Run dynamic single-field validation using shared backend rules
      const singleFieldSchema = userSchema.pick({ [name]: true });
      const result = singleFieldSchema.safeParse({ [name]: value });

      if (!result.success) {
        const errorMsg = result.error.flatten().fieldErrors[name]?.[0] || '';
        setErrors(prev => ({ ...prev, [name]: errorMsg }));
      } else {
        setErrors(prev => ({ ...prev, [name]: '' }));
      }
    } catch (error) {
      console.error("Zod Pick/Validation Crash on field:", e.target.name, error);
    }
  };

  const handleSubmit = async (e) => {
    if (e && typeof e.preventDefault === 'function') { e.preventDefault(); e.stopPropagation(); }

    try {
      const payload = {
        clerk_id: user?.id || `guest_${Math.random().toString(36).substr(2, 9)}`,
        first_name: formData.first_name,
        last_name: formData.last_name || "",
        email: formData.email,
        phone_number: formData.phone_number,
        date_of_birth: formData.date_of_birth,
        gender: formData.gender,
      };

      // Validate the entire payload using the shared backend Zod userSchema
      const validationResult = userSchema.safeParse(payload);

      if (!validationResult.success) {
        const formattedErrors = {};
        Object.entries(validationResult.error.flatten().fieldErrors).forEach(([key, val]) => {
          if (val && val.length > 0) {
            formattedErrors[key] = val[0];
          }
        });
        setErrors(formattedErrors);
        return;
      }

      setIsSubmitting(true);
      setErrors({});

      try {
        /* 
        // BACKEND INTEGRATION: Connect to your backend /createUser endpoint
        const response = await fetch('http://localhost:3000/createUser', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const result = await response.json();

        if (!response.ok) {
          if (result.errors) {
            const formattedBackendErrors = {};
            Object.entries(result.errors).forEach(([key, val]) => {
              formattedBackendErrors[key] = Array.isArray(val) ? val[0] : val;
            });
            setErrors(formattedBackendErrors);
          } else {
            alert(`Failed to save details: ${result.message || 'Validation failed on server'}`);
          }
          return;
        } */

        const result = { id: "123e4567-e89b-12d3-a456-426614174000" };
        console.log("User created / retrieved successfully:", result);

        // Save database UUID and info to local checkout context
        updateData({
          userID: result.id, // CRITICAL: This links the user UUID to the downstream address record!
          name: `${formData.first_name} ${formData.last_name}`.trim(),
          email: formData.email,
          phone: formData.phone_number,
        });

        // Save to global user profile with backwards-compatibility calculations
        updateUserProfile({
          id: result.id, // Save the database UUID globally!
          name: `${formData.first_name} ${formData.last_name}`.trim(),
          email: formData.email,
          phone: formData.phone_number,
          age: calculateAge(formData.date_of_birth),
          dateOfBirth: formData.date_of_birth,
          gender: formData.gender,
        });

        // Smart Navigation Post-UserForm (Strictly route to AddressForm)
        navigate('/dashboard/checkout/addressform');
      } catch (err) {
        console.error("Network or server error:", err);
        alert("Failed to connect to the backend server. Navigating to shipping step with local backup user.");

        // Fallback transition with mock UUID
        const fallbackId = "6d8c9b16-484c-4a68-befb-d7a66764a7f4";
        updateData({
          userID: fallbackId,
          name: `${formData.first_name} ${formData.last_name}`.trim(),
          email: formData.email,
          phone: formData.phone_number,
        });

        updateUserProfile({
          id: fallbackId,
          name: `${formData.first_name} ${formData.last_name}`.trim(),
          email: formData.email,
          phone: formData.phone_number,
          age: calculateAge(formData.date_of_birth),
          gender: formData.gender,
        });

        navigate('/dashboard/checkout/addressform');
      } finally {
        setIsSubmitting(false);
      }
    } catch (error) {
      console.error("Caught Crash:", error);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800/50 rounded-2xl p-6 md:p-8 shadow-2xl">
      <div className="flex items-center gap-4 mb-6 text-sm font-medium">
        <span className="text-red-500">1. Contact</span>
        <span className="text-zinc-700">/</span>
        <span className="text-zinc-500">2. Shipping</span>
        <span className="text-zinc-700">/</span>
        <span className="text-zinc-500">3. Confirmation</span>
      </div>

      <div onKeyDown={(e) => { if (e.key === 'Enter') handleSubmit(e); }} className="flex flex-col gap-5">
        <h3 className="text-2xl font-bold text-zinc-100 mb-2">Basic Details</h3>
        <p className="text-zinc-400 mb-4 text-sm">Please provide your contact information before proceeding.</p>

        {/* First Name & Last Name */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-zinc-400">First Name</label>
            <input
              type="text"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              className={`w-full bg-zinc-900 border ${errors.first_name ? 'border-red-500' : 'border-zinc-800/50'} rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
              placeholder="John"
            />
            {errors.first_name && <p className="text-red-500 text-xs">{errors.first_name}</p>}
          </div>

          {/* LastName */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-zinc-400">Last Name</label>
            <input
              type="text"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              className={`w-full bg-zinc-900 border ${errors.last_name ? 'border-red-500' : 'border-zinc-800/50'} rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
              placeholder="Doe"
            />
            {errors.last_name && <p className="text-red-500 text-xs">{errors.last_name}</p>}
          </div>
        </div>

        {/* Email Address */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-zinc-400">Email Address (Requires @gmail.com)</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`w-full bg-zinc-900 border ${errors.email ? 'border-red-500' : 'border-zinc-800/50'} rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
            placeholder="john@gmail.com"
          />
          {errors.email && <p className="text-red-500 text-xs">{errors.email}</p>}
        </div>

        {/* Phone Number */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-zinc-400">Phone Number</label>
          <input
            type="tel"
            name="phone_number"
            value={formData.phone_number}
            onChange={handleChange}
            className={`w-full bg-zinc-900 border ${errors.phone_number ? 'border-red-500' : 'border-zinc-800/50'} rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
            placeholder="e.g. 9876543210"
          />
          {errors.phone_number && <p className="text-red-500 text-xs">{errors.phone_number}</p>}
        </div>

        {/* Date of Birth & Gender */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-zinc-400">Date of Birth</label>
            <input
              type="date"
              name="date_of_birth"
              value={formData.date_of_birth}
              onChange={handleChange}
              className={`w-full bg-zinc-900 border ${errors.date_of_birth ? 'border-red-500' : 'border-zinc-800/50'} rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
            />
            {errors.date_of_birth && <p className="text-red-500 text-xs">{errors.date_of_birth}</p>}
          </div>

          {/* Gender */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-zinc-400">Gender</label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              className={`w-full bg-zinc-900 border ${errors.gender ? 'border-red-500' : 'border-zinc-800/50'} rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            {errors.gender && <p className="text-red-500 text-xs">{errors.gender}</p>}
          </div>
        </div>

        <div className="mt-4 pt-6 border-t border-zinc-800/50 flex flex-col-reverse md:flex-row justify-between items-center gap-4">
          <button type="button" onClick={() => navigate('/dashboard/cart')} className="w-full md:w-auto text-zinc-400 hover:text-zinc-100 font-medium transition-colors py-3">
            Cancel
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleSubmit(e); }}
            disabled={isSubmitting}
            className="w-full md:w-auto bg-red-700 hover:bg-red-800 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-100 font-semibold py-3 px-8 rounded-xl transition-all cursor-pointer shadow-lg"
          >
            {isSubmitting ? 'Saving...' : 'Continue to Shipping'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserForm;
