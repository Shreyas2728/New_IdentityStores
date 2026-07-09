import React, { createContext, useContext, useState } from 'react';
import AppRoutes from './AppRoutes';
import { useAppContext } from '../../AppContext';
import { useUserContext } from '../../UserContext';

// Create a local context specifically for the checkout wizard buffer
const CheckoutContext = createContext();

export const useCheckoutContext = () => useContext(CheckoutContext);

const CheckoutController = () => {
  const { mockUser } = useUserContext();

  // Temporary buffer for data collected during the checkout wizard
  const [orderData, setOrderData] = useState({
    name: mockUser.isLoggedIn ? mockUser.name : '',
    email: mockUser.isLoggedIn ? mockUser.email : '',
    address: null
  });

  const updateData = (newData) => {
    setOrderData(prev => ({ ...prev, ...newData }));
  };

  return (
    <CheckoutContext.Provider value={{ orderData, updateData }}>
      <div className="w-full h-full overflow-y-auto p-8 relative flex justify-center items-start pt-16">
        <AppRoutes />
      </div>
    </CheckoutContext.Provider>
  );
};

export default CheckoutController;
