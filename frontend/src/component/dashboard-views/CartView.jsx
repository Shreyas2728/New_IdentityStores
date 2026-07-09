import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../AppContext';
import { useUserProfileContext } from '../../UserProfileContext';
import { useUser, useClerk } from '@clerk/react';

const CartView = ({ setCurrentView }) => {
  const navigate = useNavigate();
  const { cartItems, updateQuantity, removeFromCart } = useAppContext();
  const { userProfile } = useUserProfileContext();
  const { isSignedIn } = useUser();
  const clerk = useClerk();

  const isReturningUser = Boolean(userProfile?.name && userProfile?.email && userProfile?.shippingAddress?.addressLine);

  const handleCheckoutClick = () => {
    if (!isSignedIn) {
      clerk.openSignIn({ fallbackRedirectUrl: '/dashboard/cart' });
      return;
    }

    // Check if the user has a shipping address stored in the context
    const hasSavedAddress = userProfile?.shippingAddress?.addressLine && userProfile?.shippingAddress?.pin;

    if (hasSavedAddress) {
      // Returning user: Skip contact info, go straight to selecting an address
      navigate('/dashboard/checkout/shipping-selection');
    } else {
      // First-time checkout: Go to contact form to verify details
      navigate('/dashboard/checkout/userform');
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + ((item.price || 29.99) * (item.quantity || 1)), 0).toFixed(2);
  };

  return (
    <div className="w-full max-w-[1200px] p-8 flex flex-col z-10 overflow-y-auto h-full">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-zinc-100">Your Cart</h2>
        <button
          onClick={() => setCurrentView('home')}
          className="flex items-center gap-2 bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 text-zinc-100 px-4 py-2 rounded-lg cursor-pointer text-sm transition-colors hover:bg-white/10"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          Back
        </button>
      </div>

      {cartItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-16 h-16 opacity-50 mb-4"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
          <p className="text-lg">Your cart is empty.</p>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8 w-full items-start pb-16">
          <div className="flex-grow w-full grid grid-cols-1 md:grid-cols-2 gap-6">
            {cartItems.map((item, idx) => (
              <div key={item.id || idx} className="group bg-zinc-900 border border-zinc-800/50 rounded-xl overflow-hidden flex flex-col sm:flex-row">
                <div className="w-full sm:w-[150px] h-[200px] sm:h-auto shrink-0 relative" style={{ backgroundColor: item.color !== 'transparent' ? item.color : '#f1f5f9' }}>
                  <img src={item.frontImage} alt="Custom Design" className="w-full h-full object-cover mix-blend-multiply" />
                  <div className="absolute top-[35%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[30%]">
                    <img src={item.designImage} className="max-w-full" alt="Design overlay" />
                  </div>
                </div>
                <div className="p-5 flex flex-col justify-between w-full">
                  <div>
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="text-lg font-semibold text-zinc-100">Custom {item.garment.charAt(0).toUpperCase() + item.garment.slice(1)} ({item.size})</h3>
                      <button onClick={() => removeFromCart(item.id)} className="text-zinc-500 hover:text-red-500 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    </div>
                    <p className="text-sm text-zinc-400 mb-4">Added {item.timestamp}</p>
                    <p className="font-bold text-red-500 text-lg">${((item.price || 29.99) * (item.quantity || 1)).toFixed(2)}</p>
                  </div>

                  <div className="flex items-center gap-4 mt-4">
                    <span className="text-sm text-zinc-400">Qty:</span>
                    <div className="flex items-center bg-zinc-900 border border-zinc-800/50 rounded-lg overflow-hidden">
                      <button onClick={() => updateQuantity(item.id, -1)} className="px-3 py-1 hover:bg-zinc-800 text-zinc-100 transition-colors">-</button>
                      <span className="px-4 py-1 font-medium text-zinc-100 border-x border-zinc-800/50">{item.quantity || 1}</span>
                      <button onClick={() => updateQuantity(item.id, 1)} className="px-3 py-1 hover:bg-zinc-800 text-zinc-100 transition-colors">+</button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="w-full lg:w-[350px] shrink-0 bg-zinc-900 border border-zinc-800/50 rounded-2xl p-6 sticky top-0">
            <h3 className="text-xl font-bold text-zinc-100 mb-6">Order Summary</h3>
            <div className="flex flex-col gap-3 mb-6">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal ({cartItems.length} items)</span>
                <span>${calculateTotal()}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Shipping</span>
                <span>Calculated at next step</span>
              </div>
              <div className="h-px w-full bg-zinc-800 my-2"></div>
              <div className="flex justify-between text-zinc-100 font-bold text-xl">
                <span>Total</span>
                <span className="text-red-500">${calculateTotal()}</span>
              </div>
            </div>
            <button
              onClick={handleCheckoutClick}
              className="w-full block text-center bg-red-700 hover:bg-red-800 text-zinc-100 py-3 rounded-xl font-semibold transition-colors cursor-pointer shadow-lg"
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartView;
