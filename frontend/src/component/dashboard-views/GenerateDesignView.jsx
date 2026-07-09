import React, { useState } from 'react';

const GenerateDesignView = ({ setCurrentView }) => {
  const [prompt, setPrompt] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsSubmitting(true);
    // Simulate generating or processing the design prompt
    setTimeout(() => {
      setIsSubmitting(false);
      alert(`Prompt submitted: "${prompt}"`);
      // Optionally we could redirect them to the editor with this prompt, or show a success message
    }, 2000);
  };

  return (
    <div className="relative w-full h-full min-h-[500px] sm:min-h-[600px] flex items-center justify-center p-4 sm:p-6 md:p-12 overflow-hidden bg-transparent">
      {/* Dynamic Glowing Background Blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/10 rounded-full blur-[100px] pointer-events-none animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-red-800/10 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{ animationDelay: '2s' }}></div>

      {/* Main Glassmorphic Container */}
      <div className="relative z-10 w-full max-w-2xl bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-3xl p-5 sm:p-8 md:p-10 shadow-2xl flex flex-col gap-6 md:gap-8">
        
        {/* Header / Back Button */}
        <div className="flex items-center justify-between">
          <button 
            onClick={() => setCurrentView('home')} 
            className="text-zinc-400 hover:text-white transition-colors bg-zinc-900 hover:bg-zinc-800 p-2.5 rounded-full border border-zinc-800 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-black flex items-center justify-center cursor-pointer"
            aria-label="Go back"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
            </svg>
          </button>
          <div className="text-right">
            <span className="text-xs uppercase tracking-widest text-red-500 font-extrabold">AI Design Engine</span>
          </div>
        </div>

        {/* Title */}
        <div className="text-center md:text-left">
          <h2 className="text-4xl font-extrabold tracking-tight text-white mb-2">
            Create with <span className="bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent">AI Intelligence</span>
          </h2>
          <p className="text-zinc-400 text-sm md:text-base font-medium">
            Describe the design you want to wear, and our AI model will turn your text prompt into reality.
          </p>
        </div>

        {/* Prompt Input Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-6 w-full">
          <div className="flex flex-col gap-2">
            <label htmlFor="prompt-textarea" className="text-sm font-semibold text-zinc-300">
              Design Prompt
            </label>
            <textarea
              id="prompt-textarea"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="write a design prompt here"
              rows="5"
              className="w-full bg-black/40 border border-zinc-800 rounded-2xl p-4 text-white placeholder-zinc-600 focus:placeholder-zinc-500 focus:border-red-600 focus:ring-1 focus:ring-red-600 focus:outline-none transition-all duration-300 resize-none font-medium text-base shadow-inner leading-relaxed"
            />
          </div>

          {/* Submit / Generate Button */}
          <button
            type="submit"
            disabled={isSubmitting || !prompt.trim()}
            className="relative overflow-hidden w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-2xl py-4.5 px-6 font-bold text-lg shadow-lg shadow-red-900/30 transition-all duration-300 transform active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-3 cursor-pointer group"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating design...
              </>
            ) : (
              <>
                <svg className="w-5 h-5 transition-transform group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
                Generate Custom Design
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default GenerateDesignView;
