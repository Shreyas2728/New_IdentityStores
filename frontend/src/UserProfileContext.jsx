import React, { createContext, useContext, useState } from 'react';

const UserProfileContext = createContext();

export const UserProfileProvider = ({ children }) => {
  const [userProfile, setUserProfile] = useState(() => {
    const saved = localStorage.getItem('identity_user_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse local profile", e);
      }
    }
    return {
      id: null,
      name: '',
      email: '',
      phone: '',
      age: '',
      dateOfBirth: '',
      gender: '',
      shippingAddress: {
        addressLine: '',
        city: '',
        pin: ''
      }
    };
  });

  const updateUserProfile = (newData) => {
    setUserProfile(prev => {
      const updated = { ...prev, ...newData };
      localStorage.setItem('identity_user_profile', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <UserProfileContext.Provider value={{ userProfile, updateUserProfile }}>
      {children}
    </UserProfileContext.Provider>
  );
};

export const useUserProfileContext = () => useContext(UserProfileContext);
