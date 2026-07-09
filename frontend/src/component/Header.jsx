import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useUser, SignInButton, UserButton } from '@clerk/react';
import { useUserProfileContext } from '../UserProfileContext';

const Header = ({ setIsMobileSidebarOpen, isNotificationOpen, setIsNotificationOpen, notificationRef }) => {
  const { isSignedIn } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const { userProfile } = useUserProfileContext();
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  
  console.log("Current Header Path:", location.pathname);
  const isStrictlyHomePage = location.pathname === '/' || location.pathname === '/home';
  
  const isReturningUser = Boolean(userProfile?.name && userProfile?.email && userProfile?.shippingAddress?.addressLine);
  
  return (
    <header className="h-[80px] flex items-center justify-between px-4 md:px-8 bg-zinc-950 border-b border-zinc-900 z-50 w-full relative shrink-0">
      <div className="flex items-center gap-3 w-full md:w-auto">
        <button 
          className="md:hidden text-white p-2 hover:bg-white/5 rounded-lg transition-colors focus:outline-none" 
          onClick={() => setIsMobileSidebarOpen(true)}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
        </button>
        <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 w-full md:w-[400px] transition-all focus-within:border-red-600 focus-within:ring-4 focus-within:ring-red-600/25">
          <svg className="w-4 h-4 text-zinc-400 mr-2 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input type="text" placeholder="Search identity stores..." className="bg-transparent border-none text-white w-full outline-none text-sm placeholder:text-zinc-400" />
        </div>
      </div>

      <div className="flex items-center gap-6 relative" ref={notificationRef}>
        <button
          className="bg-transparent border-none text-zinc-400 cursor-pointer w-10 h-10 rounded-full flex justify-center items-center relative hover:bg-zinc-900 hover:text-white transition-colors"
          onClick={() => setIsNotificationOpen(!isNotificationOpen)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
          </svg>
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-600 rounded-full border-2 border-black"></span>
        </button>

        {isNotificationOpen && (
          <div className="absolute top-[50px] right-14 w-[320px] bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl z-[100] overflow-hidden">
            <div className="p-4 border-b border-zinc-800 font-semibold text-white">Recent Notifications</div>
            <div className="flex flex-col">
              <div className="p-4 border-b border-zinc-800 bg-zinc-800/30 flex flex-col gap-1 cursor-pointer hover:bg-zinc-800/50">
                <span className="font-semibold text-sm text-white">Order #ORD-8821 Processing</span>
                <span className="text-xs text-zinc-400">2 mins ago</span>
              </div>
              <div className="p-4 border-b border-zinc-800 bg-zinc-800/30 flex flex-col gap-1 cursor-pointer hover:bg-zinc-800/50">
                <span className="font-semibold text-sm text-white">New exclusive drop: Neon Cyber</span>
                <span className="text-xs text-zinc-400">1 hour ago</span>
              </div>
              <div className="p-4 flex flex-col gap-1 cursor-pointer hover:bg-zinc-800/30">
                <span className="font-medium text-sm text-zinc-300">Order #ORD-8799 Shipped</span>
                <span className="text-xs text-zinc-400">Yesterday</span>
              </div>
            </div>
          </div>
        )}

        {isStrictlyHomePage ? (
          <div className="flex items-center gap-4">
            {isSignedIn ? (
              <UserButton afterSignOutUrl="/" />
            ) : (
              <SignInButton mode="modal">
                <button className="text-white bg-red-600 px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition">
                  Sign In
                </button>
              </SignInButton>
            )}
          </div>
        ) : isSignedIn ? (
          <div className="relative">
            <button 
              onClick={() => {
                if (isReturningUser) {
                  navigate('/dashboard/profile');
                } else {
                  setIsProfileDropdownOpen(!isProfileDropdownOpen);
                }
              }}
              className="cursor-pointer border-2 border-transparent hover:border-red-600 rounded-full transition-colors block outline-none"
            >
              <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile.name || 'User')}&background=dc2626&color=fff&rounded=true`} alt="Profile" className="w-10 h-10 rounded-full" />
            </button>

            {isProfileDropdownOpen && !isReturningUser && (
              <div className="absolute top-[50px] right-0 w-[250px] bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl z-[100] overflow-hidden flex flex-col p-4">
                <div className="text-white text-sm mb-3">Welcome!</div>
                <button 
                  onClick={() => {
                    setIsProfileDropdownOpen(false);
                    navigate('/dashboard/profile');
                  }}
                  className="w-full bg-red-700 hover:bg-red-800 text-white py-2 rounded-lg font-semibold transition-colors cursor-pointer text-sm"
                >
                  Complete your profile
                </button>
              </div>
            )}
          </div>
        ) : (
          <SignInButton mode="modal">
            <button className="cursor-pointer border-2 border-transparent hover:border-red-600 rounded-full transition-colors block outline-none">
              <img src="https://ui-avatars.com/api/?name=Guest&background=3f3f46&color=fff&rounded=true" alt="Guest" className="w-10 h-10 rounded-full" />
            </button>
          </SignInButton>
        )}
      </div>

    </header>
  );
};

export default Header;
