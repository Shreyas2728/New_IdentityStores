import React from 'react';
import { useAppContext } from '../../AppContext';
import { useEffect, useState } from 'react';
import {useNavigate} from 'react-router-dom'
const DropsView = ({ setCurrentView, setPreviewImage }) => {
  const [products, setproducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();  
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("http://localhost:3000/GetAllProduct");
        const data = await res.json();
        if (data && data.success && Array.isArray(data.product)) {
          setproducts(data.product);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);
  function handleproduct(id){
    console.log(id);
    navigate(`/dashboard/editor/${id}`);
  }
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
        {loading ? (
          [1, 2, 3].map((n) => (
            <div key={`skeleton-${n}`} className="group bg-zinc-900/50 border border-zinc-800/50 rounded-xl overflow-hidden animate-pulse shadow-xl">
              <div className="w-full h-[250px] bg-zinc-800/50" />
              <div className="p-6 flex justify-between items-center">
                <div className="flex-1 space-y-3">
                  <div className="h-4 bg-zinc-800/80 rounded w-2/3"></div>
                  <div className="h-3 bg-zinc-800/50 rounded w-1/3"></div>
                </div>
                <div className="w-10 h-10 bg-zinc-800/50 rounded-full"></div>
              </div>
            </div>
          ))
        ) : products.length === 0  ? (
          <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-16 h-16 text-zinc-600 mb-4 animate-pulse">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <h3 className="text-xl font-semibold text-white mb-2">No Drops Found</h3>
            <p className="text-zinc-500 max-w-sm">There are no drops available right now. Start designing your own custom garment!</p>
          </div>
        ) : (
          <>
            {products && products.map((drop) => (
              <div key={drop.id} onClick={()=>handleproduct(drop.id)} className="group bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:border-zinc-600 shadow-xl">
                <div className="w-full h-[250px] overflow-hidden relative group/thumb">
                  <img src={drop.image_url} alt={drop.name} className={`w-full h-full object-cover transition-all duration-500 ${drop.back_image_url ? 'group-hover/thumb:opacity-0 group-hover:scale-105' : 'group-hover:scale-105'}`} />
                  {drop.back_image_url && (
                    <img src={drop.back_image_url} alt="Back Design" className="absolute inset-0 w-full h-full object-cover opacity-0 transition-all duration-500 group-hover/thumb:opacity-100 group-hover:scale-105" />
                  )}
                </div>
                <div className="p-6 flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-1">{drop.name}</h3>
                    <p className="text-sm text-zinc-400">Rs {drop.price}</p>
                  </div>
                  <a href={drop.image_url} download target="_blank" rel="noreferrer" className="flex justify-center items-center w-10 h-10 bg-red-600/10 text-red-600 rounded-full transition-all duration-200 hover:bg-red-600 hover:text-white hover:-translate-y-0.5 hover:shadow-lg">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                  </a>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
};

export default DropsView;
