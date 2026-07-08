import React, { useState } from 'react';

const Preview = ({ isOpen, onClose, frontImage, backImage, garmentDetails }) => {
  const [activeSlide, setActiveSlide] = useState('front');

  if (!isOpen) return null;

  const { style, size, color, text, font } = garmentDetails;

  const handleDownload = (imageSrc, fileName) => {
    if (!imageSrc) return;
    const link = document.createElement('a');
    link.href = imageSrc;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const currentImage = activeSlide === 'front' ? frontImage : backImage;
  const currentFileName = `custom_${style}_${activeSlide}.png`;

  const toggleSlide = () => {
    setActiveSlide(prev => (prev === 'front' ? 'back' : 'front'));
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 md:p-6 animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-zinc-900 border border-zinc-800/80 rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-hidden flex flex-col shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] transition-all duration-300 relative text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header / Title Bar */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-zinc-800/60 bg-zinc-950/40">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></div>
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-100">IdentityStores Proof Preview</h3>
              <p className="text-[10px] text-zinc-500 font-medium">Verify your customized layers before checkout</p>
            </div>
          </div>
          
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition-all cursor-pointer"
            aria-label="Close Preview"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Content Section */}
        <div className="flex-1 overflow-y-auto pt-4 pb-6 px-6 md:pt-4 md:pb-8 md:px-8 custom-scrollbar flex flex-col">
          
          {/* Slide Switcher Pill at Top */}
          <div className="flex bg-zinc-950 border border-zinc-800/80 p-1 rounded-full w-fit mx-auto mb-10 shrink-0">
            <button 
              onClick={() => setActiveSlide('front')} 
              className={`px-6 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${activeSlide === 'front' ? 'bg-red-700 text-white shadow-md' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              Front View
            </button>
            <button 
              onClick={() => setActiveSlide('back')} 
              className={`px-6 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${activeSlide === 'back' ? 'bg-red-700 text-white shadow-md' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              Back View
            </button>
          </div>

          {/* Slider Container Box */}
          <div className="relative flex-grow flex items-center justify-center min-h-[40vh] max-h-[50vh] p-2 group">
            
            {/* Left Sliding Arrow */}
            <button 
              onClick={toggleSlide}
              className="absolute left-0 top-1/2 -translate-y-1/2 bg-zinc-950/70 hover:bg-zinc-800/90 text-white p-2.5 rounded-full border border-zinc-800/80 transition-all hover:scale-105 active:scale-95 cursor-pointer z-10 shadow-lg"
              aria-label="Previous View"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-4 h-4">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
            </button>

            {/* Mockup Image - using object-contain to guarantee the full garment details fit without cropping */}
            <div className="w-full h-full flex items-center justify-center">
              {currentImage ? (
                <img 
                  src={currentImage} 
                  alt={`${activeSlide} View mockup`} 
                  className="max-w-full max-h-full object-contain transition-all duration-300 rounded-lg"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-zinc-500">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8 animate-pulse"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><circle cx="12" cy="10" r="3"></circle><path d="M12 2v8"></path></svg>
                  <span className="text-xs font-medium">Generating preview...</span>
                </div>
              )}
            </div>

            {/* Right Sliding Arrow */}
            <button 
              onClick={toggleSlide}
              className="absolute right-0 top-1/2 -translate-y-1/2 bg-zinc-950/70 hover:bg-zinc-800/90 text-white p-2.5 rounded-full border border-zinc-800/80 transition-all hover:scale-105 active:scale-95 cursor-pointer z-10 shadow-lg"
              aria-label="Next View"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-4 h-4">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>

          {/* Dots Indicator */}
          <div className="flex justify-center gap-2 mt-4">
            <button 
              onClick={() => setActiveSlide('front')}
              className={`w-2 h-2 rounded-full transition-all duration-200 cursor-pointer ${activeSlide === 'front' ? 'bg-red-500 w-4' : 'bg-zinc-700'}`}
              aria-label="Front View Slide"
            ></button>
            <button 
              onClick={() => setActiveSlide('back')}
              className={`w-2 h-2 rounded-full transition-all duration-200 cursor-pointer ${activeSlide === 'back' ? 'bg-red-500 w-4' : 'bg-zinc-700'}`}
              aria-label="Back View Slide"
            ></button>
          </div>

          {/* Design Specs Summary Grid */}
          <div className="mt-6 bg-zinc-950/50 rounded-xl p-5 border border-zinc-800/50 shrink-0">
            <h4 className="text-xs font-bold uppercase tracking-widest text-red-500 mb-3">Customization Specifications</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="flex flex-col gap-1">
                <span className="text-zinc-500 font-medium">Garment Style</span>
                <span className="text-zinc-200 capitalize font-semibold">{style === 'half' ? 'Half Sleeve' : style === 'full' ? 'Full Sleeve' : style}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-zinc-500 font-medium">Size</span>
                <span className="text-zinc-200 font-semibold">{size}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-zinc-500 font-medium">Garment Color</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <div 
                    className="w-4 h-4 rounded-full border border-zinc-700" 
                    style={{ backgroundColor: color === 'transparent' ? 'transparent' : color }}
                  ></div>
                  <span className="text-zinc-200 font-semibold uppercase">{color === 'transparent' ? 'Original / Transparent' : color}</span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-zinc-500 font-medium">Added Custom Text</span>
                <span className="text-zinc-200 font-semibold truncate" title={text || 'None'}>
                  {text ? `"${text}" (${font.replace(/['"]/g, '').split(',')[0].trim()})` : 'None Added'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 bg-zinc-950/80 border-t border-zinc-800/60 flex justify-between items-center gap-3">
          <button 
            onClick={() => handleDownload(currentImage, currentFileName)}
            className="flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white font-semibold transition-colors cursor-pointer bg-zinc-800 hover:bg-zinc-700 px-4 py-2.5 rounded-xl border border-zinc-700"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download PNG
          </button>
          
          <button 
            onClick={onClose}
            className="px-6 py-2.5 bg-red-700 hover:bg-red-800 text-white font-semibold rounded-xl text-xs transition-colors cursor-pointer shadow-md shadow-red-700/25"
          >
            Close Proof
          </button>
        </div>
      </div>
    </div>
  );
};

export default Preview;
