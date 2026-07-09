import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Global Cart State
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem('identity_cart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch (error) {
      console.error("Failed to parse cart from local storage", error);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('identity_cart', JSON.stringify(cartItems));
    } catch (error) {
      console.error("Failed to save cart to local storage", error);
    }
  }, [cartItems]);

  const updateQuantity = (id, change) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQuantity = Math.max(1, (item.quantity || 1) + change);
        return { ...item, quantity: newQuantity };
      }
      return item;
    }));
  };

  const removeFromCart = (id) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const clearCart = () => setCartItems([]);

  // Mock Database States (Users Table, Addresses Table)
  const [mockUser, setMockUser] = useState({
    isLoggedIn: false, // Start false to simulate first-time user
    name: '',
    email: '',
    phone: '',
    age: '',
    gender: '',
    userID: null
  });

  const [mockSavedAddress, setMockSavedAddress] = useState(null);

  // Actions
  const saveUserRecord = (userData) => {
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
    <AppContext.Provider value={{
      cartItems,
      setCartItems,
      updateQuantity,
      removeFromCart,
      clearCart,
      mockUser,
      setMockUser,
      saveUserRecord,
      updateProfile,
      mockSavedAddress,
      saveAddressRecord
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
