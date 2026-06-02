import React, { createContext, useContext, useState } from 'react';

const UserProfileContext = createContext();

export const UserProfileProvider = ({ children }) => {
  const [userProfile, setUserProfile] = useState({
    name: '',
    email: '',
    phone: '',
    age: '',
    gender: '',
    shippingAddress: {
      addressLine: '',
      city: '',
      pin: ''
    }
  });

  const updateUserProfile = (newData) => {
    setUserProfile(prev => ({ ...prev, ...newData }));
  };

  return (
    <UserProfileContext.Provider value={{ userProfile, updateUserProfile }}>
      {children}
    </UserProfileContext.Provider>
  );
};

export const useUserProfileContext = () => useContext(UserProfileContext);
