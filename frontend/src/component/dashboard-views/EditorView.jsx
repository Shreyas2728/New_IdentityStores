import React, { useState, useRef, useEffect } from 'react';

const EditorView = ({
  setCurrentView, garmentPhotos, garmentStyle, garmentView, garmentColor,
  designPos, designScale, designRotate, designOpacity,
  uploadedDesign, customText, textColor, textSize, textFont,
  textInputVal, setTextInputVal,
  handleDragStart, handleDragMove, handleDragEnd,
  setGarmentView, setGarmentStyle, setGarmentSize, garmentSize, setGarmentColor,
  setDesignScale, setDesignRotate, setDesignOpacity,
  setTextColor, setTextSize, setTextFont,
  setCustomText, handleSaveDesign
}) => {
  const [isColorPickerOpen, setIsColorPickerOpen] = useState(false);
  const colorPickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (colorPickerRef.current && !colorPickerRef.current.contains(event.target)) {
        setIsColorPickerOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex flex-col md:grid md:grid-cols-[1fr_350px] w-full h-full overflow-y-auto md:overflow-hidden relative z-10">
      {/* Mockup Stage */}
      <div className="bg-black flex justify-center items-center relative p-4 md:p-8 min-h-[50vh] md:min-h-0 md:h-full overflow-hidden shrink-0">
        <div className="relative w-[280px] h-[350px] md:w-[420px] md:h-[520px] flex justify-center items-center rounded-2xl overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)]">
          <img src={garmentPhotos[garmentStyle][garmentView]} className="absolute inset-0 w-full h-full object-cover rounded-2xl transition-opacity duration-300" alt="Garment Mockup" />
          <div className="absolute inset-0 w-full h-full mix-blend-multiply rounded-2xl pointer-events-none transition-colors duration-300" style={{ backgroundColor: garmentColor }}></div>
          
          <div 
            className="absolute z-10 flex flex-col items-center mix-blend-multiply origin-center w-[120px] md:w-[180px] cursor-grab active:cursor-grabbing border-2 border-dashed border-zinc-500/50 hover:border-zinc-500 rounded-lg p-2 transition-colors"
            style={{
              top: `calc(32% + ${designPos.y}px)`,
              left: `calc(50% + ${designPos.x}px)`,
              transform: `translate(-50%, -50%) scale(${designScale / 100}) rotate(${designRotate}deg)`,
              opacity: designOpacity / 100,
              touchAction: 'none'
            }}
            onMouseDown={handleDragStart}
            onMouseMove={handleDragMove}
            onMouseUp={handleDragEnd}
            onMouseLeave={handleDragEnd}
            onTouchStart={handleDragStart}
            onTouchMove={handleDragMove}
            onTouchEnd={handleDragEnd}
          >
            {/* Mobile Drag Indicator Icon */}
            {(uploadedDesign || customText) && (
              <div className="absolute -top-3 -right-3 bg-zinc-900 text-white rounded-full p-1.5 shadow-lg border border-zinc-700 pointer-events-none md:hidden">
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="5 9 2 12 5 15"></polyline>
                  <polyline points="9 5 12 2 15 5"></polyline>
                  <polyline points="19 9 22 12 19 15"></polyline>
                  <polyline points="9 19 12 22 15 19"></polyline>
                  <line x1="2" y1="12" x2="22" y2="12"></line>
                  <line x1="12" y1="2" x2="12" y2="22"></line>
                </svg>
              </div>
            )}
            {uploadedDesign && <img src={uploadedDesign} className="max-w-full max-h-[150px] md:max-h-[200px] object-contain pointer-events-none" alt="Uploaded Design" />}
            {customText && (
              <div className="mt-4 font-extrabold uppercase drop-shadow-md pointer-events-none" style={{ color: textColor, fontSize: `${textSize}px`, fontFamily: textFont }}>
                {customText}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Control Panel */}
      <div className="bg-zinc-900 border-t md:border-t-0 md:border-l border-zinc-800 p-6 flex flex-col gap-6 overflow-y-visible md:overflow-y-auto w-full md:h-full">
        <h2 className="text-2xl font-bold text-white font-black tracking-tight mb-2">Design Studio</h2>
        
        {/* Garment Style */}
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium text-zinc-400">Garment Style</label>
          <div className="flex gap-2 bg-white/5 p-1 rounded-lg mb-2">
            <button className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-colors ${garmentView === 'front' ? 'bg-red-700 text-white shadow-md' : 'text-zinc-400 hover:text-zinc-200'}`} onClick={() => setGarmentView('front')}>Front</button>
            <button className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-colors ${garmentView === 'back' ? 'bg-red-700 text-white shadow-md' : 'text-zinc-400 hover:text-zinc-200'}`} onClick={() => setGarmentView('back')}>Back</button>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'half', label: 'Half Sleeve', icon: <path d="M14,6 Q20,11 26,6 L34,10 L31,18 L29,16 L29,46 L11,46 L11,16 L9,18 L6,10 Z"/> },
              { id: 'full', label: 'Full Sleeve', icon: <path d="M16,6 Q20,11 24,6 L36,11 L37,28 L30,30 L29,46 L11,46 L10,30 L3,28 L4,11 Z"/> },
              { id: 'hood', label: 'Hoodie', icon: <path d="M14,8 Q20,13 26,8 L36,12 L37,30 L29,31 L29,46 L11,46 L11,31 L3,30 L4,12 Z M14,8 Q18,3 20,2 Q22,3 26,8 Q23,5 20,5 Q17,5 14,8 Z"/> },
              { id: 'tank', label: 'Tank Top', icon: <path d="M14,5 Q20,8 26,5 L28,7 Q24,10 23,11 L23,46 L17,46 L17,11 Q16,10 12,7 Z"/> }
            ].map(item => (
              <button 
                key={item.id} 
                onClick={() => setGarmentStyle(item.id)}
                className={`flex flex-col items-center gap-2 p-3 border rounded-xl text-xs font-medium transition-colors ${garmentStyle === item.id ? 'border-red-600 text-white bg-red-600/10' : 'border-zinc-800 text-zinc-400 hover:border-red-600/50 hover:text-zinc-200 bg-white/5'}`}
              >
                <svg viewBox="0 0 40 50" fill="currentColor" className="w-7 h-9 opacity-80"><path d={item.icon.props.d}/></svg>
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Size */}
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium text-zinc-400">Size</label>
          <div className="flex gap-2">
            {['S', 'M', 'L', 'XL', 'XXL'].map(s => (
              <button 
                key={s} 
                onClick={() => setGarmentSize(s)}
                className={`flex-1 py-2 border rounded-lg font-medium text-sm transition-colors ${garmentSize === s ? 'border-red-600 text-white bg-red-600' : 'border-zinc-800 text-zinc-300 hover:border-zinc-500'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Garment Color */}
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium text-zinc-400">Garment Color</label>
          <div className="flex flex-wrap gap-3">
            {['#ffffff', '#0f172a', '#ef4444', '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#64748b', '#1e1b4b'].map(c => (
              <button 
                key={c} 
                onClick={() => setGarmentColor(c === '#ffffff' ? 'transparent' : c)}
                className="w-8 h-8 rounded-full border-2 transition-transform hover:scale-110" 
                style={{ backgroundColor: c, borderColor: garmentColor === c || (garmentColor === 'transparent' && c === '#ffffff') ? '#fff' : 'rgba(255,255,255,0.2)' }}
              ></button>
            ))}
          </div>
        </div>

        {/* Sliders */}
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium text-zinc-400 flex justify-between">Design Scale: <span className="text-white">{designScale}%</span></label>
          <input type="range" min="10" max="200" value={designScale} onChange={e => setDesignScale(e.target.value)} className="w-full accent-red-600" />
        </div>
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium text-zinc-400 flex justify-between">Rotation: <span className="text-white">{designRotate}°</span></label>
          <input type="range" min="0" max="360" value={designRotate} onChange={e => setDesignRotate(e.target.value)} className="w-full accent-red-600" />
        </div>
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium text-zinc-400 flex justify-between">Opacity: <span className="text-white">{designOpacity}%</span></label>
          <input type="range" min="0" max="100" value={designOpacity} onChange={e => setDesignOpacity(e.target.value)} className="w-full accent-red-600" />
        </div>

        {/* Custom Text */}
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium text-zinc-400">Custom Text</label>
          <input type="text" placeholder="Type text here..." value={textInputVal} onChange={e => setTextInputVal(e.target.value)} className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white outline-none focus:border-red-600" />
          
          <div className="grid grid-cols-[1fr_1.5fr_1.5fr] gap-2 mt-2">
            <div className="flex flex-col gap-1 relative" ref={colorPickerRef}>
              <label className="text-xs text-zinc-400">Color</label>
              <button 
                onClick={() => setIsColorPickerOpen(!isColorPickerOpen)}
                className="w-full h-8 border border-zinc-800 cursor-pointer rounded transition-transform active:scale-95"
                style={{ backgroundColor: textColor }}
                aria-label="Toggle color picker"
              />
              {isColorPickerOpen && (
                <div className="absolute top-10 left-0 bg-zinc-950 border border-zinc-800 p-3 rounded-xl shadow-2xl z-50 flex flex-col gap-3 min-w-[180px]">
                  <div className="text-xs text-zinc-400 font-medium uppercase tracking-wider">Custom Color</div>
                  <div className="grid grid-cols-4 gap-2 mb-2">
                    {['#ffffff', '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#000000'].map(c => (
                      <button 
                        key={c} 
                        onClick={() => setTextColor(c)} 
                        className={`w-full aspect-square rounded-md border transition-transform hover:scale-110 ${textColor === c ? 'border-red-500 scale-110' : 'border-zinc-700'}`}
                        style={{ backgroundColor: c }} 
                        aria-label={`Select color ${c}`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-3 bg-black border border-zinc-800 p-2 rounded-lg">
                    <input type="color" value={textColor} onChange={e => setTextColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer border-none p-0 bg-transparent flex-shrink-0" />
                    <span className="text-sm text-zinc-300 font-mono uppercase tracking-wider">{textColor}</span>
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-zinc-400">Size</label>
              <input type="range" min="10" max="100" value={textSize} onChange={e => setTextSize(e.target.value)} className="w-full accent-red-600 mt-2" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs text-zinc-400">Font</label>
              <select value={textFont} onChange={e => setTextFont(e.target.value)} className="w-full p-1.5 bg-black border border-zinc-800 text-white rounded text-xs outline-none">
                <option value="'Inter', sans-serif">Inter</option>
                <option value="'Times New Roman', serif">Serif</option>
                <option value="'Courier New', monospace">Monospace</option>
                <option value="cursive">Cursive</option>
                <option value="Impact, sans-serif">Impact</option>
              </select>
            </div>
          </div>
          
          <div className="flex gap-2 mt-2">
            <button onClick={() => setCustomText(textInputVal)} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white py-2 rounded-lg font-medium transition-colors text-sm">Update Text</button>
            <button onClick={() => { setCustomText(''); setTextInputVal(''); }} className="flex-1 bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 py-2 rounded-lg font-medium transition-colors text-sm">Delete</button>
          </div>
        </div>

        <div className="flex gap-3 mt-6 pt-6 border-t border-zinc-800">
          <button onClick={handleSaveDesign} className="flex-2 flex justify-center items-center gap-2 bg-red-700 hover:bg-red-800 text-white py-3 px-4 rounded-xl font-medium transition-colors shadow-lg shadow-red-600/25 flex-grow">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
            Save & Add to Cart
          </button>
          <button onClick={() => setCurrentView('home')} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white py-3 px-4 rounded-xl font-medium transition-colors">Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default EditorView;
