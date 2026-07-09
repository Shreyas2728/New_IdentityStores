export const DEFAULT_FONTS = [
  { name: 'Inter', value: "'Inter', sans-serif" },
  { name: 'Serif', value: "'Times New Roman', serif" },
  { name: 'Monospace', value: "'Courier New', monospace" },
  { name: 'Cursive', value: 'cursive' },
  { name: 'Impact', value: 'Impact, sans-serif' }
];

/**
 * Dynamically loads a Google Font stylesheet if it hasn't been loaded already.
 * @param {string} fontName - The name of the font (e.g., "Playfair Display")
 */
export const loadGoogleFont = (fontName) => {
  // Strip quotes and sans-serif/serif fallbacks for URL construction
  const cleanFontName = fontName.replace(/['"]/g, '').split(',')[0].trim();
  const fontId = `google-font-${cleanFontName.replace(/\s+/g, '-').toLowerCase()}`;
  
  if (document.getElementById(fontId)) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.id = fontId;
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${cleanFontName.replace(/\s+/g, '+')}:wght@100;200;300;400;500;600;700;800;900&display=swap`;
    link.onload = () => resolve();
    link.onerror = () => reject(new Error(`Failed to load Google Font: ${cleanFontName}`));
    document.head.appendChild(link);
  });
};

/**
 * Fetches the list of all fonts from the official Google Web Fonts Developer API.
 * Requires the VITE_GOOGLE_FONTS_API_KEY environment variable.
 */
export const fetchGoogleFontsList = async () => {
  const apiKey = import.meta.env.VITE_GOOGLE_FONTS_API_KEY;
  if (!apiKey) {
    throw new Error('Google Fonts API Key is missing. Please add VITE_GOOGLE_FONTS_API_KEY to your frontend/.env file.');
  }

  const response = await fetch(`https://www.googleapis.com/webfonts/v1/webfonts?key=${apiKey}&sort=popularity`);
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to fetch Google Fonts: HTTP ${response.status}`);
  }

  const data = await response.json();
  return data.items || [];
};
