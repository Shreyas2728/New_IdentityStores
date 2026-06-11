import React from 'react';
import { useAppContext } from '../../AppContext';

const DropsView = ({ setCurrentView, setPreviewImage }) => {
  const { savedDrops } = useAppContext();
  return (
    <div className="w-full h-full max-w-[1200px] p-8 flex flex-col z-10 overflow-y-auto">
      <div className="flex justify-between items-center mb-8 shrink-0">
        <h2 className="text-3xl font-bold text-white">Latest Drops</h2>
        <button onClick={() => setCurrentView('home')} className="flex items-center gap-2 bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 text-white px-4 py-2 rounded-lg cursor-pointer text-sm transition-colors hover:bg-white/10">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          Back
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-16">
        {[
          { title: "True Never Dies Skull Tee", time: "Dropped just now", img: "/skull_design.jpg" },
          { title: "Miles Morales Spider Hoodie", time: "Dropped just now", img: "/spider_design.jpg" },
          { title: "Neon Cyber Hoodie", time: "Dropped 2 days ago", img: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
          { title: "Identity Core Tee", time: "Dropped 5 days ago", img: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" },
          { title: "Urban Tech Jacket", time: "Dropped 1 week ago", img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80" }
        ].map((drop, idx) => (
          <div key={idx} className="group bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:border-zinc-600 shadow-xl">
            <div className="w-full h-[250px] overflow-hidden" onClick={() => setPreviewImage(drop.img)}>
              <img src={drop.img} alt={drop.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div className="p-6 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-white mb-1">{drop.title}</h3>
                <p className="text-sm text-zinc-400">{drop.time}</p>
              </div>
              <a href={drop.img} download target="_blank" rel="noreferrer" className="flex justify-center items-center w-10 h-10 bg-red-600/10 text-red-600 rounded-full transition-all duration-200 hover:bg-red-600 hover:text-white hover:-translate-y-0.5 hover:shadow-lg">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
              </a>
            </div>
          </div>
        ))}
        {savedDrops && savedDrops.map((drop, idx) => (
           <div key={`saved-${idx}`} className="group bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:border-zinc-600 shadow-xl">
           <div className="w-full h-[250px] overflow-hidden relative" style={{ backgroundColor: drop.color !== 'transparent' ? drop.color : '#f1f5f9' }} onClick={() => setPreviewImage(drop.frontImage)}>
             <img src={drop.frontImage} alt="Custom Design" className="w-full h-full object-cover mix-blend-multiply transition-transform duration-500 group-hover:scale-105" />
             <div className="absolute inset-0 w-full h-full pointer-events-none">
                 <img src={drop.designImage} className="w-full h-full object-cover" alt="Design overlay" />
             </div>
           </div>
           <div className="p-6 flex justify-between items-center">
             <div>
               <h3 className="text-lg font-semibold text-white mb-1">Custom {drop.garment.charAt(0).toUpperCase() + drop.garment.slice(1)} ({drop.size})</h3>
               <p className="text-sm text-zinc-400">Saved {drop.timestamp}</p>
             </div>
           </div>
         </div>
        ))}
      </div>
    </div>
  );
};

export default DropsView;
