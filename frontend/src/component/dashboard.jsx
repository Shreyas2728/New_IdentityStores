import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Routes, Route } from 'react-router-dom';
import { useUser } from '@clerk/react';
import { useAppContext } from '../AppContext';
import Sidebar from './Sidebar';
import Header from './Header';
import HomeView from './dashboard-views/HomeView';
import DropsView from './dashboard-views/DropsView';
import CartView from './dashboard-views/CartView';
import OrdersView from './dashboard-views/OrdersView';
import SettingsView from './dashboard-views/SettingsView';
import ProfilePage from './dashboard-views/ProfilePage';
import EditorView from './dashboard-views/EditorView';
import CheckoutController from './dashboard-views/CheckoutController';


const Dashboard = () => {
  const navigate = useNavigate();
  const { isLoaded, isSignedIn, user } = useUser();
  const setCurrentView = (view) => { if (view === 'home') navigate('/dashboard'); else navigate(`/dashboard/${view}`); };
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Integrated Checkout Wizard states
  const [isCheckoutActive, setIsCheckoutActive] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1); // 1 = Details, 2 = Address, 3 = Success
  const [checkoutErrors, setCheckoutErrors] = useState({});
  const [checkoutSubmitError, setCheckoutSubmitError] = useState('');
  const [isCheckoutSubmitting, setIsCheckoutSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
  });

  const [addressForm, setAddressForm] = useState({
    streetAddress: '',
    apartment: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
  });

  // Pre-fill profile from Clerk if available
  useEffect(() => {
    if (isLoaded && isSignedIn && user) {
      setProfileForm(prev => ({
        ...prev,
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.primaryEmailAddress?.emailAddress || '',
      }));
    }
  }, [isLoaded, isSignedIn, user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!profileForm.firstName || !profileForm.lastName || !profileForm.email || !profileForm.phone) {
      setCheckoutErrors({ profile: 'Please fill out all required fields' });
      return;
    }
    setCheckoutErrors({});
    setIsCheckoutSubmitting(true);
    try {
      const response = await fetch('http://localhost:3000/createUser', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clerkId: user?.id || 'guest',
          ...profileForm
        })
      });
      if (!response.ok) throw new Error('Failed to save profile');
      setCheckoutStep(2);
    } catch (err) {
      setCheckoutSubmitError('Failed to connect to the server. Please try again.');
    } finally {
      setIsCheckoutSubmitting(false);
    }
  };

  const handleAddressSubmit = async (e) => {
    e.preventDefault();
    if (!addressForm.streetAddress || !addressForm.city || !addressForm.state || !addressForm.zipCode) {
      setCheckoutErrors({ address: 'Please fill out all required fields' });
      return;
    }
    setCheckoutErrors({});
    setIsCheckoutSubmitting(true);
    try {
      const response = await fetch('http://localhost:3000/saveAddress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clerkId: user?.id || 'guest',
          addressData: addressForm
        })
      });
      if (!response.ok) throw new Error('Failed to save address');
      const orderRes = await fetch('http://localhost:3000/createOrder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clerkId: user?.id || 'guest', items: cartItems }) // using cartItems
      });
      if (orderRes.ok) {
        const data = await orderRes.json();
        setOrderNumber(data.orderId || `ORD-${Math.floor(1000 + Math.random() * 9000)}`);
      } else {
        setOrderNumber(`ORD-${Math.floor(1000 + Math.random() * 9000)}`);
      }
      setCheckoutStep(3);
    } catch (err) {
      setCheckoutSubmitError('Failed to complete checkout. Please try again.');
    } finally {
      setIsCheckoutSubmitting(false);
    }
  };

  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [theme, setTheme] = useState('dark');

  // Notifications Dropdown Ref
  const notificationRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setIsNotificationOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [orderTab, setOrderTab] = useState('present');
  const [previewImage, setPreviewImage] = useState(null);
  const [uploadedDesign, setUploadedDesign] = useState(null);
  const uploadInputRef = useRef(null);

  // Editor State
  const [garmentStyle, setGarmentStyle] = useState('half');
  const [garmentView, setGarmentView] = useState('front');
  const [garmentSize, setGarmentSize] = useState('M');
  const [garmentColor, setGarmentColor] = useState('transparent');
  const [designScale, setDesignScale] = useState(100);
  const [designRotate, setDesignRotate] = useState(0);
  const [designOpacity, setDesignOpacity] = useState(100);
  const [customText, setCustomText] = useState('');
  const [textInputVal, setTextInputVal] = useState('');
  const [textColor, setTextColor] = useState('#ffffff');
  const [textSize, setTextSize] = useState(32);
  const [textFont, setTextFont] = useState("'Inter', sans-serif");
  const { cartItems, setCartItems } = useAppContext();
  const [savedDrops, setSavedDrops] = useState([]);

  // Position state for draggable design
  const [designPos, setDesignPos] = useState({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const handleDragStart = (e) => {
    isDragging.current = true;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    dragStart.current = {
      x: clientX - designPos.x,
      y: clientY - designPos.y,
    };
  };

  const handleDragMove = (e) => {
    if (!isDragging.current) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setDesignPos({
      x: clientX - dragStart.current.x,
      y: clientY - dragStart.current.y,
    });
  };

  const handleDragEnd = () => {
    isDragging.current = false;
  };

  // Garment photos mapping
  const garmentPhotos = {
    half: {
      front: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=90',
      back: 'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?auto=format&fit=crop&w=600&q=90',
    },
    full: {
      front: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=600&q=90',
      back: 'https://images.unsplash.com/photo-1618354691249-18772bb100fa?auto=format&fit=crop&w=600&q=90',
    },
    hood: {
      front: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?auto=format&fit=crop&w=600&q=90',
      back: 'https://images.unsplash.com/photo-1556821838-89c0b115cb9e?auto=format&fit=crop&w=600&q=90',
    },
    tank: {
      front: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=600&q=90',
      back: 'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=600&q=90',
    },
  };

  const handleFileUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedDesign(event.target.result);
        setCurrentView('editor');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveDesign = () => {
    const newItem = {
      id: Date.now(),
      garment: garmentStyle,
      size: garmentSize,
      color: garmentColor,
      frontImage: garmentPhotos[garmentStyle].front,
      designImage: uploadedDesign,
      timestamp: new Date().toLocaleDateString(),
      price: 29.99, // Mock base price
      quantity: 1
    };
    setSavedDrops([newItem, ...savedDrops]);
    setCartItems([newItem, ...cartItems]);
    alert('Design successfully added to Cart and saved in Drops!');
    setCurrentView('cart');
  };

  return (
    <div className={`flex h-screen w-screen overflow-hidden font-sans ${theme === 'dark' ? 'bg-zinc-950 text-zinc-100' : 'bg-white text-black'}`}>
      <Sidebar isMobileSidebarOpen={isMobileSidebarOpen} setIsMobileSidebarOpen={setIsMobileSidebarOpen} />
      
      <div className="flex-grow flex flex-col relative overflow-hidden">
        <Header setIsMobileSidebarOpen={setIsMobileSidebarOpen} isNotificationOpen={isNotificationOpen} setIsNotificationOpen={setIsNotificationOpen} notificationRef={notificationRef} />
        
        <main className="flex-grow relative flex justify-center items-center overflow-hidden">
          <Routes>
            <Route path="/" element={<HomeView setCurrentView={setCurrentView} uploadInputRef={uploadInputRef} />} />
            <Route path="/drops" element={<DropsView setCurrentView={setCurrentView} setPreviewImage={setPreviewImage} savedDrops={savedDrops} />} />
            <Route path="/checkout/*" element={<CheckoutController cartItems={cartItems} />} />
            <Route path="/cart" element={<CartView setCurrentView={setCurrentView} cartItems={cartItems} setCartItems={setCartItems} isCheckoutActive={isCheckoutActive} setIsCheckoutActive={setIsCheckoutActive} checkoutStep={checkoutStep} setCheckoutStep={setCheckoutStep} setOrderTab={setOrderTab} checkoutSubmitError={checkoutSubmitError} handleProfileSubmit={handleProfileSubmit} profileForm={profileForm} setProfileForm={setProfileForm} checkoutErrors={checkoutErrors} isCheckoutSubmitting={isCheckoutSubmitting} handleAddressSubmit={handleAddressSubmit} addressForm={addressForm} setAddressForm={setAddressForm} orderNumber={orderNumber} />} />
            <Route path="/orders" element={<OrdersView setCurrentView={setCurrentView} orderTab={orderTab} setOrderTab={setOrderTab} />} />
            <Route path="/settings" element={<SettingsView setCurrentView={setCurrentView} theme={theme} setTheme={setTheme} />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/editor" element={<EditorView setCurrentView={setCurrentView} garmentPhotos={garmentPhotos} garmentStyle={garmentStyle} garmentView={garmentView} garmentColor={garmentColor} designPos={designPos} designScale={designScale} designRotate={designRotate} designOpacity={designOpacity} uploadedDesign={uploadedDesign} customText={customText} textColor={textColor} textSize={textSize} textFont={textFont} textInputVal={textInputVal} setTextInputVal={setTextInputVal} handleDragStart={handleDragStart} handleDragMove={handleDragMove} handleDragEnd={handleDragEnd} setGarmentView={setGarmentView} setGarmentStyle={setGarmentStyle} setGarmentSize={setGarmentSize} garmentSize={garmentSize} setGarmentColor={setGarmentColor} setDesignScale={setDesignScale} setDesignRotate={setDesignRotate} setDesignOpacity={setDesignOpacity} setTextColor={setTextColor} setTextSize={setTextSize} setTextFont={setTextFont} setCustomText={setCustomText} handleSaveDesign={handleSaveDesign} />} />
          </Routes>
        </main>
      </div>

      {/* Hidden File Input */}
      <input type="file" ref={uploadInputRef} accept="image/*" className="hidden" onChange={handleFileUpload} />

      {/* Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 backdrop-blur-sm p-8" onClick={() => setPreviewImage(null)}>
          <div className="relative max-w-4xl max-h-full flex items-center justify-center" onClick={e => e.stopPropagation()}>
            <button className="absolute -top-12 right-0 text-white hover:text-zinc-300 text-4xl cursor-pointer bg-transparent border-none" onClick={() => setPreviewImage(null)}>&times;</button>
            <img src={previewImage} alt="Preview" className="max-w-full max-h-[85vh] rounded-xl shadow-2xl object-contain" />
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
