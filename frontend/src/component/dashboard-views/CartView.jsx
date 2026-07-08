import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../../AppContext';
import { useUserProfileContext } from '../../UserProfileContext';
import { authenicatedFetch } from '../../../utils/api';
import { useAuth } from '@clerk/react';
const CartView = ({ setCurrentView }) => {
  const [loading, setLoading] = useState(true);

  const { getToken } = useAuth()
  useEffect(() => {
    const fetchCart = async () => {
      try {
        const data = await authenicatedFetch('http://localhost:3000/getCart',
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json'
            }
          },
          getToken
        );
        if (data && data.success && Array.isArray(data.cart)) {
          console.log(data);
          setCartItems(data.cart);
        }
      }
      catch (error) {
        console.error('Error in fetchCart:', error);
      }
      finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, [getToken]);

  const { updateQuantity, removeFromCart, clearCart } = useAppContext();
  const { userProfile } = useUserProfileContext();
  const [cartItems, setCartItems] = useState([]);

  // Refs for tracking debounced quantity updates
  const debounceTimeouts = useRef({});
  const originalQuantities = useRef({});
  const cartItemsRef = useRef([]);

  // Sync cartItemsRef with state to access latest values during unmount cleanup
  useEffect(() => {
    cartItemsRef.current = cartItems;
  }, [cartItems]);

  // Cleanup hook to flush any pending quantity updates on unmount
  useEffect(() => {
    return () => {
      Object.keys(debounceTimeouts.current).forEach(itemId => {
        const timeoutId = debounceTimeouts.current[itemId];
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
        const targetItem = cartItemsRef.current.find(item => item.id === itemId);
        if (targetItem) {
          const qty = targetItem.quantity || 1;
          authenicatedFetch(`http://localhost:3000/updateCartQuantity/${itemId}`,
            {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({ quantity: qty })
            },
            getToken
          ).catch(error => {
            console.error("Failed to sync quantity on unmount for item ID:", itemId, error);
          });
        }
      });
    };
  }, [getToken]);

  const handleRemoveItem = async (itemId) => {
    // Clear any pending debounce timeout for the deleted item
    if (debounceTimeouts.current[itemId]) {
      clearTimeout(debounceTimeouts.current[itemId]);
      delete debounceTimeouts.current[itemId];
    }
    delete originalQuantities.current[itemId];

    const previousItems = [...cartItems];
    setCartItems(prevItems => prevItems.filter(item => item.id !== itemId));

    try {
      const data = await authenicatedFetch(`http://localhost:3000/deleteCartItem/${itemId}`,
        {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          }
        },
        getToken
      );
      if (!data || !data.success) {
        throw new Error(data?.message || "Failed to delete item from database");
      }
    } catch (error) {
      console.error("Failed to delete cart item from DB:", error);
      alert("Failed to delete item. Restoring your cart.");
      setCartItems(previousItems);
    }
  };

  const performUpdateQuantity = async (itemId, targetQty) => {
    delete debounceTimeouts.current[itemId];

    try {
      const data = await authenicatedFetch(`http://localhost:3000/updateCartQuantity/${itemId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ quantity: targetQty })
        },
        getToken
      );
      if (!data || !data.success) {
        throw new Error(data?.message || "Failed to update item quantity in database");
      }
      // Successfully updated on the database, update the baseline quantity tracker to the new successful state
      originalQuantities.current[itemId] = targetQty;
    } catch (error) {
      console.error("Failed to update item quantity in DB:", error);
      alert("Failed to update quantity. Restoring your cart.");

      // Rollback to original quantity
      const originalQty = originalQuantities.current[itemId];
      if (originalQty !== undefined) {
        setCartItems(prevItems =>
          prevItems.map(item =>
            item.id === itemId
              ? { ...item, quantity: originalQty }
              : item
          )
        );
        delete originalQuantities.current[itemId];
      }
    }
  };

  const handleUpdateQuantity = (itemId, change) => {
    const targetItem = cartItems.find(item => item.id === itemId);
    if (!targetItem) return;

    const currentQty = targetItem.quantity || 1;
    const newQty = Math.max(1, currentQty + change);
    if (newQty === currentQty) return;

    // 1. Record the original quantity if starting a new series of changes
    if (originalQuantities.current[itemId] === undefined) {
      originalQuantities.current[itemId] = currentQty;
    }

    // 2. Optimistic UI update
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === itemId
          ? { ...item, quantity: newQty }
          : item
      )
    );

    // 3. Clear any existing timeout for this item
    if (debounceTimeouts.current[itemId]) {
      clearTimeout(debounceTimeouts.current[itemId]);
    }

    // 4. Set a new timeout to update the database
    debounceTimeouts.current[itemId] = setTimeout(() => {
      performUpdateQuantity(itemId, newQty);
    }, 500);
  };
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [amount, setamount] = useState(0);
  const handleProceedToCheckout = async () => {
    setIsSubmitting(true);
    try {
      // 1. Retrieve IDs with valid DB fallbacks for seamless flow in guest/dev mode
      const userId = userProfile?.id || "b47d840a-3017-49df-9e13-a5cf124e0a2c";
      const addressId = userProfile?.shippingAddress?.id || "bb651a5d-68d7-46f0-9319-34153b9096cd"
      // 2. Prepare items payload (mapping to existing DB product UUIDs)
      const items = cartItems.map(item => {
        const name = (item.product_name || "").toLowerCase();
        let garmentStyle = "half";
        if (name.includes("hoodie")) {
          garmentStyle = "hoodie";
        } else if (name.includes("full")) {
          garmentStyle = "full";
        } else if (item.garment) {
          garmentStyle = item.garment;
        }

        return {
          product_id: item.product_id || "7de2ec96-c3c1-446e-8c7c-12e3c87a6306",
          quantity: item.quantity || 1,
          size: item.size || "M",
          color: "transparent",
          garment_style: garmentStyle,
          design_image: item.designImage || "",
          custom_text: item.customText || "",
          customization_details: {
            scale: item.designScale || 100,
            rotate: item.designRotate || 0,
            opacity: item.designOpacity || 100,
            position: item.designPos || { x: 0, y: 0 }
          }
        };
      });
      const payload = {
        user_id: userId,
        address_id: addressId,
        items
      };
      console.log("Submitting order from CartView:", payload);
      const response = await fetch('http://localhost:3000/saveorders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      console.log("Full response", result);
      if (!response.ok) {
        throw new Error(result.message || "Failed to place order.");
      }
      console.log("response recived from saveorder API:", result.order.total_amount)
      const options = {
        key: "rzp_test_SvBUXjwZLnKihK", // Razorpay Public Key ID
        amount: Math.round(parseFloat(result.order.total_amount) * 100), // in paise (e.g. $29.99 * 100 = 2999)
        currency: "INR",
        name: "IdentityStores",
        description: "Custom Apparel Order",
        order_id: result.order.razorpay_order_id, // Order ID from backend
        handler: async function (response) {
          try {
            console.log("Razorpay payment success callback response:", response);
            // Verify payment on the backend
            const verifyRes = await fetch('http://localhost:3000/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                order_id: result.order.order_id,
                user_id: result.order.user_id,
                amount: result.order.total_amount
              })
            });
            const verifyResult = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(verifyResult.message || "Payment verification failed.");
            }
            alert("Order placed and payment verified successfully!");
            clearCart();
            try {
              await authenicatedFetch(
                'http://localhost:3000/clearCart',
                {
                  method: 'DELETE',
                  headers: {
                    'Content-Type': 'application/json'
                  }
                },
                getToken
              )
              console.log("Cart cleared successfully");
            } catch (error) {
              console.error("Failed to delete the items from cart", error);
            }
            setCurrentView('orders');
          } catch (err) {
            console.error("Payment verification failed:", err);
            alert(`Payment verification failed: ${err.message}`);
          }
        },
        prefill: {
          name: userProfile?.name || "",
          email: userProfile?.email || "",
          contact: userProfile?.phone || ""
        },
        theme: {
          color: "#5ad679ff" // Red theme
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Order submission failed:", err);
      alert(`Error submitting order: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };
  const calculateTotal = () => {
    const total = cartItems.reduce(
      (acc, item) => acc + parseFloat(item.price || 0) * (item.quantity || 1),
      0
    );
    return total.toFixed(2);
  };

  return (
    <div className="w-full max-w-[1200px] p-8 flex flex-col z-10 overflow-y-auto h-full">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-white">Your Cart</h2>
        <button
          onClick={() => setCurrentView('home')}
          className="flex items-center gap-2 bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 text-white px-4 py-2 rounded-lg cursor-pointer text-sm transition-colors hover:bg-white/10"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          Back
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 text-zinc-400">
          <div className="relative w-12 h-12 mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-zinc-800"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-red-600 border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
          </div>
          <p className="text-zinc-400 text-sm tracking-wide animate-pulse">Loading your cart...</p>
        </div>
      ) : cartItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-16 h-16 opacity-50 mb-4"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
          <p className="text-lg">Your cart is empty.</p>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-8 w-full items-start pb-16">
          <div className="flex-grow w-full flex flex-col gap-4">
            {cartItems.map((item, idx) => {
              const frontImg = item.frontimage || item.frontImage;
              const backImg = item.backimage || item.backImage;
              const color = '#f1f5f9'; // Default grey base preview background
              const garmentName = item.garment || 'Garment';
              const displayName = item.product_name || `Custom ${garmentName.charAt(0).toUpperCase() + garmentName.slice(1)}`;
              const size = item.size || 'M';
              const quantity = item.quantity || 1;
              const price = parseFloat(item.price || 0) || 29.99;
              const timestamp = item.created_at
                ? new Date(item.created_at).toLocaleDateString()
                : item.timestamp || new Date().toLocaleDateString();

              return (
                <div key={item.id || idx} className="group bg-zinc-900/40 backdrop-blur-md border border-zinc-800 hover:border-zinc-700/80 rounded-2xl p-4 flex gap-5 items-center transition-all duration-300">
                  {/* Thumbnail Image */}
                  <div
                    className="w-20 h-24 shrink-0 rounded-xl overflow-hidden relative group/thumb border border-zinc-800"
                    style={{ backgroundColor: color }}
                  >
                    <img
                      src={frontImg}
                      alt="Custom Design Front"
                      className={`w-full h-full object-cover mix-blend-multiply transition-opacity duration-300 ${backImg ? 'group-hover/thumb:opacity-0' : ''}`}
                    />
                    {backImg && (
                      <img
                        src={backImg}
                        alt="Custom Design Back"
                        className="absolute inset-0 w-full h-full object-cover mix-blend-multiply opacity-0 transition-opacity duration-300 group-hover/thumb:opacity-100"
                      />
                    )}
                    <div className="absolute inset-0 w-full h-full pointer-events-none">
                      <img src={item.designImage || item.designimage || ''} className="w-full h-full object-cover" alt="Design overlay" />
                    </div>
                  </div>

                  {/* Item Info & Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between flex-grow gap-4 min-w-0">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-white truncate">{displayName}</h3>
                      <p className="text-xs text-zinc-500 mt-1">Added {timestamp}</p>

                      <div className="flex gap-2 items-center mt-2">
                        <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase bg-zinc-800 border border-zinc-700/50 rounded-md">
                          Size: {size}
                        </span>
                      </div>
                    </div>

                    {/* Quantity & Price Controls */}
                    <div className="flex items-center gap-6 justify-between sm:justify-end shrink-0">
                      <div className="flex items-center bg-black/50 border border-zinc-800 rounded-lg overflow-hidden h-8">
                        <button
                          onClick={() => handleUpdateQuantity(item.id, -1)}
                          className="px-2.5 h-full hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                        >
                          -
                        </button>
                        <span className="px-3 text-xs font-semibold text-white border-x border-zinc-800 h-full flex items-center">
                          {quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(item.id, 1)}
                          className="px-2.5 h-full hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                        >
                          +
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-bold text-red-500 text-base min-w-[70px] text-right">
                          ${(price * quantity).toFixed(2)}
                        </span>

                        <button
                          onClick={() => handleRemoveItem(item.id)}
                          className="text-zinc-500 hover:text-red-500 transition-colors p-1 hover:bg-zinc-800/40 rounded-lg"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="w-full lg:w-[350px] shrink-0 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sticky top-0">
            <h3 className="text-xl font-bold text-white mb-6">Order Summary</h3>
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
              <div className="flex justify-between text-white font-bold text-xl">
                <span>Total</span>
                <span className="text-red-500">${calculateTotal()}</span>
              </div>
            </div>
            <button
              onClick={handleProceedToCheckout}
              disabled={isSubmitting}
              className="w-full block text-center bg-red-700 hover:bg-red-800 disabled:bg-zinc-800 disabled:text-zinc-500 text-white py-3 rounded-xl font-semibold transition-colors cursor-pointer shadow-lg"
            >
              {isSubmitting ? 'Processing Order...' : 'Proceed to Checkout'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartView;
