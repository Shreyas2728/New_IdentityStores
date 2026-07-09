import React, { useState, useEffect, useMemo, useRef } from 'react';
import { fetchGoogleFontsList, loadGoogleFont } from './googleFonts';

const FALLBACK_FONTS = [
  { family: "Roboto", category: "sans-serif" },
  { family: "Open Sans", category: "sans-serif" },
  { family: "Lato", category: "sans-serif" },
  { family: "Poppins", category: "sans-serif" },
  { family: "Montserrat", category: "sans-serif" },
  { family: "Playfair Display", category: "serif" },
  { family: "Lora", category: "serif" },
  { family: "Merriweather", category: "serif" },
  { family: "PT Serif", category: "serif" },
  { family: "Oswald", category: "sans-serif" },
  { family: "Raleway", category: "sans-serif" },
  { family: "Pacifico", category: "handwriting" },
  { family: "Caveat", category: "handwriting" },
  { family: "Dancing Script", category: "handwriting" },
  { family: "Lobster", category: "display" },
  { family: "Anton", category: "display" },
  { family: "Righteous", category: "display" },
  { family: "Abril Fatface", category: "display" },
  { family: "Bebas Neue", category: "display" },
  { family: "Cinzel", category: "serif" },
  { family: "Comfortaa", category: "display" },
  { family: "Fascinate", category: "display" },
  { family: "Fredricka the Great", category: "display" },
  { family: "Monoton", category: "display" },
  { family: "Press Start 2P", category: "display" },
  { family: "Sacramento", category: "handwriting" },
  { family: "Satisfy", category: "handwriting" },
  { family: "Special Elite", category: "display" },
  { family: "Yellowtail", category: "handwriting" },
  { family: "Roboto Mono", category: "monospace" },
  { family: "Fira Code", category: "monospace" },
  { family: "Courier Prime", category: "monospace" },
  { family: "JetBrains Mono", category: "monospace" }
];

// Lazy-loads font face stylesheet when the card mounts/displays
const FontCard = ({ font, previewText, onSelect, isActive }) => {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    loadGoogleFont(font.family)
      .then(() => {
        if (active) setLoaded(true);
      })
      .catch((err) => {
        console.warn(`Could not load font preview for ${font.family}:`, err);
      });
    return () => {
      active = false;
    };
  }, [font.family]);

  const fontStyle = loaded ? { fontFamily: `"${font.family}"` } : { fontFamily: 'sans-serif' };

  return (
    <div 
      onClick={() => onSelect(font.family)}
      className={`p-4 rounded-xl border flex flex-col justify-between gap-3 transition-all duration-200 cursor-pointer group ${
        isActive 
          ? 'border-red-600 bg-red-600/10 shadow-[0_0_12px_rgba(239,68,68,0.15)]' 
          : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700 hover:bg-zinc-900'
      }`}
    >
      <div className="flex justify-between items-start gap-2">
        <span className={`font-bold text-xs truncate transition-colors ${isActive ? 'text-white' : 'text-zinc-300 group-hover:text-white'}`}>
          {font.family}
        </span>
        <span className="text-[8px] uppercase px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 font-bold tracking-wider font-mono">
          {font.category}
        </span>
      </div>
      <div className="min-h-[45px] flex items-center justify-center border-t border-zinc-800/40 pt-2.5">
        <p 
          style={fontStyle} 
          className={`text-base text-center w-full break-all truncate transition-colors ${isActive ? 'text-red-400' : 'text-white'}`}
        >
          {previewText || font.family}
        </p>
      </div>
    </div>
  );
};

