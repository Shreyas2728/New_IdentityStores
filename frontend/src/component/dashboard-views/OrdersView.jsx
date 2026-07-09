import React from 'react';

const OrdersView = ({ setCurrentView, orderTab, setOrderTab }) => {
  return (
    <div className="w-full h-full max-w-[1200px] p-8 flex flex-col z-10 overflow-y-auto">
      <div className="flex justify-between items-center mb-8 shrink-0">
        <h2 className="text-3xl font-bold text-zinc-100">Your Orders</h2>
        <button onClick={() => setCurrentView('home')} className="flex items-center gap-2 bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 text-zinc-100 px-4 py-2 rounded-lg cursor-pointer text-sm transition-colors hover:bg-white/10">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          Back
        </button>
      </div>

      <div className="flex gap-2 mb-6 border-b border-zinc-800/50 pb-2">
        {['present', 'recent', 'completed'].map(tab => (
          <button 
            key={tab}
            onClick={() => setOrderTab(tab)}
            className={`px-4 py-2 rounded-lg font-medium text-sm transition-all capitalize ${orderTab === tab ? 'bg-red-700 text-zinc-100' : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'}`}
          >
            {tab} Orders
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4 pb-16">
        {orderTab === 'present' && (
          <div className="flex bg-zinc-900 border border-zinc-800/50 rounded-xl p-4 items-center gap-6">
            <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-zinc-800">
              <img src="https://images.unsplash.com/photo-1556821840-3a63f15732ce?auto=format&fit=crop&w=150&q=80" alt="Order" className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col flex-grow">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-zinc-100">Custom Hoodie (L)</h3>
                <span className="px-3 py-1 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full text-xs font-semibold">Processing</span>
              </div>
              <p className="text-sm text-zinc-400 mb-2">Order #ORD-8821 • Placed Today</p>
              <p className="font-semibold text-zinc-100">$45.00</p>
            </div>
          </div>
        )}

        {orderTab === 'recent' && (
          <>
            <div className="flex bg-zinc-900 border border-zinc-800/50 rounded-xl p-4 items-center gap-6">
              <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-zinc-800">
                <img src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=150&q=80" alt="Order" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-zinc-100">Urban Tech Half Sleeve (M)</h3>
                  <span className="px-3 py-1 bg-red-600/20 text-red-500 border border-red-600/30 rounded-full text-xs font-semibold">Shipped</span>
                </div>
                <p className="text-sm text-zinc-400 mb-2">Order #ORD-8799 • Shipped Yesterday</p>
                <p className="font-semibold text-zinc-100">$32.50</p>
              </div>
            </div>
            <div className="flex bg-zinc-900 border border-zinc-800/50 rounded-xl p-4 items-center gap-6">
              <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-zinc-800">
                <img src="https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=150&q=80" alt="Order" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-lg font-semibold text-zinc-100">Neon Cyber Tank Top (S)</h3>
                  <span className="px-3 py-1 bg-red-600/20 text-red-500 border border-red-600/30 rounded-full text-xs font-semibold">Shipped</span>
                </div>
                <p className="text-sm text-zinc-400 mb-2">Order #ORD-8750 • Shipped 3 days ago</p>
                <p className="font-semibold text-zinc-100">$28.00</p>
              </div>
            </div>
          </>
        )}

        {orderTab === 'completed' && (
          <div className="flex bg-zinc-900 border border-zinc-800/50 rounded-xl p-4 items-center gap-6">
            <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-zinc-800">
              <img src="https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=150&q=80" alt="Order" className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col flex-grow">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-semibold text-zinc-100">Identity Core Full Sleeve (XL)</h3>
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full text-xs font-semibold">Delivered</span>
              </div>
              <p className="text-sm text-zinc-400 mb-2">Order #ORD-8610 • Delivered last week</p>
              <p className="font-semibold text-zinc-100">$38.00</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersView;
