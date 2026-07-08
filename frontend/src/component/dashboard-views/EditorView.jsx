import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../../AppContext';
import { Stage, Layer, Image as KonvaImage, Text as KonvaText, Transformer, Rect } from 'react-konva';
import { DEFAULT_FONTS, loadGoogleFont } from './googleFonts';
import FontExplorerDrawer from './FontExplorerDrawer';
import Preview from './Preview';
import { authenicatedFetch } from "../../../utils/api"
import { useAuth } from '@clerk/react';
import { useParams } from 'react-router-dom';
const EditorView = ({ product }) => {
  const {getToken} =useAuth()
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  useEffect(() => {
    if (!id) return;

    const fetchCanvaElements = async () => {
      try {
        const response = await fetch(`http://localhost:3000/GetCanavaElements/${id}`);
        const data = await response.json();
        console.log("Fetched Canva Elements:", data);

        if (data.success && data.canva_elements && data.canva_elements.canvas_elements) {
          const elements = data.canva_elements.canvas_elements;

          elements.forEach(element => {
            if (element.type === 'text') {
              const textState = {
                text: element.text,
                fontFamily: element.fontFamily,
                fontStyle: element.fontStyle || '400',
                fontSize: element.fontSize,
                fill: element.fill,
                x: element.x,
                y: element.y,
                scaleX: element.scaleX,
                scaleY: element.scaleY,
                rotation: element.rotation,
                opacity: element.opacity
              };
              if (element.view === 'front') {
                setFrontTextConfig(textState);
              } else if (element.view === 'back') {
                setBackTextConfig(textState);
              }
            } else if (element.type === 'image') {
              const img = new window.Image();
              img.crossOrigin = 'anonymous';
              img.src = element.imageUrl;
              img.onload = () => {
                const imageState = {
                  id: element.id,
                  imageObj: img,
                  x: element.x,
                  y: element.y,
                  scaleX: element.scaleX,
                  scaleY: element.scaleY,
                  rotation: element.rotation,
                  opacity: element.opacity
                };
                if (element.view === 'front') {
                  setFrontImages(prev => {
                    if (prev.some(item => item.id === element.id)) return prev;
                    return [...prev, imageState];
                  });
                } else if (element.view === 'back') {
                  setBackImages(prev => {
                    if (prev.some(item => item.id === element.id)) return prev;
                    return [...prev, imageState];
                  });
                }
              };
            }
          });
        }
      } catch (error) {
        console.error("Error fetching Canva elements:", error);
      }
    };

    fetchCanvaElements();
  }, [id]);
  console.log(id);
  const { cartItems, setCartItems, savedDrops, setSavedDrops } = useAppContext();

  // Retrieve uploadedDesign from router state (if any)
  const uploadedDesign = location.state?.uploadedDesign || null;

  // Local Editor State
  const [garmentStyle, setGarmentStyle] = useState('half');
  const [garmentView, setGarmentView] = useState('front');
  const [garmentSize, setGarmentSize] = useState('M');
  const [garmentColor, setGarmentColor] = useState('transparent');

  // Custom uploader and design images array states for front and back views
  const [frontImages, setFrontImages] = useState([]);
  const [backImages, setBackImages] = useState([]);
  const fileInputRef = useRef(null);
  const [mockupAspectRatio, setMockupAspectRatio] = useState(3 / 4); // Default to 3:4 aspect ratio

  // Bi-directionally synced control panel states
  const [designScale, setDesignScale] = useState(100);
  const [designRotate, setDesignRotate] = useState(0);
  const [designOpacity, setDesignOpacity] = useState(100);
  const [customText, setCustomText] = useState('');
  const [textInputVal, setTextInputVal] = useState('');
  const [textColor, setTextColor] = useState('#ffffff');
  const [textSize, setTextSize] = useState(32);
  const [textBoldness, setTextBoldness] = useState(400);
  const [textFont, setTextFont] = useState("'Inter', sans-serif");
  const [customLoadedFonts, setCustomLoadedFonts] = useState([]);
  const [isFontModalOpen, setIsFontModalOpen] = useState(false);
  const [isEditingText, setIsEditingText] = useState(false);

  // Design Preview Modal States
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewFrontImage, setPreviewFrontImage] = useState('');
  const [previewBackImage, setPreviewBackImage] = useState('');
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);

  // React-Konva References
  const stageRef = useRef(null);
  const imageRef = useRef(null);
  const textRef = useRef(null);
  const transformerRef = useRef(null);
  const containerRef = useRef(null);

  // Selection state
  const [selectedId, setSelectedId] = useState(null);

  // Virtual Coordinate Space Dimensions
  const STAGE_VIRTUAL_HEIGHT = 400;
  const STAGE_VIRTUAL_WIDTH = STAGE_VIRTUAL_HEIGHT * mockupAspectRatio;

  // Responsive Stage size logic
  const [stageWidth, setStageWidth] = useState(180);
  const [stageHeight, setStageHeight] = useState(240);

  useEffect(() => {
    if (!containerRef.current) return;
    const updateSize = () => {
      setStageWidth(containerRef.current.clientWidth);
      setStageHeight(containerRef.current.clientHeight);
    };
    updateSize();

    // Monitor size of the printable zone relative to responsive container
    const observer = new ResizeObserver(updateSize);
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [mockupAspectRatio]);

  // Load active mockup image to dynamically determine its natural aspect ratio
  useEffect(() => {
    const imgUrl = garmentPhotos[garmentStyle]?.[garmentView];
    if (!imgUrl) return;

    const img = new window.Image();
    img.src = imgUrl;
    img.onload = () => {
      if (img.naturalWidth && img.naturalHeight) {
        setMockupAspectRatio(img.naturalWidth / img.naturalHeight);
      }
    };
  }, [garmentStyle, garmentView]);

  const scaleX = stageWidth / STAGE_VIRTUAL_WIDTH;
  const scaleY = stageHeight / STAGE_VIRTUAL_HEIGHT;

  // Design elements configuration states for front and back views
  const [frontTextConfig, setFrontTextConfig] = useState({
    x: 150,
    y: 280,
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    opacity: 1,
    text: null,
    fontSize: 24,
    fill: '#ffffff',
    fontFamily: "'Inter', sans-serif",
    fontStyle: '400',
  });

  const [backTextConfig, setBackTextConfig] = useState({
    x: 150,
    y: 280,
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    opacity: 1,
    text: null,
    fontSize: 24,
    fill: '#ffffff',
    fontFamily: "'Inter', sans-serif",
    fontStyle: '400',
  });

  // Dynamically select states based on active garment view
  const canvasImages = garmentView === 'front' ? frontImages : backImages;
  const setCanvasImages = garmentView === 'front' ? setFrontImages : setBackImages;
  const textConfig = garmentView === 'front' ? frontTextConfig : backTextConfig;
  const setTextConfig = garmentView === 'front' ? setFrontTextConfig : setBackTextConfig;

  const handleViewChange = (view) => {
    setSelectedId(null);
    setGarmentView(view);
  };

  const [textHeight, setTextHeight] = useState(0);
  const [frontTextHeight, setFrontTextHeight] = useState(30);
  const [backTextHeight, setBackTextHeight] = useState(30);

  // Measure text height to adjust vertical offset for centered rotation
  useEffect(() => {
    if (textRef.current) {
      const height = textRef.current.height();
      setTextHeight(height);
      if (garmentView === 'front') {
        setFrontTextHeight(height);
      } else {
        setBackTextHeight(height);
      }
    }
  }, [textConfig.text, textConfig.fontSize, textConfig.fontFamily, garmentView]);

  // Boundary definition in virtual stage coordinates
  const BOUNDS = {
    x: (STAGE_VIRTUAL_WIDTH - 230) / 2,
    y: 85,
    width: 230,
    height: 250
  };

  const isObjectOutOfBounds = (obj, type, view) => {
    const xMin = BOUNDS.x;
    const xMax = xMin + BOUNDS.width;
    const yMin = BOUNDS.y;
    const yMax = yMin + BOUNDS.height;

    let w = 0;
    let h = 0;
    if (type === 'image') {
      if (!obj.imageObj) return false;
      w = obj.imageObj.width * obj.scaleX;
      h = obj.imageObj.height * obj.scaleY;
    } else if (type === 'text') {
      if (!obj.text || obj.text.trim() === '') return false;
      w = 200 * obj.scaleX;
      const currentHeight = view === 'front' ? frontTextHeight : backTextHeight;
      h = currentHeight * obj.scaleY;
    }

    const theta = (obj.rotation * Math.PI) / 180;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);

    const corners = [
      { dx: -w / 2, dy: -h / 2 },
      { dx: w / 2, dy: -h / 2 },
      { dx: w / 2, dy: h / 2 },
      { dx: -w / 2, dy: h / 2 },
    ];

    for (const corner of corners) {
      const rx = corner.dx * cos - corner.dy * sin + obj.x;
      const ry = corner.dx * sin + corner.dy * cos + obj.y;

      if (rx < xMin - 0.01 || rx > xMax + 0.01 || ry < yMin - 0.01 || ry > yMax + 0.01) {
        return true;
      }
    }

    return false;
  };

  const activeViewHasOutOfBounds = (() => {
    const images = garmentView === 'front' ? frontImages : backImages;
    const text = garmentView === 'front' ? frontTextConfig : backTextConfig;
    for (const img of images) {
      if (isObjectOutOfBounds(img, 'image', garmentView)) return true;
    }
    if (text.text && isObjectOutOfBounds(text, 'text', garmentView)) {
      return true;
    }
    return false;
  })();

  const hasOutOfBounds = (() => {
    // Check front images
    for (const img of frontImages) {
      if (isObjectOutOfBounds(img, 'image', 'front')) return true;
    }
    // Check front text
    if (frontTextConfig.text && isObjectOutOfBounds(frontTextConfig, 'text', 'front')) {
      return true;
    }
    // Check back images
    for (const img of backImages) {
      if (isObjectOutOfBounds(img, 'image', 'back')) return true;
    }
    // Check back text
    if (backTextConfig.text && isObjectOutOfBounds(backTextConfig, 'text', 'back')) {
      return true;
    }
    return false;
  })();

  // Load initial uploadedDesign if passed
  useEffect(() => {
    if (uploadedDesign) {
      const img = new window.Image();
      img.src = uploadedDesign;
      img.onload = () => {
        const boundaryWidth = 180;
        const boundaryHeight = 330;
        const padding = 50;

        const maxW = boundaryWidth - padding;
        const maxH = boundaryHeight - padding;

        const scaleW = maxW / img.width;
        const scaleH = maxH / img.height;
        const scale = Math.min(scaleW, scaleH, 1.0);

        const newId = `image_${Date.now()}`;
        setFrontImages([{
          id: newId,
          imageObj: img,
          x: 150,
          y: 195,
          scaleX: scale,
          scaleY: scale,
          rotation: 0,
          opacity: 1,
        }]);
        setSelectedId(newId);
      };
    }
  }, [uploadedDesign]);

  // Sync selected element's parameters to control panel inputs
  useEffect(() => {
    if (selectedId && selectedId.startsWith('image_')) {
      const activeImg = canvasImages.find(img => img.id === selectedId);
      if (activeImg) {
        setDesignScale(Math.round(activeImg.scaleX * 100));
        setDesignRotate(Math.round(activeImg.rotation));
        setDesignOpacity(Math.round(activeImg.opacity * 100));
      }
    } else if (selectedId === 'text') {
      setDesignScale(Math.round(textConfig.scaleX * 100));
      setDesignRotate(Math.round(textConfig.rotation));
      setDesignOpacity(Math.round(textConfig.opacity * 100));
      setTextInputVal(textConfig.text);
      setTextColor(textConfig.fill);
      setTextSize(textConfig.fontSize);
      setTextBoldness(textConfig.fontStyle && !isNaN(parseInt(textConfig.fontStyle)) ? parseInt(textConfig.fontStyle) : 400);

      const font = textConfig.fontFamily;
      setTextFont(font);

      // Auto-register and load the font if it's a dynamic Google Font not yet registered
      const isSystemFont = font.includes('sans-serif') || font.includes('serif') || font.includes('monospace') || font === 'cursive';
      if (!isSystemFont) {
        const cleanName = font.replace(/['"]/g, '').split(',')[0].trim();
        const fontExists = DEFAULT_FONTS.some(f => f.value === font) || customLoadedFonts.some(f => f.name === cleanName);
        if (!fontExists) {
          setCustomLoadedFonts(prev => [...prev, { name: cleanName, value: font }]);
          loadGoogleFont(cleanName).then(() => {
            if (document.fonts) {
              document.fonts.load(`16px "${cleanName}"`).then(() => {
                if (stageRef.current) stageRef.current.batchDraw();
              });
            }
          }).catch(err => console.warn("Could not preload selected text font:", err));
        }
      }
    }
  }, [selectedId, canvasImages, textConfig.fontFamily, customLoadedFonts]);

  // Sync Transformer nodes selection
  useEffect(() => {
    if (transformerRef.current && stageRef.current) {
      if (selectedId && selectedId.startsWith('image_')) {
        const selectedNode = stageRef.current.findOne('#' + selectedId);
        if (selectedNode) {
          transformerRef.current.nodes([selectedNode]);
        } else {
          transformerRef.current.nodes([]);
        }
      } else if (selectedId === 'text' && textRef.current) {
        transformerRef.current.nodes([textRef.current]);
      } else {
        transformerRef.current.nodes([]);
      }
      transformerRef.current.getLayer().batchDraw();
    }
  }, [selectedId, textConfig.text, canvasImages]);

  // Handle control panel slider changes
  const handleScaleChange = (val) => {
    setDesignScale(val);
    const scaleFactor = val / 100;
    if (selectedId && selectedId.startsWith('image_')) {
      setCanvasImages(prev => prev.map(img =>
        img.id === selectedId ? { ...img, scaleX: scaleFactor, scaleY: scaleFactor } : img
      ));
    } else if (selectedId === 'text') {
      setTextConfig(prev => ({ ...prev, scaleX: scaleFactor, scaleY: scaleFactor }));
    }
  };

  const handleRotateChange = (val) => {
    setDesignRotate(val);
    const rotationDeg = parseInt(val) || 0;
    if (selectedId && selectedId.startsWith('image_')) {
      setCanvasImages(prev => prev.map(img =>
        img.id === selectedId ? { ...img, rotation: rotationDeg } : img
      ));
    } else if (selectedId === 'text') {
      setTextConfig(prev => ({ ...prev, rotation: rotationDeg }));
    }
  };

  const handleOpacityChange = (val) => {
    setDesignOpacity(val);
    const opacityVal = val / 100;
    if (selectedId && selectedId.startsWith('image_')) {
      setCanvasImages(prev => prev.map(img =>
        img.id === selectedId ? { ...img, opacity: opacityVal } : img
      ));
    } else if (selectedId === 'text') {
      setTextConfig(prev => ({ ...prev, opacity: opacityVal }));
    }
  };

  // Instant updates for font properties
  const handleColorChange = (valueOrEvent) => {
    const val = (valueOrEvent && typeof valueOrEvent === 'object' && 'target' in valueOrEvent)
      ? valueOrEvent.target.value
      : valueOrEvent;

    if (val) {
      setTextColor(val);
      setTextConfig(prev => ({ ...prev, fill: val }));
    }
  };

  const handleTextSizeChange = (size) => {
    const sz = parseInt(size) || 24;
    setTextSize(sz);
    setTextConfig(prev => ({ ...prev, fontSize: sz }));
  };

  const handleTextBoldnessChange = (boldness) => {
    const b = parseInt(boldness) || 400;
    setTextBoldness(b);
    setTextConfig(prev => ({ ...prev, fontStyle: String(b) }));
  };

  const handleTextFontChange = async (font) => {
    try {
      // If it's a dynamic Google font (doesn't contain typical system font fallbacks), load it dynamically
      const isSystemFont = font.includes('sans-serif') || font.includes('serif') || font.includes('monospace') || font === 'cursive';
      if (!isSystemFont) {
        const cleanName = font.replace(/['"]/g, '').split(',')[0].trim();
        await loadGoogleFont(cleanName);
        if (document.fonts) {
          await document.fonts.load(`16px "${cleanName}"`);
        }
      }
    } catch (err) {
      console.warn("Could not load selected Google Font dynamically:", err);
    }

    setTextFont(font);
    setTextConfig(prev => ({ ...prev, fontFamily: font }));

    // Trigger Konva batchDraw to render immediately
    if (stageRef.current) {
      stageRef.current.batchDraw();
    }
  };


  const handleDeleteText = () => {
    setCustomText('');
    setTextInputVal('');
    setTextConfig(prev => ({
      ...prev,
      text: null,
    }));
    if (selectedId === 'text') {
      setSelectedId(null);
    }
  };

  const handleImageUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new window.Image();
        console.log(img);
        img.src = event.target.result;
        console.log(img.src);
        img.onload = () => {
          const boundaryWidth = 180;
          const boundaryHeight = 330;
          const padding = 50;

          const maxW = boundaryWidth - padding;
          const maxH = boundaryHeight - padding;

          const scaleW = maxW / img.width;
          const scaleH = maxH / img.height;
          const scale = Math.min(scaleW, scaleH, 1.0);

          const newId = `image_${Date.now()}`;
          setCanvasImages(prev => [
            ...prev,
            {
              id: newId,
              imageObj: img,
              x: STAGE_VIRTUAL_WIDTH / 2,
              y: 195,
              scaleX: scale,
              scaleY: scale,
              rotation: 0,
              opacity: 1,
            }
          ]);
          setSelectedId(newId);
        };
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteImage = (id) => {
    setCanvasImages(prev => prev.filter(img => img.id !== id));
    if (selectedId === id) {
      setSelectedId(null);
    }
  };

  const bringToFront = (id) => {
    setCanvasImages(prev => {
      const item = prev.find(img => img.id === id);
      if (!item) return prev;
      const remaining = prev.filter(img => img.id !== id);
      return [...remaining, item];
    });
  };

  const sendToBack = (id) => {
    setCanvasImages(prev => {
      const item = prev.find(img => img.id === id);
      if (!item) return prev;
      const remaining = prev.filter(img => img.id !== id);
      return [item, ...remaining];
    });
  };

  const moveForward = (id) => {
    setCanvasImages(prev => {
      const index = prev.findIndex(img => img.id === id);
      if (index === -1 || index === prev.length - 1) return prev;
      const newArr = [...prev];
      [newArr[index], newArr[index + 1]] = [newArr[index + 1], newArr[index]];
      return newArr;
    });
  };

  const moveBackward = (id) => {
    setCanvasImages(prev => {
      const index = prev.findIndex(img => img.id === id);
      if (index === -1 || index === 0) return prev;
      const newArr = [...prev];
      [newArr[index], newArr[index - 1]] = [newArr[index - 1], newArr[index]];
      return newArr;
    });
  };

  // Garment photos mapping
  const garmentPhotos = {
    half: {
      front: '/front_mockup.webp',
      back: '/back_view.png',
    },
    full: {
      front: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=600&q=90',
      back: 'https://images.unsplash.com/photo-1618354691249-18772bb100fa?auto=format&fit=crop&w=600&q=90',
    },
    hood: {
      front: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?auto=format&fit=crop&w=600&q=90',
      back: 'https://images.unsplash.com/photo-1556821838-89c0b115cb9e?auto=format&fit=crop&w=600&q=90',
    },
    tank: {
      front: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=600&q=90',
      back: 'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=600&q=90',
    },
  };

  const compileMockupImage = async (view) => {
    try {
      const mockupImg = new window.Image();
      mockupImg.crossOrigin = 'anonymous';
      mockupImg.src = garmentPhotos[garmentStyle][view];

      await new Promise((resolve, reject) => {
        mockupImg.onload = resolve;
        mockupImg.onerror = reject;
      });

      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = mockupImg.width || 600;
      tempCanvas.height = mockupImg.height || 800;
      const ctx = tempCanvas.getContext('2d');

      // Draw background mockup
      ctx.drawImage(mockupImg, 0, 0, tempCanvas.width, tempCanvas.height);

      // Color/tint overlay if applicable
      if (garmentColor && garmentColor !== 'transparent') {
        ctx.save();
        ctx.fillStyle = garmentColor;
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        ctx.restore();
      }

      // Draw design layers for this view
      const canvasScale = tempCanvas.width / STAGE_VIRTUAL_WIDTH;
      const imagesToDraw = view === 'front' ? frontImages : backImages;
      const textToDraw = view === 'front' ? frontTextConfig : backTextConfig;

      // Draw images
      for (const img of imagesToDraw) {
        if (img.imageObj) {
          ctx.save();
          ctx.globalAlpha = img.opacity;

          const posX = img.x * canvasScale;
          const posY = img.y * canvasScale;
          ctx.translate(posX, posY);
          ctx.rotate((img.rotation * Math.PI) / 180);

          const dWidth = img.imageObj.width * img.scaleX * canvasScale;
          const dHeight = img.imageObj.height * img.scaleY * canvasScale;
          const offsetX = (img.imageObj.width / 2) * img.scaleX * canvasScale;
          const offsetY = (img.imageObj.height / 2) * img.scaleY * canvasScale;

          ctx.drawImage(img.imageObj, -offsetX, -offsetY, dWidth, dHeight);
          ctx.restore();
        }
      }

      // Draw text
      if (textToDraw && textToDraw.text !== null && textToDraw.text.trim() !== '') {
        ctx.save();
        ctx.globalAlpha = textToDraw.opacity;

        const posX = textToDraw.x * canvasScale;
        const posY = textToDraw.y * canvasScale;
        ctx.translate(posX, posY);
        ctx.rotate((textToDraw.rotation * Math.PI) / 180);

        const scaledFontSize = textToDraw.fontSize * textToDraw.scaleY * canvasScale;
        const fontWeight = textToDraw.fontStyle || '400';
        ctx.font = `${fontWeight} ${scaledFontSize}px ${textToDraw.fontFamily}`;
        ctx.fillStyle = textToDraw.fill;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const wrapText = (context, text, maxWidth) => {
          const words = text.split(' ');
          const lines = [];
          let currentLine = words[0] || '';

          for (let i = 1; i < words.length; i++) {
            const word = words[i];
            const width = context.measureText(currentLine + ' ' + word).width;
            if (width < maxWidth) {
              currentLine += ' ' + word;
            } else {
              lines.push(currentLine);
              currentLine = word;
            }
          }
          lines.push(currentLine);
          return lines;
        };

        const inputLines = textToDraw.text.split('\n');
        const allLines = [];
        const maxWidth = 200 * textToDraw.scaleX * canvasScale;

        for (const line of inputLines) {
          allLines.push(...wrapText(ctx, line, maxWidth));
        }

        const lineHeight = scaledFontSize * 1.2;
        const totalHeight = allLines.length * lineHeight;
        const startY = -totalHeight / 2 + lineHeight / 2;

        allLines.forEach((line, index) => {
          ctx.fillText(line, 0, startY + index * lineHeight);
        });

        ctx.restore();
      }

      return tempCanvas.toDataURL('image/png');
    } catch (err) {
      console.error(`Failed to compile mockup for view ${view}:`, err);
      // Fallback
      const activeImages = view === 'front' ? frontImages : backImages;
      return activeImages.length > 0 ? activeImages[0].imageObj.src : '';
    }
  };

  const handleOpenPreview = async () => {
    setIsGeneratingPreview(true);
    setIsPreviewOpen(true);
    setPreviewFrontImage('');
    setPreviewBackImage('');
    try {
      const [front, back] = await Promise.all([
        compileMockupImage('front'),
        compileMockupImage('back')
      ]);
      setPreviewFrontImage(front);
      setPreviewBackImage(back);
    } catch (err) {
      console.error("Failed to generate preview images:", err);
    } finally {
      setIsGeneratingPreview(false);
    }
  };

  const handleSaveDesign = async () => {
    try {
      // Compile both views in parallel
      const [combinedImageBase64, combinedImageBase64Back] = await Promise.all([
        compileMockupImage('front'),
        compileMockupImage('back')
      ]);
      console.log(combinedImageBase64, combinedImageBase64Back);
      let finalImageUrl = garmentPhotos[garmentStyle].front;
      if (finalImageUrl.startsWith('/')) {
        finalImageUrl = window.location.origin + finalImageUrl;
      }

      // Prepare individual elements layout data to send to the backend
      const elements = [];

      // Front Text
      if (frontTextConfig.text && frontTextConfig.text.trim() !== '') {
        elements.push({
          id: "text_layer_front",
          view: "front",
          type: "text",
          text: frontTextConfig.text,
          fontFamily: frontTextConfig.fontFamily,
          fontStyle: frontTextConfig.fontStyle || '400',
          fontSize: frontTextConfig.fontSize,
          fill: frontTextConfig.fill,
          x: frontTextConfig.x,
          y: frontTextConfig.y,
          scaleX: frontTextConfig.scaleX,
          scaleY: frontTextConfig.scaleY,
          rotation: frontTextConfig.rotation,
          opacity: frontTextConfig.opacity
        });
      }

      // Front Images
      frontImages.forEach((img) => {
        elements.push({
          id: img.id,
          view: "front",
          type: "image",
          imageUrl: img.imageObj.src,
          x: img.x,
          y: img.y,
          scaleX: img.scaleX,
          scaleY: img.scaleY,
          rotation: img.rotation,
          opacity: img.opacity
        });
      });

      // Back Text
      if (backTextConfig.text && backTextConfig.text.trim() !== '') {
        elements.push({
          id: "text_layer_back",
          view: "back",
          type: "text",
          text: backTextConfig.text,
          fontFamily: backTextConfig.fontFamily,
          fontStyle: backTextConfig.fontStyle || '400',
          fontSize: backTextConfig.fontSize,
          fill: backTextConfig.fill,
          x: backTextConfig.x,
          y: backTextConfig.y,
          scaleX: backTextConfig.scaleX,
          scaleY: backTextConfig.scaleY,
          rotation: backTextConfig.rotation,
          opacity: backTextConfig.opacity
        });
      }

      // Back Images
      backImages.forEach((img) => {
        elements.push({
          id: img.id,
          view: "back",
          type: "image",
          imageUrl: img.imageObj.src,
          x: img.x,
          y: img.y,
          scaleX: img.scaleX,
          scaleY: img.scaleY,
          rotation: img.rotation,
          opacity: img.opacity
        });
      });

      // Prepare product details payload for the database product service
      const productPayload = {
        name: `Custom ${garmentStyle.charAt(0).toUpperCase() + garmentStyle.slice(1)}`,
        category: "Apparel",
        price: 699, // Base price as a number
        image_url: finalImageUrl, // Fallback placeholder URL (fully qualified)
        description: `Customized garment with style: ${garmentStyle}, size: ${garmentSize}, color: ${garmentColor}`,
        design_base64: combinedImageBase64, // Sent to backend to decode and save locally
        design_base64_back: combinedImageBase64Back, // Sent to backend to decode and save locally
        canvas_elements: elements // Sent to backend to decode individual images
      };

      console.log("Saving customized design as a product in DB:", productPayload);

      // Call /createproduct endpoint in the backend
      const response = await fetch('http://localhost:3000/createproduct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productPayload)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to register product in database.");
      }

      console.log("Product successfully saved in database:", result.product);

      // Create the cart item with the returned database product UUID as product_id
      const newItem = {
        id: Date.now(), // Local cart entry ID
        product_id: result.product.id, // Database product UUID
        garment: garmentStyle,
        size: garmentSize,
        color: 'transparent', // Set transparent to avoid double-tinting in CartView
        frontImage: result.product.image_url || garmentPhotos[garmentStyle].front, // The merged mockup URL
        backImage: result.product.back_image_url || garmentPhotos[garmentStyle].back, // The merged back mockup URL
        designImage: '', // Already baked into frontImage/backImage
        timestamp: new Date().toLocaleDateString(),
        price: parseFloat(result.product.price) || 29.99,
        quantity: 1
      };
      console.log("Images path:" + result.product.image_url + " " + result.product.back_image_url);

      const cartpayload = {
        product_id: result.product.id,
        price: parseFloat(result.product.price),
        frontImage: result.product.image_url,
        backImage: result.product.back_image_url,
        quantity: 1,
        size: garmentSize,
      }
      
      //Calling the post method on the cart table to store the cart item
      const res=await authenicatedFetch("http://localhost:3000/addToCart",
        {
          method:'POST',
          headers:{
            'Content-Type':'application/json'
          },
          body:JSON.stringify(cartpayload)
        },
        getToken
      );
      setCartItems([newItem, ...cartItems]);
      alert('Design successfully added to Cart and saved in Drops!');
      navigate('/dashboard/cart');
    } catch (err) {
      console.error("Failed to save product:", err);
      alert(`Error saving design to cart: ${err.message}`);
    }
  };



  // Keyboard listener to delete selected element on Delete/Backspace key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Avoid deletion if the user is focused on any text input or textarea
      if (
        document.activeElement &&
        (document.activeElement.tagName === 'INPUT' ||
          document.activeElement.tagName === 'TEXTAREA')
      ) {
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedId) {
          if (selectedId.startsWith('image_')) {
            handleDeleteImage(selectedId);
          } else if (selectedId === 'text') {
            handleDeleteText();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, canvasImages, textConfig]);

  const getActiveThumbnail = () => {
    if (selectedId && selectedId.startsWith('image_')) {
      const img = canvasImages.find(item => item.id === selectedId);
      return img ? img.imageObj.src : null;
    }
    if (canvasImages.length > 0) {
      return canvasImages[canvasImages.length - 1].imageObj.src;
    }
    return null;
  };
  const activeThumbnail = getActiveThumbnail();

  const getTextareaStyle = () => {
    if (!textRef.current || !stageRef.current) return {};

    const textNode = textRef.current;
    const textPos = textNode.absolutePosition();

    const scaleXVal = scaleX || 1;
    const scaleYVal = scaleY || 1;
    const h = textHeight || 30;

    const width = 200 * textConfig.scaleX * scaleXVal;
    const height = h * textConfig.scaleY * scaleYVal + 10;

    return {
      position: 'absolute',
      top: `${textPos.y - (h / 2) * textConfig.scaleY * scaleYVal}px`,
      left: `${textPos.x - 100 * textConfig.scaleX * scaleXVal}px`,
      width: `${width}px`,
      height: `${height}px`,
      fontFamily: textConfig.fontFamily,
      fontWeight: textConfig.fontStyle || '400',
      fontSize: `${textConfig.fontSize * textConfig.scaleY * scaleYVal}px`,
      color: textConfig.fill,
      background: 'rgba(0, 0, 0, 0.45)',
      border: '1px dashed #ef4444',
      outline: 'none',
      resize: 'none',
      overflow: 'hidden',
      textAlign: 'center',
      transform: `rotate(${textNode.rotation()}deg)`,
      transformOrigin: 'center center',
      zIndex: 100,
      padding: '0px',
      margin: '0px',
      lineHeight: 1.2,
      borderRadius: '4px',
    };
  };

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-[1.3fr_1fr] w-full h-full overflow-y-auto lg:overflow-hidden relative z-10 bg-zinc-950 text-white">
      {/* Column 1: Editorial / Mockup Stage */}
      <div className="bg-black flex flex-col justify-center items-center relative p-4 md:p-6 min-h-[60vh] lg:min-h-0 lg:h-full overflow-hidden shrink-0 border-b lg:border-b-0 lg:border-r border-zinc-800">
        {/* Full Mockup Photo occupying the editorial section */}
        <div className="relative w-full h-full max-h-[85vh] aspect-[3/4] flex justify-center items-center bg-zinc-900 rounded-2xl overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] border border-zinc-800">
          <div
            style={{
              aspectRatio: mockupAspectRatio,
              width: mockupAspectRatio > 0.75 ? '100%' : 'auto',
              height: mockupAspectRatio > 0.75 ? 'auto' : '100%',
            }}
            className="relative max-w-full max-h-full flex justify-center items-center"
          >
            <img src={garmentPhotos[garmentStyle][garmentView]} className="absolute inset-0 w-full h-full object-contain transition-opacity duration-300" alt="Garment Mockup" />
            <div className="absolute inset-0 w-full h-full mix-blend-multiply pointer-events-none transition-colors duration-300" style={{ backgroundColor: garmentColor }}></div>

            {/* Warning overlay when active view has out-of-bounds objects */}
            {activeViewHasOutOfBounds && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 bg-red-950/90 border border-red-500/50 backdrop-blur-md px-4 py-2 rounded-full shadow-lg flex items-center gap-2 text-xs text-red-200 font-semibold animate-pulse select-none whitespace-nowrap">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4 text-red-500"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                <span>Design exceeds printable area</span>
              </div>
            )}

            {/* React-Konva Design Stage Overlay - positioned exactly on the full mockup */}
            <div
              ref={containerRef}
              className="absolute inset-0 z-10 pointer-events-auto"
            >
              <Stage
                width={stageWidth}
                height={stageHeight}
                scaleX={scaleX}
                scaleY={scaleY}
                ref={stageRef}
                onMouseDown={(e) => {
                  const clickedOnEmpty = e.target === e.target.getStage();
                  if (clickedOnEmpty) {
                    setSelectedId(null);
                  }
                }}
                onTouchStart={(e) => {
                  const clickedOnEmpty = e.target === e.target.getStage();
                  if (clickedOnEmpty) {
                    setSelectedId(null);
                  }
                }}
              >
                <Layer>
                  {/* Dashed Printable Area Border */}
                  <Rect
                    id="printable-boundary"
                    x={(STAGE_VIRTUAL_WIDTH - 190) / 2}
                    y={85}
                    width={190}
                    height={250}
                    stroke={activeViewHasOutOfBounds ? '#f43f5e' : '#ef4444'}
                    strokeWidth={activeViewHasOutOfBounds ? 2.5 : 1.5}
                    dash={activeViewHasOutOfBounds ? undefined : [6, 4]}
                    cornerRadius={6}
                    opacity={activeViewHasOutOfBounds ? 1.0 : 0.6}
                    listening={false}
                  />

                  {/* Uploaded Design Images */}
                  {canvasImages.map((img) => (
                    <KonvaImage
                      key={img.id}
                      id={img.id}
                      image={img.imageObj}
                      x={img.x}
                      y={img.y}
                      scaleX={img.scaleX}
                      scaleY={img.scaleY}
                      rotation={img.rotation}
                      opacity={img.opacity}
                      offsetX={img.imageObj.width / 2}
                      offsetY={img.imageObj.height / 2}
                      draggable
                      name={img.id}
                      onClick={() => setSelectedId(img.id)}
                      onTouchStart={() => setSelectedId(img.id)}
                      onDragEnd={(e) => {
                        setCanvasImages(prev => prev.map(item =>
                          item.id === img.id ? { ...item, x: e.target.x(), y: e.target.y() } : item
                        ));
                      }}
                      onTransformEnd={(e) => {
                        const node = e.target;
                        setCanvasImages(prev => prev.map(item =>
                          item.id === img.id ? {
                            ...item,
                            x: node.x(),
                            y: node.y(),
                            scaleX: node.scaleX(),
                            scaleY: node.scaleY(),
                            rotation: node.rotation()
                          } : item
                        ));
                        // Update sliders
                        setDesignScale(Math.round(node.scaleX() * 100));
                        setDesignRotate(Math.round(node.rotation()));
                      }}
                    />
                  ))}

                  {/* Custom Text */}
                  {textConfig.text !== null && (
                    <KonvaText
                      ref={textRef}
                      x={textConfig.x}
                      y={textConfig.y}
                      scaleX={textConfig.scaleX}
                      scaleY={textConfig.scaleY}
                      rotation={textConfig.rotation}
                      opacity={textConfig.opacity}
                      text={textConfig.text}
                      fontSize={textConfig.fontSize}
                      fill={textConfig.fill}
                      fontFamily={textConfig.fontFamily}
                      fontStyle={textConfig.fontStyle || '400'}
                      width={200}
                      offsetX={100}
                      offsetY={textHeight / 2}
                      align="center"
                      draggable
                      name="text"
                      visible={!isEditingText}
                      onDblClick={() => setIsEditingText(true)}
                      onDblTap={() => setIsEditingText(true)}
                      onClick={() => setSelectedId('text')}
                      onTouchStart={() => setSelectedId('text')}
                      onDragEnd={(e) => {
                        setTextConfig(prev => ({
                          ...prev,
                          x: e.target.x(),
                          y: e.target.y()
                        }));
                      }}
                      onTransformEnd={(e) => {
                        const node = e.target;
                        setTextConfig(prev => ({
                          ...prev,
                          x: node.x(),
                          y: node.y(),
                          scaleX: node.scaleX(),
                          scaleY: node.scaleY(),
                          rotation: node.rotation()
                        }));
                        // Update sliders
                        setDesignScale(Math.round(node.scaleX() * 100));
                        setDesignRotate(Math.round(node.rotation()));
                      }}
                    />
                  )}

                  {/* Transformer element */}
                  {selectedId && (
                    <Transformer
                      ref={transformerRef}
                      keepRatio={selectedId && selectedId.startsWith('image_')}
                      boundBoxFunc={(oldBox, newBox) => {
                        if (newBox.width < 20 || newBox.height < 20) {
                          return oldBox;
                        }
                        return newBox;
                      }}
                    />
                  )}
                </Layer>
              </Stage>
              {isEditingText && (
                <textarea
                  value={textConfig.text}
                  onChange={e => {
                    const val = e.target.value;
                    setTextConfig(prev => ({ ...prev, text: val }));
                    setCustomText(val);
                    setTextInputVal(val);
                  }}
                  onBlur={() => setIsEditingText(false)}
                  onKeyDown={e => {
                    if ((e.key === 'Enter' && !e.shiftKey) || e.key === 'Escape') {
                      e.preventDefault();
                      setIsEditingText(false);
                    }
                  }}
                  autoFocus
                  style={getTextareaStyle()}
                />
              )}
            </div>
          </div>
        </div>

        {/* View Switcher overlay (Front / Back) */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 bg-zinc-900/95 backdrop-blur-md p-1 rounded-full border border-zinc-800 shadow-xl z-20">
          <button className={`px-6 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer ${garmentView === 'front' ? 'bg-red-700 text-white shadow-lg' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'}`} onClick={() => handleViewChange('front')}>Front View</button>
          <button className={`px-6 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer ${garmentView === 'back' ? 'bg-red-700 text-white shadow-lg' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'}`} onClick={() => handleViewChange('back')}>Back View</button>
        </div>
      </div>

      {/* Column 2: Customization Controls & Summary Stack */}
      <div className="bg-zinc-950 p-6 flex flex-col gap-6 overflow-y-visible lg:overflow-y-auto w-full lg:h-full border-b lg:border-b-0 border-zinc-900">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-white">Customize Product</h2>
          <p className="text-zinc-400 text-xs mt-1">Refine your layout, upload graphic assets, and customize text styling.</p>
        </div>

        {/* Card 1: Upload Graphics */}
        <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl flex flex-col gap-3">
          <label className="text-sm font-semibold text-zinc-300">Upload Graphic Design</label>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-lg bg-black border border-zinc-800 overflow-hidden flex justify-center items-center shrink-0">
              {activeThumbnail ? (
                <img src={activeThumbnail} alt="Design thumbnail" className="w-full h-full object-contain" />
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6 text-zinc-600"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
              )}
            </div>
            <div className="flex-grow flex flex-col gap-2">
              <button
                onClick={() => fileInputRef.current.click()}
                className="w-full py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-medium rounded-lg text-xs transition-colors flex justify-center items-center gap-2 border border-zinc-700 cursor-pointer"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                Select Image File
              </button>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                className="hidden"
                onChange={handleImageUpload}
              />
              <p className="text-[10px] text-zinc-500">Supports PNG, JPEG, SVG. Transparent background is recommended.</p>
            </div>
          </div>
        </div>

        {/* Card 2: Garment Type */}
        <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl flex flex-col gap-3">
          <label className="text-sm font-semibold text-zinc-300">Garment Style</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'half', label: 'Half Sleeve', icon: <path d="M14,6 Q20,11 26,6 L34,10 L31,18 L29,16 L29,46 L11,46 L11,16 L9,18 L6,10 Z" /> },
              { id: 'full', label: 'Full Sleeve', icon: <path d="M16,6 Q20,11 24,6 L36,11 L37,28 L30,30 L29,46 L11,46 L10,30 L3,28 L4,11 Z" /> },
              { id: 'hood', label: 'Hoodie', icon: <path d="M14,8 Q20,13 26,8 L36,12 L37,30 L29,31 L29,46 L11,46 L11,31 L3,30 L4,12 Z M14,8 Q18,3 20,2 Q22,3 26,8 Q23,5 20,5 Q17,5 14,8 Z" /> },
              { id: 'tank', label: 'Tank Top', icon: <path d="M14,5 Q20,8 26,5 L28,7 Q24,10 23,11 L23,46 L17,46 L17,11 Q16,10 12,7 Z" /> }
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setGarmentStyle(item.id)}
                className={`flex flex-col items-center gap-2 p-3 border rounded-xl text-xs font-medium transition-colors cursor-pointer ${garmentStyle === item.id ? 'border-red-600 text-white bg-red-600/10' : 'border-zinc-800 text-zinc-400 hover:border-red-600/50 hover:text-zinc-200 bg-white/5'}`}
              >
                <svg viewBox="0 0 40 50" fill="currentColor" className="w-7 h-9 opacity-80"><path d={item.icon.props.d} /></svg>
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Card 3: Size selection */}
        <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl flex flex-col gap-3">
          <label className="text-sm font-semibold text-zinc-300">Size</label>
          <div className="flex gap-1.5">
            {['S', 'M', 'L', 'XL', 'XXL'].map(s => (
              <button
                key={s}
                onClick={() => setGarmentSize(s)}
                className={`flex-1 py-1.5 border rounded-lg font-medium text-xs transition-colors cursor-pointer ${garmentSize === s ? 'border-red-600 text-white bg-red-600' : 'border-zinc-800 text-zinc-300 hover:border-zinc-500'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Card 4: Custom Text */}
        <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl flex flex-col gap-3">
          <label className="text-sm font-semibold text-zinc-300">Custom Text</label>

          {textConfig.text === null ? (
            <button
              onClick={() => {
                const defaultText = 'Custom Text';
                setTextInputVal(defaultText);
                setCustomText(defaultText);
                setTextConfig(prev => ({
                  ...prev,
                  text: defaultText,
                  x: STAGE_VIRTUAL_WIDTH / 2,
                  y: 280,
                  fontSize: 24,
                  fill: textColor,
                  fontFamily: textFont,
                  fontStyle: String(textBoldness)
                }));
                setSelectedId('text');
                setIsEditingText(true); // Direct in-place editing!
              }}
              className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-medium rounded-lg text-xs transition-colors flex justify-center items-center gap-2 border border-zinc-700 cursor-pointer"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Add Custom Text Layer
            </button>
          ) : (
            <>
              {/* Edit Text on Mockup Button */}
              <button
                onClick={() => {
                  setSelectedId('text');
                  setIsEditingText(true); // Open direct editor overlay!
                }}
                className="w-full py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white font-medium rounded-lg text-xs transition-colors flex justify-center items-center gap-2 border border-zinc-700 cursor-pointer"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
                Edit Text on Mockup
              </button>

              {/* Color Picker Section */}
              <div className="flex flex-col gap-1.5 mt-1">
                <label className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Pick your color</label>
                <div className="flex items-center gap-3 bg-black border border-zinc-800 p-2 rounded-lg hover:border-zinc-700 transition-colors relative cursor-pointer">
                  <div onClick={handleColorChange} className="w-8 h-8 rounded-md overflow-hidden border border-zinc-700/50 relative">
                    <input
                      type="color"
                      value={textColor}
                      onChange={handleColorChange}
                      className="absolute -inset-2 w-[150%] h-[150%] p-0 border-none cursor-pointer scale-125"
                    />
                  </div>
                  <div className="flex flex-col select-none">
                    <span className="text-xs text-white font-medium">Click to select color</span>
                    <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider">{textColor}</span>
                  </div>
                </div>
              </div>

              {/* Size and Font Controls */}
              <div className="grid grid-cols-2 gap-3 mt-1">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Size</label>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={textSize}
                    onChange={e => handleTextSizeChange(e.target.value)}
                    className="w-full accent-red-600 mt-2 cursor-pointer"
                  />
                  <label className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider mt-2">Boldness</label>
                  <input
                    type="range"
                    min="100"
                    max="900"
                    step="100"
                    value={textBoldness}
                    onChange={e => handleTextBoldnessChange(e.target.value)}
                    className="w-full accent-red-600 mt-2 cursor-pointer"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Font</label>
                  <select
                    value={textFont}
                    onChange={e => {
                      if (e.target.value === '__EXPLORE_MORE__') {
                        setIsFontModalOpen(true);
                      } else {
                        handleTextFontChange(e.target.value);
                      }
                    }}
                    className="w-full p-1.5 bg-black border border-zinc-800 text-white rounded text-xs outline-none cursor-pointer"
                  >
                    <optgroup label="Default Fonts" className="bg-zinc-950 text-zinc-300">
                      {DEFAULT_FONTS.map(f => (
                        <option key={f.value} value={f.value}>{f.name}</option>
                      ))}
                    </optgroup>
                    {customLoadedFonts.length > 0 && (
                      <optgroup label="Loaded Google Fonts" className="bg-zinc-950 text-zinc-300">
                        {customLoadedFonts.map(f => (
                          <option key={f.value} value={f.value}>{f.name}</option>
                        ))}
                      </optgroup>
                    )}
                    <option value="__EXPLORE_MORE__" className="text-red-500 font-bold bg-zinc-950">✨ Explore More Fonts...</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleDeleteText}
                  className="w-full bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 py-2.5 rounded-lg font-medium transition-colors text-xs cursor-pointer flex justify-center items-center gap-1.5"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                  Remove Text Layer
                </button>
              </div>
            </>
          )}
        </div>

        {/* Card 5: Fine Adjustments (Selected Node details) */}
        <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <label className="text-sm font-semibold text-zinc-300">Layout Adjustments</label>
            <span className={`text-[10px] uppercase px-2 py-0.5 rounded-full font-bold ${selectedId ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-zinc-800 text-zinc-500'}`}>
              {selectedId ? `${selectedId} selected` : 'None selected'}
            </span>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className={`text-xs font-medium flex justify-between ${selectedId ? 'text-zinc-400' : 'text-zinc-600'}`}>
                Scale: <span className={selectedId ? 'text-white font-mono' : 'text-zinc-600'}>{designScale}%</span>
              </label>
              <input
                type="range"
                min="10"
                max="200"
                value={designScale}
                disabled={!selectedId}
                onChange={e => handleScaleChange(parseInt(e.target.value))}
                className={`w-full accent-red-600 disabled:opacity-30 ${selectedId ? 'cursor-pointer' : 'cursor-not-allowed'}`}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className={`text-xs font-medium flex justify-between ${selectedId ? 'text-zinc-400' : 'text-zinc-600'}`}>
                Rotation: <span className={selectedId ? 'text-white font-mono' : 'text-zinc-600'}>{designRotate}°</span>
              </label>
              <input
                type="range"
                min="0"
                max="360"
                value={designRotate}
                disabled={!selectedId}
                onChange={e => handleRotateChange(parseInt(e.target.value))}
                className={`w-full accent-red-600 disabled:opacity-30 ${selectedId ? 'cursor-pointer' : 'cursor-not-allowed'}`}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className={`text-xs font-medium flex justify-between ${selectedId ? 'text-zinc-400' : 'text-zinc-600'}`}>
                Opacity: <span className={selectedId ? 'text-white font-mono' : 'text-zinc-600'}>{designOpacity}%</span>
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={designOpacity}
                disabled={!selectedId}
                onChange={e => handleOpacityChange(parseInt(e.target.value))}
                className={`w-full accent-red-600 disabled:opacity-30 ${selectedId ? 'cursor-pointer' : 'cursor-not-allowed'}`}
              />
            </div>
          </div>
          {selectedId && selectedId.startsWith('image_') && (
            <div className="flex flex-col gap-2 mt-2">
              <button
                onClick={() => handleDeleteImage(selectedId)}
                className="w-full bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 py-2 rounded-lg font-medium transition-colors text-xs cursor-pointer flex justify-center items-center gap-1.5"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                Delete Selected Image
              </button>

              <div className="flex flex-col gap-1.5 mt-2 pt-2 border-t border-zinc-800/60">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Layer Order (Z-Index)</label>
                <div className="grid grid-cols-4 gap-1.5">
                  <button
                    onClick={() => bringToFront(selectedId)}
                    className="py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded text-[11px] font-semibold cursor-pointer text-center transition-colors border border-zinc-700/50"
                    title="Bring to Front"
                  >
                    To Front
                  </button>
                  <button
                    onClick={() => moveForward(selectedId)}
                    className="py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded text-[11px] font-semibold cursor-pointer text-center transition-colors border border-zinc-700/50"
                    title="Move Up"
                  >
                    Up
                  </button>
                  <button
                    onClick={() => moveBackward(selectedId)}
                    className="py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded text-[11px] font-semibold cursor-pointer text-center transition-colors border border-zinc-700/50"
                    title="Move Down"
                  >
                    Down
                  </button>
                  <button
                    onClick={() => sendToBack(selectedId)}
                    className="py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded text-[11px] font-semibold cursor-pointer text-center transition-colors border border-zinc-700/50"
                    title="Send to Back"
                  >
                    To Back
                  </button>
                </div>
              </div>
            </div>
          )}
          <p className="text-[10px] text-zinc-500 mt-1">Hint: Click on the image or text directly on the mockup to enable layout adjustments.</p>
        </div>

        {/* Section 6: Product Overview Summary Card */}
        <div className="mt-4 pt-6 border-t border-zinc-900 flex flex-col gap-4">
          <div>
            <h3 className="text-base font-bold tracking-tight text-white uppercase">Product Overview</h3>
            <div className="h-0.5 w-6 bg-red-600 mt-1"></div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col gap-4 shadow-xl">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] text-red-500 uppercase tracking-widest font-black">IdentityStores Drop</span>
                <h4 className="text-base font-bold text-white capitalize mt-0.5">
                  Custom {garmentStyle === 'half' ? 'Half Sleeve' : garmentStyle === 'full' ? 'Full Sleeve' : garmentStyle}
                </h4>
              </div>
              <span className="bg-white/5 border border-zinc-800 px-2.5 py-1 rounded-md text-xs font-bold text-zinc-300 uppercase tracking-wider">{garmentSize}</span>
            </div>

            <div className="h-px bg-zinc-800 w-full"></div>

            <div className="flex flex-col gap-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-zinc-400">Garment Style</span>
                <span className="text-white capitalize font-medium">{garmentStyle === 'half' ? 'Half Sleeve' : garmentStyle === 'full' ? 'Full Sleeve' : garmentStyle}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-zinc-400">Graphic Layer</span>
                <span className={`font-semibold ${canvasImages.length > 0 ? 'text-green-500' : 'text-zinc-500'}`}>
                  {canvasImages.length > 0
                    ? `${canvasImages.length} Image${canvasImages.length > 1 ? 's' : ''} Added`
                    : 'No Design Selected'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-zinc-400">Text Customization</span>
                <span className={`font-semibold ${textConfig.text ? 'text-green-500' : 'text-zinc-500'}`}>
                  {textConfig.text ? `"${textConfig.text.substring(0, 15)}${textConfig.text.length > 15 ? '...' : ''}"` : 'No Text Added'}
                </span>
              </div>
            </div>

            <div className="h-px bg-zinc-800 w-full"></div>

            <div className="flex justify-between items-baseline mt-1">
              <span className="text-sm font-bold text-zinc-400">Total Price</span>
              <div className="flex flex-col items-end">
                <span className="text-xl font-black text-red-500">$29.99</span>
                <span className="text-[10px] text-green-500 font-medium mt-0.5">Free standard shipping</span>
              </div>
            </div>
          </div>
        </div>

        {/* Preview Button */}
        <div className="mt-4 pt-4 border-t border-zinc-900">
          <button
            type="button"
            onClick={handleOpenPreview}
            className="w-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white py-3.5 px-4 rounded-xl font-bold transition-all duration-200 cursor-pointer flex justify-center items-center gap-2 text-sm"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-zinc-400 group-hover:text-white"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
            Preview Design
          </button>
        </div>

        {/* Action Button Panel */}
        <div className="flex flex-col sm:flex-row gap-3 mt-3.5 pt-3.5 border-t border-zinc-900">
          <button
            onClick={hasOutOfBounds ? undefined : handleSaveDesign}
            disabled={hasOutOfBounds}
            className={`flex-1 flex justify-center items-center gap-2 py-3.5 px-4 rounded-xl font-bold transition-all duration-200 text-sm font-semibold select-none ${hasOutOfBounds
                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700/50'
                : 'bg-red-700 hover:bg-red-800 text-white shadow-lg shadow-red-700/25 hover:shadow-red-700/40 active:scale-[0.99] cursor-pointer'
              }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
            {hasOutOfBounds ? 'Fix Out-of-Bounds Design' : 'Save & Add to Cart'}
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="sm:w-[120px] bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white py-3.5 rounded-xl font-semibold transition-colors cursor-pointer text-sm text-center"
          >
            Cancel
          </button>
        </div>
      </div>
      <FontExplorerDrawer
        isOpen={isFontModalOpen}
        onClose={() => setIsFontModalOpen(false)}
        currentFont={textFont}
        currentPreviewText={textInputVal || customText || 'IdentityStores'}
        onSelectFont={async (fontName) => {
          try {
            // Load and apply the font dynamically
            await loadGoogleFont(fontName);
            if (document.fonts) {
              await document.fonts.load(`16px "${fontName}"`);
            }

            // Register font in the dropdown list if not present
            if (!customLoadedFonts.some(f => f.name === fontName)) {
              setCustomLoadedFonts(prev => [...prev, { name: fontName, value: fontName }]);
            }

            setTextFont(fontName);
            setTextConfig(prev => ({ ...prev, fontFamily: fontName }));

            // Force redrawing the Konva stage for immediate feedback
            if (stageRef.current) {
              stageRef.current.batchDraw();
            }
          } catch (err) {
            console.error("Failed to select and load font:", err);
          }
        }}
      />
      <Preview
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        frontImage={previewFrontImage}
        backImage={previewBackImage}
        garmentDetails={{
          style: garmentStyle,
          size: garmentSize,
          color: garmentColor,
          text: frontTextConfig.text || backTextConfig.text || '',
          font: frontTextConfig.text ? frontTextConfig.fontFamily : (backTextConfig.text ? backTextConfig.fontFamily : "'Inter', sans-serif")
        }}
      />
    </div>
  );
};

export default EditorView;
