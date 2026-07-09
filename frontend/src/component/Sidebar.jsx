import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useClerk } from '@clerk/react';

const Sidebar = ({ isMobileSidebarOpen, setIsMobileSidebarOpen }) => {
  const location = useLocation();
  const { signOut } = useClerk();

  const isHomeActive = location.pathname === '/dashboard' || location.pathname === '/dashboard/';
  const isDropsActive = location.pathname.includes('/dashboard/drops');
  const isOrdersActive = location.pathname.includes('/dashboard/orders');
  const isCartActive = location.pathname.includes('/dashboard/cart');
  const isSettingsActive = location.pathname.includes('/dashboard/settings');

  return (
    <>
      {/* Mobile overlay */}
      {isMobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-zinc-950/80 z-40 md:hidden backdrop-blur-sm" 
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}
      <aside className={`fixed md:static inset-y-0 left-0 w-[260px] bg-zinc-950 border-r border-zinc-900 flex flex-col p-6 z-50 transform transition-transform duration-300 ease-in-out ${isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
      <Link to="/" onClick={() => setIsMobileSidebarOpen(false)} className="flex items-center gap-3 mb-12 cursor-pointer hover:opacity-80 transition-opacity">
        <div className="inline-flex justify-center items-center w-10 h-10">
          <img src="/is_logo_perfect.png" alt="IdentityStores Logo" className="max-w-full max-h-full object-contain" />
        </div>
        <h2 className="text-lg font-bold text-zinc-100 font-black tracking-tight">IdentityStores</h2>
      </Link>

      <nav className="flex flex-col gap-2 flex-grow">
        <Link
          to="/"
          onClick={() => setIsMobileSidebarOpen(false)}
          className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 text-left text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          Home
        </Link>
        <Link
          to="/dashboard"
          onClick={() => setIsMobileSidebarOpen(false)}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 text-left ${isHomeActive ? 'bg-red-600/10 text-red-600' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'}`}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7"></rect>
            <rect x="14" y="3" width="7" height="7"></rect>
            <rect x="14" y="14" width="7" height="7"></rect>
            <rect x="3" y="14" width="7" height="7"></rect>
          </svg>
          Dashboard
        </Link>
        <Link
          to="/dashboard/drops"
          onClick={() => setIsMobileSidebarOpen(false)}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 text-left ${isDropsActive ? 'bg-red-600/10 text-red-600' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'}`}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"></path>
          </svg>
          Products
        </Link>
        <Link
          to="/dashboard/orders"
          onClick={() => setIsMobileSidebarOpen(false)}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 text-left ${isOrdersActive ? 'bg-red-600/10 text-red-600' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'}`}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <path d="M16 10a4 4 0 0 1-8 0"></path>
          </svg>
          Orders
        </Link>
        <Link
          to="/dashboard/cart"
          onClick={() => setIsMobileSidebarOpen(false)}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 text-left ${isCartActive ? 'bg-red-600/10 text-red-600' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'}`}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
          Cart
        </Link>
      </nav>

      <div className="flex flex-col gap-2 mt-auto pt-6 border-t border-zinc-800">
        <Link
          to="/dashboard/settings"
          onClick={() => setIsMobileSidebarOpen(false)}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 text-left ${isSettingsActive ? 'bg-red-600/10 text-red-600' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'}`}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
          Settings
        </Link>
        <button
          onClick={() => signOut({ redirectUrl: '/' })}
          className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 text-left text-zinc-400 hover:bg-red-500/10 hover:text-red-500"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
          Log out
        </button>
      </div>
      </aside>
    </>
  );
};

export default Sidebar;
