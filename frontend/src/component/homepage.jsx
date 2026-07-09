import React from 'react';
import { useNavigate } from 'react-router-dom';

const Homepage = () => {
  const navigate = useNavigate();

  return (
    <div
      className="relative flex flex-col w-full h-screen max-h-screen overflow-hidden select-none"
      style={{ background: '#0a0a0a' }}
    >

      {/* ── Moving Clothing Container (In Flow) ── */}
      <div
        className="relative w-[130%] h-full flex-shrink-0 pointer-events-none"
        style={{
          left: '-15%',
          animation: 'panContainer 40s linear infinite alternate'
        }}
      >
        <img
          src="/clothing_grid_bg.png"
          alt="Clothing Grid"
          className="w-full h-full object-cover block"
          style={{ filter: 'contrast(1.15) saturate(1.2)' }}
        />
        
        {/* Floating inserted images */}
        <div className="absolute top-[25%] left-[10%] w-[120px] h-[170px] sm:w-[220px] sm:h-[300px] rounded-2xl overflow-hidden shadow-2xl transform -rotate-12 border border-white/10 opacity-90 hidden sm:block">
           <img src="/skull_design.jpg" alt="Skull Design" className="w-full h-full object-cover" />
        </div>
        <div className="absolute bottom-[20%] right-[10%] w-[140px] h-[190px] sm:w-[240px] sm:h-[320px] rounded-2xl overflow-hidden shadow-2xl transform rotate-6 border border-white/10 opacity-90 hidden sm:block">
           <img src="/spider_design.jpg" alt="Spider Design" className="w-full h-full object-cover" />
        </div>
        <div className="absolute top-[10%] right-[20%] w-[180px] h-[250px] rounded-2xl overflow-hidden shadow-2xl transform rotate-12 border border-white/10 opacity-80 hidden sm:block">
           <img src="/skull_design.jpg" alt="Skull Design" className="w-full h-full object-cover filter grayscale" />
        </div>
      </div>

      {/* ── Extremely subtle vignette so the edges aren't harsh, but keeping background 100% visible ── */}
      <div
        className="fixed inset-0 pointer-events-none z-[1]"
        style={{
          background: 'radial-gradient(ellipse 90% 90% at 50% 50%, transparent 40%, rgba(0,0,0,0.5) 100%)',
        }}
      />

      {/* ── Main hero content ── */}
      <div className="homepage-hero-content absolute inset-0 z-10 flex flex-col items-center justify-between text-center px-4 md:px-6 max-w-4xl w-full mx-auto pt-[6vh] pb-[8vh]">

        {/* Top Section (Visible on load) */}
        <div className="flex flex-col items-center">
          {/* Top badge */}
          <div
            className="inline-flex items-center gap-2.5 px-3 py-1 md:px-4 md:py-1.5 rounded-full mb-4 md:mb-5 text-[9px] md:text-[10px] uppercase tracking-[0.2em] md:tracking-[0.28em] font-semibold"
            style={{
              background: 'rgba(220,18,30,0.10)',
              border: '1px solid rgba(220,18,30,0.38)',
              color: '#ff5566',
              backdropFilter: 'blur(8px)',
            }}
          >
            {/* Pulsing dot via CSS animation */}
            <span
              style={{
                display: 'inline-block',
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: '#E01E2E',
                boxShadow: '0 0 8px #E01E2E',
                animation: 'badgePulse 2s ease-in-out infinite',
              }}
            />
            Premium Apparel Platform
          </div>

          {/* ── LOGO — blending seamlessly into the background ── */}
          <div 
            className="mb-4 p-4 rounded-2xl border border-white/5 shadow-2xl relative overflow-hidden"
            style={{
              background: 'rgba(255, 255, 255, 0.02)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
            }}
          >
            {/* Subtle inner glow for the glass effect */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none" />
            <img
              src="/is_logo_perfect.png"
              alt="Identity Stores Logo"
              className="object-contain mx-auto relative z-10"
              style={{ 
                width: '140px', 
                height: 'auto', 
                mixBlendMode: 'screen',
                opacity: 0.75,
                filter: 'drop-shadow(0 0 20px rgba(220,18,30,0.3))'
              }}
            />
          </div>

          {/* Brand heading */}
          <h1
            className="font-black uppercase leading-none mb-1"
            style={{
              fontSize: 'clamp(2rem, 5.5vw, 4rem)',
              letterSpacing: '0.20em',
              background: 'linear-gradient(180deg, #ffffff 0%, #e8e8e8 55%, #aaaaaa 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            IDENTITY
          </h1>
          <p
            className="font-bold uppercase tracking-[0.65em] mb-4"
            style={{ fontSize: 'clamp(0.65rem, 1.5vw, 0.85rem)', color: '#E01E2E', letterSpacing: '0.65em' }}
          >
            STORES
          </p>

          {/* Red rule divider */}
          <div className="flex items-center gap-3 w-full max-w-xs mx-auto">
            <div
              className="flex-1 h-px"
              style={{ background: 'linear-gradient(to right, transparent, rgba(220,18,30,0.6))' }}
            />
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
              <polygon points="7,1 13,13 1,13" fill="none" stroke="#E01E2E" strokeWidth="1.5"/>
            </svg>
            <div
              className="flex-1 h-px"
              style={{ background: 'linear-gradient(to left, transparent, rgba(220,18,30,0.6))' }}
            />
          </div>
        </div>

        {/* Bottom Section (Requires scrolling to see fully) */}
        <div className="flex flex-col items-center mt-4">
          {/* Tagline */}
          <p
            className="text-xs md:text-sm font-light leading-relaxed max-w-md mb-6"
            style={{ color: 'rgba(220,210,210,0.60)', letterSpacing: '0.035em' }}
          >
            Redefine your identity through premium apparel.
            <br className="hidden md:block" />
            Custom designs crafted for those who stand apart.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4">

          {/* Primary */}
          <button
            onClick={() => navigate('/dashboard')}
            className="group relative px-8 py-3 font-bold text-[10px] uppercase tracking-[0.18em] text-white cursor-pointer flex items-center gap-3 overflow-hidden transition-all duration-300 hover:-translate-y-0.5"
            style={{
              background: 'linear-gradient(135deg, #B80F1E 0%, #E01E2E 55%, #FF3344 100%)',
              boxShadow: '0 0 0 1px rgba(220,18,30,0.45), 0 6px 28px rgba(220,18,30,0.40)',
              borderRadius: '2px',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.boxShadow =
                '0 0 0 1px rgba(220,18,30,0.75), 0 10px 44px rgba(220,18,30,0.60)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.boxShadow =
                '0 0 0 1px rgba(220,18,30,0.45), 0 6px 28px rgba(220,18,30,0.40)';
            }}
          >
            {/* shimmer */}
            <span
              className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)' }}
            />
            <span>Launch Design Studio</span>
            <svg className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>

          {/* Ghost */}
          <button
            onClick={() => navigate('/dashboard')}
            className="px-8 py-3 font-semibold text-[10px] uppercase tracking-[0.18em] cursor-pointer transition-all duration-300 hover:-translate-y-0.5"
            style={{
              color: 'rgba(255,255,255,0.70)',
              border: '1px solid rgba(255,255,255,0.14)',
              background: 'rgba(255,255,255,0.04)',
              backdropFilter: 'blur(8px)',
              borderRadius: '2px',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'rgba(220,18,30,0.55)';
              e.currentTarget.style.color = '#fff';
              e.currentTarget.style.background = 'rgba(220,18,30,0.09)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)';
              e.currentTarget.style.color = 'rgba(255,255,255,0.70)';
              e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
            }}
          >
            Explore Collections
          </button>
        </div>

      </div> {/* End Bottom Section */}

    </div> {/* End Main hero content */}

      {/* ── Bottom tagline strip ── */}
      <div className="fixed bottom-5 inset-x-0 flex justify-center z-10 pointer-events-none">
        <p
          className="text-[9px] uppercase tracking-[0.40em] font-mono"
          style={{ color: 'rgba(200,200,200,0.22)' }}
        >
          Premium · Authentic · Identity
        </p>
      </div>

      {/* ── CSS Keyframes injected inline ── */}
      <style>{`
        @keyframes badgePulse {
          0%, 100% { opacity: 1; box-shadow: 0 0 8px #E01E2E; }
          50%       { opacity: 0.4; box-shadow: 0 0 18px #E01E2E; }
        }
        @keyframes panContainer {
          0%   { transform: translate(12%, 0); }
          50%  { transform: translate(-12%, 0); }
          100% { transform: translate(12%, 0); }
        }
        @media (min-width: 1024px) {
          .homepage-hero-content {
            zoom: 1.25;
            -moz-transform: scale(1.25);
            -moz-transform-origin: center center;
          }
        }
      `}</style>

    </div>
  );
};

export default Homepage;