const FontExplorerDrawer = ({ isOpen, onClose, onSelectFont, currentFont, currentPreviewText }) => {
  const [fonts, setFonts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isFallbackMode, setIsFallbackMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [previewText, setPreviewText] = useState(currentPreviewText || 'Mockup Text');
  const [displayLimit, setDisplayLimit] = useState(30);

  const drawerRef = useRef(null);

  // Sync preview text if parent state changes
  useEffect(() => {
    if (currentPreviewText) {
      setPreviewText(currentPreviewText);
    }
  }, [currentPreviewText]);

  // Load fonts list when drawer is opened
  useEffect(() => {
    if (!isOpen) return;

    setLoading(true);
    setErrorMsg('');
    setIsFallbackMode(false);

    fetchGoogleFontsList()
      .then((items) => {
        setFonts(items);
        setLoading(false);
      })
      .catch((err) => {
        console.error("API Font fetch failed, using fallback list:", err);
        setFonts(FALLBACK_FONTS);
        setIsFallbackMode(true);
        if (!import.meta.env.VITE_GOOGLE_FONTS_API_KEY) {
          setErrorMsg("VITE_GOOGLE_FONTS_API_KEY is missing in your .env. Displaying fallback list.");
        } else {
          setErrorMsg("Failed to connect to Google Fonts API. Displaying fallback list.");
        }
        setLoading(false);
      });
  }, [isOpen]);

  // Filter fonts
  const filteredFonts = useMemo(() => {
    return fonts.filter((font) => {
      const matchesSearch = font.family.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || 
        font.category.toLowerCase().replace('-', '') === selectedCategory.toLowerCase().replace('-', '');
      return matchesSearch && matchesCategory;
    });
  }, [fonts, searchTerm, selectedCategory]);

  // Reset page limit when filter/search changes
  useEffect(() => {
    setDisplayLimit(30);
  }, [searchTerm, selectedCategory]);

  const visibleFonts = useMemo(() => {
    return filteredFonts.slice(0, displayLimit);
  }, [filteredFonts, displayLimit]);

  const activeCleanName = useMemo(() => {
    if (!currentFont) return '';
    return currentFont.replace(/['"]/g, '').split(',')[0].trim();
  }, [currentFont]);

  if (!isOpen) return null;

  return (
    <div 
      ref={drawerRef}
      className="absolute top-0 right-0 z-40 w-full lg:w-[43%] h-full bg-zinc-950 border-l border-zinc-900 flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.8)] animate-slide-in-right"
    >
      {/* Header */}
      <div className="p-5 border-b border-zinc-900 flex justify-between items-start shrink-0">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            Explore Google Fonts
            {isFallbackMode && (
              <span className="text-[8px] bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold">
                Fallback
              </span>
            )}
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">Click any font to preview it live on the garment mockup.</p>
        </div>
        <button 
          onClick={onClose}
          className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          aria-label="Close drawer"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      {/* Warnings */}
      {errorMsg && (
        <div className="bg-amber-500/5 border-b border-amber-500/10 px-5 py-2 flex items-center gap-2 shrink-0">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 text-amber-500 shrink-0"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          <span className="text-[9px] text-amber-400 font-medium leading-normal">{errorMsg}</span>
        </div>
      )}

      {/* Controls */}
      <div className="p-4 bg-zinc-950 border-b border-zinc-900 flex flex-col gap-3 shrink-0">
        <div className="grid grid-cols-2 gap-2">
          {/* Search */}
          <div className="relative">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input 
              type="text" 
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-white text-xs outline-none focus:border-red-600 transition-colors"
            />
          </div>
          {/* Custom Preview Text */}
          <input 
            type="text" 
            placeholder="Preview text..."
            value={previewText}
            onChange={(e) => setPreviewText(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-white text-xs outline-none focus:border-red-600 transition-colors"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-1 bg-zinc-900 p-0.5 rounded-lg border border-zinc-800 max-h-[100px] overflow-y-auto">
          {['all', 'sans-serif', 'serif', 'display', 'handwriting', 'monospace'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                selectedCategory === cat 
                  ? 'bg-red-700 text-white shadow' 
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {cat === 'sans-serif' ? 'Sans' : cat === 'serif' ? 'Serif' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Font Catalog */}
      <div className="flex-grow overflow-y-auto p-4 bg-zinc-950/20">
        {loading ? (
          <div className="h-full flex flex-col justify-center items-center gap-2">
            <div className="w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-zinc-500 text-[10px] font-bold">Fetching font list...</p>
          </div>
        ) : filteredFonts.length === 0 ? (
          <div className="h-full flex flex-col justify-center items-center gap-2 py-8">
            <p className="text-zinc-500 text-xs font-bold">No fonts found</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {visibleFonts.map((font) => (
                <FontCard 
                  key={font.family} 
                  font={font} 
                  previewText={previewText} 
                  onSelect={onSelectFont}
                  isActive={activeCleanName === font.family}
                />
              ))}
            </div>

            {filteredFonts.length > displayLimit && (
              <div className="flex justify-center pt-2 pb-6">
                <button
                  onClick={() => setDisplayLimit((prev) => prev + 20)}
                  className="px-4 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white rounded-lg text-[10px] font-bold tracking-wider transition-colors cursor-pointer"
                >
                  Show More ({filteredFonts.length - displayLimit} left)
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Drawer Action Bar */}
      <div className="p-4 border-t border-zinc-900 bg-zinc-950 shrink-0">
        <button
          onClick={onClose}
          className="w-full py-2.5 bg-red-700 hover:bg-red-800 text-white font-bold rounded-xl text-xs transition-colors shadow-lg shadow-red-700/10 cursor-pointer"
        >
          Done Select Font
        </button>
      </div>
    </div>
  );
};

export default FontExplorerDrawer;
