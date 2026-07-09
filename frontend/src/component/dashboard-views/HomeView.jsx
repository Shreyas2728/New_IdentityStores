import React from 'react';

const HomeView = ({ setCurrentView, uploadInputRef }) => {
  return (
    <div className="relative z-10 text-center p-4 md:p-8 flex flex-col items-center justify-center w-full h-full">
      <h1 className="text-4xl sm:text-6xl md:text-8xl font-black uppercase tracking-tight text-white mb-4 md:mb-6">
        Wear Your <br/><span className="text-red-500">Identity</span>
      </h1>
      <p className="text-zinc-400 text-sm sm:text-lg mb-6 md:mb-12 max-w-lg mx-auto font-medium">Design, customize, and order premium apparel that speaks for you. No limits.</p>
      <div className="flex flex-wrap justify-center gap-3 mt-2 md:mt-4">
        <button
          onClick={() => { setCurrentView('editor'); }}
          className="bg-white text-black rounded-xl p-3.5 sm:p-5 flex items-center justify-center gap-2 sm:gap-3 cursor-pointer transition-transform hover:-translate-y-1 w-[180px] sm:w-[220px] font-bold text-sm sm:text-lg shadow-lg"
        >
          <svg className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
          Upload Design
        </button>
        
        <button 
          onClick={() => setCurrentView('generate')}
          className="bg-red-600 text-white rounded-xl p-3.5 sm:p-5 flex items-center justify-center gap-2 sm:gap-3 cursor-pointer transition-transform hover:-translate-y-1 w-[180px] sm:w-[220px] font-bold text-sm sm:text-lg shadow-lg hover:bg-red-500"
        >
          <svg className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
          Generate Design
        </button>
        
        <button onClick={() => setCurrentView('drops')} className="bg-zinc-800 text-white rounded-xl p-3.5 sm:p-5 flex items-center justify-center gap-2 sm:gap-3 cursor-pointer transition-transform hover:-translate-y-1 w-[180px] sm:w-[220px] font-bold text-sm sm:text-lg shadow-lg hover:bg-zinc-700">
          <svg className="w-5 h-5 sm:w-6 sm:h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
          Explore Drops
        </button>
      </div>
    </div>
  );
};

export default HomeView;
