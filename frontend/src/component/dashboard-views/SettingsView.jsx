import React from 'react';

const SettingsView = ({ setCurrentView, theme, setTheme }) => {
  return (
    <div className="w-full h-full max-w-[1200px] p-8 flex flex-col z-10 overflow-y-auto">
      <div className="flex justify-between items-center mb-8 shrink-0">
        <button 
          onClick={() => setCurrentView('home')} 
          className="text-zinc-400 hover:text-zinc-100 transition-colors bg-zinc-900 hover:bg-zinc-800 p-2 rounded-full border border-zinc-800/50 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-black"
          aria-label="Go back"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        </button>
        <h2 className="text-3xl font-bold text-zinc-100">Settings</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-16">
        <div className="bg-zinc-900 border border-zinc-800/50 rounded-xl p-6 flex flex-col gap-6">
          <h3 className="text-xl font-semibold text-zinc-100 border-b border-zinc-800/50 pb-4">Edit Profile</h3>
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="font-medium text-zinc-300">Full Name</span>
              <input type="text" defaultValue="Identity User" className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 outline-none w-1/2" />
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium text-zinc-300">Email</span>
              <input type="email" defaultValue="user@identitystores.com" className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-zinc-100 outline-none w-1/2" />
            </div>
            <button className="bg-red-700 hover:bg-red-800 text-zinc-100 font-medium py-2 rounded-lg mt-2 transition-colors">Save Changes</button>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800/50 rounded-xl p-6 flex flex-col gap-6">
          <h3 className="text-xl font-semibold text-zinc-100 border-b border-zinc-800/50 pb-4">Appearance</h3>
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-medium text-zinc-300">Light Mode</span>
              <span className="text-sm text-zinc-500">Switch to a bright, clean theme</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" checked={theme === 'light'} onChange={() => setTheme(theme === 'light' ? 'dark' : 'light')} />
              <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-700"></div>
            </label>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800/50 rounded-xl p-6 flex flex-col gap-6">
          <h3 className="text-xl font-semibold text-zinc-100 border-b border-zinc-800/50 pb-4">Notifications</h3>
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-medium text-zinc-300">Email Alerts</span>
              <span className="text-sm text-zinc-500">Receive updates about your drops</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-700"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-medium text-zinc-300">SMS Notifications</span>
              <span className="text-sm text-zinc-500">Get text messages for shipping</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-700"></div>
            </label>
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800/50 rounded-xl p-6 flex flex-col gap-6">
          <h3 className="text-xl font-semibold text-zinc-100 border-b border-zinc-800/50 pb-4">System Permissions</h3>
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-medium text-zinc-300">Location Access</span>
              <span className="text-sm text-zinc-500">Used for estimating shipping</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-700"></div>
            </label>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-medium text-zinc-300">Analytics Tracking</span>
              <span className="text-sm text-zinc-500">Help us improve experience</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-700"></div>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
