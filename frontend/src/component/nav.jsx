import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { SignInButton, Show } from '@clerk/react';
import { useUserProfileContext } from '../UserProfileContext';

const Nav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { userProfile } = useUserProfileContext();
  
  // Hide global nav on the dashboard since it has its own sidebar and header
  if (location.pathname.startsWith('/dashboard')) {
    return null;
  }

  return (
    <nav className="fixed top-0 w-full bg-gradient-to-b from-black/80 to-transparent pt-4 pb-6 px-6 md:pt-6 md:pb-8 md:px-8 flex flex-col md:flex-row md:items-center justify-between z-50">
      <div className="flex items-center justify-between w-full md:w-auto">
        <div className="flex items-center gap-2 md:gap-3">
          {/* Real brand logo */}
          <Link to="/" className="flex items-center">
            <img 
              src="/is_logo_perfect.png" 
              alt="Identity Stores" 
              className="w-12 h-12 md:w-20 md:h-20 object-contain mix-blend-screen"
              style={{ mixBlendMode: 'screen' }}
            />
          </Link>
          <Link to="/">
            <h1 className="text-lg md:text-xl font-bold tracking-widest uppercase text-white hover:text-gray-300 transition-colors bg-black/30 border border-white/10 px-3 py-1.5 md:px-4 md:py-2 rounded-lg backdrop-blur-md shadow-lg" style={{ letterSpacing: '0.15em' }}>
              Identity<span className="text-[#E01E2E]">Stores</span>
            </h1>
          </Link>
        </div>
        
        {/* Hamburger Icon */}
        <button 
          className="md:hidden text-white p-2 focus:outline-none" 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}></path>
          </svg>
        </button>
      </div>
      
      {/* Navigation Menu */}
      <ul className={`md:flex items-center gap-8 ${isMobileMenuOpen ? 'flex flex-col mt-6 w-full items-start bg-black/90 p-6 rounded-xl border border-white/10 backdrop-blur-md' : 'hidden'}`}>
        <li className="w-full md:w-auto">
          <Link 
            to="/" 
            onClick={() => setIsMobileMenuOpen(false)}
            className={`transition-all duration-300 font-semibold text-xs uppercase tracking-wider pb-1 relative block w-full md:inline-block ${
              location.pathname === '/' 
                ? 'text-[#E01E2E]' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span>Home</span>
            {location.pathname === '/' && (
              <span className="absolute bottom-[-6px] left-0 right-0 md:w-full w-8 h-[2px] bg-[#E01E2E] shadow-[0_0_8px_rgba(220,30,46,0.6)]" />
            )}
          </Link>
        </li>
        <li className="w-full md:w-auto mt-4 md:mt-0">
          <Link 
            to="/dashboard" 
            onClick={() => setIsMobileMenuOpen(false)}
            className={`transition-all duration-300 font-semibold text-xs uppercase tracking-wider pb-1 relative block w-full md:inline-block ${
              location.pathname === '/dashboard' 
                ? 'text-[#E01E2E]' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span>Dashboard</span>
            {location.pathname === '/dashboard' && (
              <span className="absolute bottom-[-6px] left-0 right-0 md:w-full w-8 h-[2px] bg-[#E01E2E] shadow-[0_0_8px_rgba(220,30,46,0.6)]" />
            )}
          </Link>
        </li>
        <li className="w-full md:w-auto mt-4 md:mt-0">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="w-full md:w-auto bg-[#E01E2E] hover:bg-[#C41230] text-white px-5 py-2 rounded-lg font-bold text-xs uppercase tracking-widest transition-all cursor-pointer shadow-[0_0_15px_rgba(220,30,46,0.4)]">
                Sign In
              </button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <div className="inline-block mt-2 md:mt-0">
              <button 
                onClick={() => navigate('/dashboard/profile')}
                className="cursor-pointer border-2 border-transparent hover:border-[#E01E2E] rounded-full transition-colors block outline-none"
              >
                <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(userProfile.name || 'User')}&background=E01E2E&color=fff&rounded=true`} alt="Profile" className="w-9 h-9 md:w-10 md:h-10 rounded-full" />
              </button>
            </div>
          </Show>
        </li>
      </ul>

    </nav>
  );
};

export default Nav;
