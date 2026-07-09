import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserProfileContext } from '../../UserProfileContext';
import { useCheckoutContext } from './CheckoutController';
import { addressValidate } from '../../../../backend/SchemaValidation/addressvalidation.js';

const AddressForm = () => {
  console.log("AddressForm Rendered");
  const navigate = useNavigate();
  const { userProfile, updateUserProfile } = useUserProfileContext();
  const { orderData, updateData } = useCheckoutContext();

  const [formData, setFormData] = useState({
    recipient_name: orderData.name || userProfile?.name || '',
    recipient_phone: orderData.phone || userProfile?.phone || '',
    address_line1: userProfile?.shippingAddress?.addressLine || '',
    address_line2: userProfile?.shippingAddress?.addressLine2 || '',
    city: userProfile?.shippingAddress?.city || '',
    state: userProfile?.shippingAddress?.state || '',
    postal_code: userProfile?.shippingAddress?.pin || '',
    country: userProfile?.shippingAddress?.country || 'India',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const initializedFromProfile = useRef(false);

  // Sync profile data dynamically if it loads late
  useEffect(() => {
    if (userProfile && !initializedFromProfile.current) {
      initializedFromProfile.current = true;
      setFormData(prev => ({
        ...prev,
        recipient_name: prev.recipient_name || userProfile.name || '',
        recipient_phone: prev.recipient_phone || userProfile.phone || '',
        address_line1: prev.address_line1 || userProfile.shippingAddress?.addressLine || '',
        address_line2: prev.address_line2 || userProfile.shippingAddress?.addressLine2 || '',
        city: prev.city || userProfile.shippingAddress?.city || '',
        state: prev.state || userProfile.shippingAddress?.state || '',
        postal_code: prev.postal_code || userProfile.shippingAddress?.pin || '',
      }));
    }
  }, [userProfile]);

  const handleChange = (e) => {
    try {
      const { name, value } = e.target;
      console.log(name, value)
      setFormData(prev => ({ ...prev, [name]: value }));

      // Run dynamic single-field validation using the backend Zod rules
      const singleFieldSchema = addressValidate.pick({ [name]: true });
      const result = singleFieldSchema.safeParse({ [name]: value });

      if (!result.success) {
        const errorMsg = result.error.flatten().fieldErrors[name]?.[0] || '';
        setErrors(prev => ({ ...prev, [name]: errorMsg }));
      } else {
        setErrors(prev => ({ ...prev, [name]: '' }));
      }
    } catch (err) {
      console.error("Zod Pick Crash on field:", e.target.name, err);
    }
  };

  const handleSubmit = async (e) => {
    if (e && typeof e.preventDefault === 'function') { e.preventDefault(); e.stopPropagation(); }

    try {
      const payload = {
        user_id: userProfile.id || orderData.userID || "6d8c9b16-484c-4a68-befb-d7a66764a7f4", // Retrieve database UUID from global userProfile first!
        recipient_name: formData.recipient_name,
        recipient_phone: formData.recipient_phone.replace(/[^\d+]/g, ''), // Clean digits only
        address_line1: formData.address_line1,
        address_line2: formData.address_line2 || "",
        city: formData.city,
        state: formData.state,
        postal_code: formData.postal_code,
        country: formData.country,
        address_type: "Home",
        is_default_shipping: true,
        is_default_billing: true,
      };

      // Validate the entire payload using the shared backend Zod schema
      const validationResult = addressValidate.safeParse(payload);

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
        // BACKEND INTEGRATION: Connect to your backend /saveAddress endpoint
        /*const response = await fetch('http://localhost:3000/saveAddress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const result = await response.json();

        if (!response.ok) {
          if (result.errors) {
            // If backend returns detailed validation errors, display them
            const formattedBackendErrors = {};
            Object.entries(result.errors).forEach(([key, val]) => {
              formattedBackendErrors[key] = Array.isArray(val) ? val[0] : val;
            });
            setErrors(formattedBackendErrors);
          } else {
            alert(`Failed to save address: ${result.message || 'Validation failed on server'}`);
          }
          return;
        } */
        const result = {
          address: { id: "mock_address_uuid_456" },
          message: "Mock success"
        };
        console.log("Address saved successfully:", result);

        // Save to local wizard context and userProfile (mapping back to original schema for compatibility)
        updateData({
          address: {
            id: result.address?.id || "NEW_" + Math.random().toString(36).substr(2, 9),
            addressLine: formData.address_line1,
            addressLine2: formData.address_line2,
            city: formData.city,
            pin: formData.postal_code,
          },
        });

        updateUserProfile({
          shippingAddress: {
            addressLine: formData.address_line1,
            addressLine2: formData.address_line2,
            city: formData.city,
            pin: formData.postal_code,
            state: formData.state,
            country: formData.country,
          },
        });

        // Navigate to payment
        navigate('/dashboard/checkout/payment');
      } catch (err) {
        console.error("Network or server error:", err);
        alert("Failed to connect to the backend server. Navigating to checkout with local backup.");

        // Fallback transition
        updateData({
          address: {
            id: "BACKUP_" + Math.random().toString(36).substr(2, 9),
            addressLine: formData.address_line1,
            addressLine2: formData.address_line2,
            city: formData.city,
            pin: formData.postal_code,
          },
        });
        navigate('/dashboard/checkout/payment');
      } finally {
        setIsSubmitting(false);
      }
    } catch (err) {
      console.error("Address Submit Crash:", err);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800/50 rounded-2xl p-6 md:p-8 shadow-2xl">
      <div className="flex items-center gap-4 mb-6 text-sm font-medium">
        <span className="text-red-500">1. Contact</span>
        <span className="text-zinc-700">/</span>
        <span className="text-red-500">2. Shipping</span>
        <span className="text-zinc-700">/</span>
        <span className="text-zinc-500">3. Confirmation</span>
      </div>

      <div onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleSubmit(e); } }} className="flex flex-col gap-5">
        <h3 className="text-2xl font-bold text-zinc-100 mb-2">Shipping Details</h3>
        <p className="text-zinc-400 mb-4 text-sm">Please verify the shipping address to proceed.</p>

        {/* Recipient Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-zinc-400">Recipient Name</label>
            <input
              type="text"
              name="recipient_name"
              value={formData.recipient_name}
              onChange={handleChange}
              className={`w-full bg-zinc-900 border ${errors.recipient_name ? 'border-red-500' : 'border-zinc-800/50'} rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
              placeholder="John Doe"
            />
            {errors.recipient_name && <p className="text-red-500 text-xs">{errors.recipient_name}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-zinc-400">Recipient Phone</label>
            <input
              type="tel"
              name="recipient_phone"
              value={formData.recipient_phone}
              onChange={handleChange}
              className={`w-full bg-zinc-900 border ${errors.recipient_phone ? 'border-red-500' : 'border-zinc-800/50'} rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
              placeholder="e.g. 9876543210"
            />
            {errors.recipient_phone && <p className="text-red-500 text-xs">{errors.recipient_phone}</p>}
          </div>
        </div>

        {/* Address Line 1 */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-zinc-400">Street Address</label>
          <input
            type="text"
            name="address_line1"
            value={formData.address_line1}
            onChange={handleChange}
            className={`w-full bg-zinc-900 border ${errors.address_line1 ? 'border-red-500' : 'border-zinc-800/50'} rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
            placeholder="123 Main St"
          />
          {errors.address_line1 && <p className="text-red-500 text-xs">{errors.address_line1}</p>}
        </div>

        {/* Address Line 2 */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-zinc-400">Apartment, Suite, Unit, etc. (Optional)</label>
          <input
            type="text"
            name="address_line2"
            value={formData.address_line2}
            onChange={handleChange}
            className={`w-full bg-zinc-900 border ${errors.address_line2 ? 'border-red-500' : 'border-zinc-800/50'} rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
            placeholder="Apt 4B, Suite 100, etc."
          />
          {errors.address_line2 && <p className="text-red-500 text-xs">{errors.address_line2}</p>}
        </div>

        {/* City, State, ZIP */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-zinc-400">City</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              className={`w-full bg-zinc-900 border ${errors.city ? 'border-red-500' : 'border-zinc-800/50'} rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
              placeholder="New York"
            />
            {errors.city && <p className="text-red-500 text-xs">{errors.city}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-zinc-400">State</label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleChange}
              className={`w-full bg-zinc-900 border ${errors.state ? 'border-red-500' : 'border-zinc-800/50'} rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
              placeholder="NY"
            />
            {errors.state && <p className="text-red-500 text-xs">{errors.state}</p>}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-zinc-400">PIN / ZIP Code</label>
            <input
              type="text"
              name="postal_code"
              value={formData.postal_code}
              onChange={handleChange}
              className={`w-full bg-zinc-900 border ${errors.postal_code ? 'border-red-500' : 'border-zinc-800/50'} rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
              placeholder="100001"
            />
            {errors.postal_code && <p className="text-red-500 text-xs">{errors.postal_code}</p>}
          </div>
        </div>

        {/* Country */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-zinc-400">Country</label>
          <select
            name="country"
            value={formData.country}
            onChange={handleChange}
            className={`w-full bg-zinc-900 border ${errors.country ? 'border-red-500' : 'border-zinc-800/50'} rounded-xl px-4 py-3 text-zinc-100 focus:border-red-600 focus:ring-2 focus:ring-red-600/20 outline-none transition-all`}
          >
            <option value="India">India</option>
            <option value="United States">United States</option>
            <option value="United Kingdom">United Kingdom</option>
            <option value="Canada">Canada</option>
            <option value="Australia">Australia</option>
            <option value="Germany">Germany</option>
            <option value="France">France</option>
            <option value="Japan">Japan</option>
            <option value="United Arab Emirates">United Arab Emirates</option>
            <option value="Singapore">Singapore</option>
          </select>
          {errors.country && <p className="text-red-500 text-xs">{errors.country}</p>}
        </div>

        <div className="mt-4 pt-6 border-t border-zinc-800/50 flex flex-col-reverse md:flex-row justify-between items-center gap-4">
          <button type="button" onClick={() => navigate(-1)} className="w-full md:w-auto text-zinc-400 hover:text-zinc-100 font-medium transition-colors py-3">
            Back
          </button>
          <button
            type="button"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleSubmit(e); }}
            disabled={isSubmitting}
            className="w-full md:w-auto bg-red-700 hover:bg-red-800 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-100 font-semibold py-3 px-8 rounded-xl transition-all cursor-pointer shadow-lg"
          >
            {isSubmitting ? 'Saving...' : 'Continue to Payment'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddressForm;
