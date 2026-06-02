import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import UserForm from './UserForm';
import AddressForm from './AddressForm';
import ShippingSelection from './ShippingSelection';
import PaymentProcessor from './PaymentProcessor';
import { useAppContext } from '../../AppContext';
import { useUserContext } from '../../UserContext';

const pageVariants = {
  initial: { opacity: 0, x: 20 },
  in: { opacity: 1, x: 0 },
  out: { opacity: 0, x: -20 }
};

const pageTransition = {
  type: "tween",
  ease: "anticipate",
  duration: 0.3
};

const AppRoutes = () => {
  const location = useLocation();
  const { mockUser } = useUserContext();

  const PageWrapper = ({ children }) => (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
      className="w-full max-w-[800px] mx-auto"
    >
      {children}
    </motion.div>
  );

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {/* Route Decider: Always start at userform, split happens post-userform */}
        <Route path="/" element={
          <Navigate to="userform" replace />
        } />

        <Route path="userform" element={
          <PageWrapper>
            <UserForm />
          </PageWrapper>
        } />

        <Route path="addressform" element={
          <PageWrapper>
            <AddressForm />
          </PageWrapper>
        } />

        <Route path="shipping-selection" element={
          <PageWrapper>
            <ShippingSelection />
          </PageWrapper>
        } />

        <Route path="payment" element={
          <PageWrapper>
            <PaymentProcessor />
          </PageWrapper>
        } />
      </Routes>
    </AnimatePresence>
  );
};

export default AppRoutes;
