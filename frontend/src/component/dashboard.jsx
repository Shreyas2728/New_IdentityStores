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
import GenerateDesignView from './dashboard-views/GenerateDesignView';



const Dashboard = () => {
  const navigate = useNavigate();
  const { isLoaded, isSignedIn, user } = useUser();
  const setCurrentView = (view) => { if (view === 'home') navigate('/dashboard'); else navigate(`/dashboard/${view}`); };
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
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
  const uploadInputRef = useRef(null);
  const { cartItems } = useAppContext();

  const handleFileUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        // Navigate directly to Editor, passing base64 uploaded image in route state
        navigate('/dashboard/editor', { state: { uploadedDesign: event.target.result } });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div 
      className={`flex h-screen w-screen overflow-hidden font-sans ${theme === 'dark' ? 'text-white' : 'bg-white text-black'}`}
      style={theme === 'dark' ? {
        backgroundImage: 'linear-gradient(to bottom, rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.75)), url("/dashboard_bg.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      } : {}}
    >
      <Sidebar isMobileSidebarOpen={isMobileSidebarOpen} setIsMobileSidebarOpen={setIsMobileSidebarOpen} />
      
      <div className="flex-grow flex flex-col relative overflow-hidden">
        <Header setIsMobileSidebarOpen={setIsMobileSidebarOpen} isNotificationOpen={isNotificationOpen} setIsNotificationOpen={setIsNotificationOpen} notificationRef={notificationRef} />
        
        <main className="flex-grow relative flex justify-center items-center overflow-hidden">
          <Routes>
            <Route path="/" element={<HomeView setCurrentView={setCurrentView} uploadInputRef={uploadInputRef} />} />
            <Route path="/drops" element={<DropsView setCurrentView={setCurrentView} setPreviewImage={setPreviewImage} />} />
            <Route path="/checkout/*" element={<CheckoutController cartItems={cartItems} />} />
            <Route path="/cart" element={<CartView setCurrentView={setCurrentView} />} />
            <Route path="/orders" element={<OrdersView setCurrentView={setCurrentView} orderTab={orderTab} setOrderTab={setOrderTab} />} />
            <Route path="/settings" element={<SettingsView setCurrentView={setCurrentView} theme={theme} setTheme={setTheme} />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/editor" element={<EditorView />} />
            <Route path="/editor/:id" element={<EditorView />} />
            <Route path="/generate" element={<GenerateDesignView setCurrentView={setCurrentView} />} />
          </Routes>
        </main>
      </div>

      {/* Hidden File Input */}
      <input type="file" ref={uploadInputRef} accept="image/*" className="hidden" onChange={handleFileUpload} />

      {/* Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-8" onClick={() => setPreviewImage(null)}>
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
