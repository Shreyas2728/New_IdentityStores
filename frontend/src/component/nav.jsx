import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { SignInButton, UserButton, Show } from '@clerk/react';

const Nav = () => {
  const location = useLocation();
  
  return (
    <nav className="fixed top-0 w-full bg-gradient-to-b from-black/70 to-transparent pt-6 pb-8 px-8 flex items-center justify-between z-50">
      <div className="flex items-center gap-3">
        {/* Real brand logo */}
        <Link to="/" className="flex items-center">
          <img 
            src="/is_logo_perfect.png" 
            alt="Identity Stores" 
            className="w-20 h-20 object-contain mix-blend-screen"
            style={{ mixBlendMode: 'screen' }}
          />
        </Link>
        <Link to="/">
          <h1 className="text-xl font-bold tracking-widest uppercase text-white hover:text-gray-300 transition-colors ml-2 bg-black/30 border border-white/10 px-4 py-2 rounded-lg backdrop-blur-md shadow-lg" style={{ letterSpacing: '0.15em' }}>
            Identity<span className="text-[#E01E2E]">Stores</span>
          </h1>
        </Link>
      </div>
      
      <ul className="flex items-center gap-8">
        <li>
          <Link 
            to="/" 
            className={`transition-all duration-300 font-semibold text-xs uppercase tracking-wider pb-1 relative ${
              location.pathname === '/' 
                ? 'text-[#E01E2E]' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span>Home</span>
            {location.pathname === '/' && (
              <span className="absolute bottom-[-6px] left-0 right-0 h-[2px] bg-[#E01E2E] shadow-[0_0_8px_rgba(220,30,46,0.6)]" />
            )}
          </Link>
        </li>
        <li>
          <Link 
            to="/dashboard" 
            className={`transition-all duration-300 font-semibold text-xs uppercase tracking-wider pb-1 relative ${
              location.pathname === '/dashboard' 
                ? 'text-[#E01E2E]' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <span>Dashboard</span>
            {location.pathname === '/dashboard' && (
              <span className="absolute bottom-[-6px] left-0 right-0 h-[2px] bg-[#E01E2E] shadow-[0_0_8px_rgba(220,30,46,0.6)]" />
            )}
          </Link>
        </li>
        <li>
          <Show when="signed-out">
            <SignInButton mode="modal" className="bg-[#E01E2E] hover:bg-[#C41230] text-white px-5 py-2 rounded-lg font-bold text-xs uppercase tracking-widest transition-all cursor-pointer shadow-[0_0_15px_rgba(220,30,46,0.4)]" />
          </Show>
          <Show when="signed-in">
            <div className="border border-white/20 rounded-full p-1 bg-black/40 backdrop-blur-md">
              <UserButton afterSignOutUrl="/" />
            </div>
          </Show>
        </li>
      </ul>
    </nav>
  );
};
export default Nav;
