import React, { createContext, useContext, useState } from 'react';

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [mockUser, setMockUser] = useState({
    isLoggedIn: false,
    name: '',
    email: '',
    phone: '',
    age: '',
    gender: '',
    userID: null
  });

  const [mockSavedAddress, setMockSavedAddress] = useState(null);

  const saveUserProfile = (userData) => {
    setMockUser(prev => ({ ...prev, ...userData, isLoggedIn: true, userID: 'USER_' + Math.random().toString(36).substr(2, 9) }));
  };

  const updateProfile = (profileData) => {
    setMockUser(prev => ({
      ...prev,
      name: profileData.name || prev.name,
      email: profileData.email || prev.email,
      phone: profileData.phone || prev.phone,
      age: profileData.age || prev.age,
      gender: profileData.gender || prev.gender,
      isLoggedIn: true
    }));
    if (profileData.address) {
      setMockSavedAddress(profileData.address);
    }
  };

  const saveAddressRecord = (addressData) => {
    setMockSavedAddress({
      addressID: 'ADDR_' + Math.random().toString(36).substr(2, 9),
      addressLine: addressData.addressLine,
      city: addressData.city,
      pin: addressData.pin
    });
  };

  return (
    <UserContext.Provider value={{
      mockUser,
      setMockUser,
      saveUserProfile,
      updateProfile,
      mockSavedAddress,
      saveAddressRecord
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => useContext(UserContext);
