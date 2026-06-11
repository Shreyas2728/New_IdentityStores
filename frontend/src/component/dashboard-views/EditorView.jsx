import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppContext } from '../../AppContext';
import { Stage, Layer, Image as KonvaImage, Text as KonvaText, Transformer, Rect } from 'react-konva';

const EditorView = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems, setCartItems, savedDrops, setSavedDrops } = useAppContext();

  // Retrieve uploadedDesign from router state (if any)
  const uploadedDesign = location.state?.uploadedDesign || null;

  // Local Editor State
  const [garmentStyle, setGarmentStyle] = useState('half');
  const [garmentView, setGarmentView] = useState('front');
  const [garmentSize, setGarmentSize] = useState('M');
  const [garmentColor, setGarmentColor] = useState('transparent');

  // Custom uploader and design images array state
  const [canvasImages, setCanvasImages] = useState([]);
  const fileInputRef = useRef(null);

  // Bi-directionally synced control panel states
  const [designScale, setDesignScale] = useState(100);
  const [designRotate, setDesignRotate] = useState(0);
  const [designOpacity, setDesignOpacity] = useState(100);
  const [customText, setCustomText] = useState('');
  const [textInputVal, setTextInputVal] = useState('');
  const [textColor, setTextColor] = useState('#ffffff');
  const [textSize, setTextSize] = useState(32);
  const [textFont, setTextFont] = useState("'Inter', sans-serif");

  // React-Konva References
  const stageRef = useRef(null);
  const imageRef = useRef(null);
  const textRef = useRef(null);
  const transformerRef = useRef(null);
  const containerRef = useRef(null);

  // Selection state
  const [selectedId, setSelectedId] = useState(null);

  // Virtual Coordinate Space Dimensions
  const STAGE_VIRTUAL_WIDTH = 300;
  const STAGE_VIRTUAL_HEIGHT = 400;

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
  }, []);

  const scaleX = stageWidth / STAGE_VIRTUAL_WIDTH;
  const scaleY = stageHeight / STAGE_VIRTUAL_HEIGHT;

  // Design elements configuration states
  const [textConfig, setTextConfig] = useState({
    x: STAGE_VIRTUAL_WIDTH / 2,
    y: 280,
    scaleX: 1,
    scaleY: 1,
    rotation: 0,
    opacity: 1,
    text: '',
    fontSize: 24,
    fill: '#ffffff',
    fontFamily: "'Inter', sans-serif",
  });

  const [textHeight, setTextHeight] = useState(0);

  // Measure text height to adjust vertical offset for centered rotation
  useEffect(() => {
    if (textRef.current) {
      setTextHeight(textRef.current.height());
    }
  }, [textConfig.text, textConfig.fontSize, textConfig.fontFamily]);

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
        setCanvasImages([{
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
      setTextFont(textConfig.fontFamily);
    }
  }, [selectedId, canvasImages]);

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
  const handleColorChange = (color) => {
    setTextColor(color);
    setTextConfig(prev => ({ ...prev, fill: color }));
  };

  const handleTextSizeChange = (size) => {
    const sz = parseInt(size) || 24;
    setTextSize(sz);
    setTextConfig(prev => ({ ...prev, fontSize: sz }));
  };

  const handleTextFontChange = (font) => {
    setTextFont(font);
    setTextConfig(prev => ({ ...prev, fontFamily: font }));
  };

  const handleUpdateText = () => {
    setCustomText(textInputVal);
    setTextConfig(prev => ({
      ...prev,
      text: textInputVal,
      fill: textColor,
      fontSize: parseInt(textSize) || 24,
      fontFamily: textFont
    }));
    setSelectedId('text');
  };

  const handleDeleteText = () => {
    setCustomText('');
    setTextInputVal('');
    setTextConfig(prev => ({
      ...prev,
      text: '',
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
        img.src = event.target.result;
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
              x: 150,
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
      front: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=90',
      back: 'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?auto=format&fit=crop&w=600&q=90',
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

  const handleSaveDesign = async () => {
    try {
      // 1. Export combined design image from Konva Stage (temporarily deselecting Transformer)
      let combinedImageBase64 = canvasImages.length > 0 ? canvasImages[0].imageObj.src : '';

      if (stageRef.current) {
        // Deselect nodes for drawing
        const activeTransformer = transformerRef.current;
        const originalNodes = activeTransformer ? activeTransformer.nodes() : [];
        if (activeTransformer) {
          activeTransformer.nodes([]);
        }
        stageRef.current.draw();

        // Get transparent data URL
        combinedImageBase64 = stageRef.current.toDataURL({ pixelRatio: 2 });

        // Restore selection
        if (activeTransformer && originalNodes.length > 0) {
          activeTransformer.nodes(originalNodes);
          stageRef.current.draw();
        }
      }

      // 2. Prepare product details payload for the database product service
      const productPayload = {
        name: `Custom ${garmentStyle.charAt(0).toUpperCase() + garmentStyle.slice(1)}`,
        category: "Apparel",
        price: 29.99, // Base price as a number
        stock: 100,   // Default stock count
        image_url: garmentPhotos[garmentStyle].front, // A valid URL that passes Zod z.string().url()
        description: `Customized garment with style: ${garmentStyle}, size: ${garmentSize}, color: ${garmentColor}`
      };

      console.log("Saving customized design as a product in DB:", productPayload);

      // 3. Call /createproduct endpoint in the backend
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

      // 4. Create the cart item with the returned database product UUID as product_id
      const newItem = {
        id: Date.now(), // Local cart entry ID
        product_id: result.product.id, // Database product UUID
        garment: garmentStyle,
        size: garmentSize,
        color: garmentColor,
        frontImage: garmentPhotos[garmentStyle].front,
        designImage: combinedImageBase64, // Combined image with design and text
        timestamp: new Date().toLocaleDateString(),
        price: parseFloat(result.product.price) || 29.99,
        quantity: 1
      };

      setSavedDrops([newItem, ...savedDrops]);
      setCartItems([newItem, ...cartItems]);
      alert('Design successfully added to Cart and saved in Drops!');
      navigate('/dashboard/cart');
    } catch (err) {
      console.error("Failed to save product:", err);
      alert(`Error saving design to cart: ${err.message}`);
    }
  };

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

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-[1.3fr_1fr] w-full h-full overflow-y-auto lg:overflow-hidden relative z-10 bg-zinc-950 text-white">
      {/* Column 1: Editorial / Mockup Stage */}
      <div className="bg-black flex flex-col justify-center items-center relative p-4 md:p-6 min-h-[60vh] lg:min-h-0 lg:h-full overflow-hidden shrink-0 border-b lg:border-b-0 lg:border-r border-zinc-800">
        {/* Full Mockup Photo occupying the editorial section */}
        <div className="relative w-full h-full max-h-[85vh] aspect-[3/4] flex justify-center items-center bg-zinc-900 rounded-2xl overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] border border-zinc-800">
          <img src={garmentPhotos[garmentStyle][garmentView]} className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300" alt="Garment Mockup" />
          <div className="absolute inset-0 w-full h-full mix-blend-multiply pointer-events-none transition-colors duration-300" style={{ backgroundColor: garmentColor }}></div>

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
                  x={60}
                  y={30}
                  width={180}
                  height={330}
                  stroke="#ef4444" // red-500 for clear canvas bounds
                  strokeWidth={1.5}
                  dash={[6, 4]}
                  cornerRadius={6}
                  opacity={0.6}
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
                {textConfig.text && (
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
                    width={200}
                    offsetX={100}
                    offsetY={textHeight / 2}
                    align="center"
                    draggable
                    name="text"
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
          </div>
        </div>

        {/* View Switcher overlay (Front / Back) */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 bg-zinc-900/95 backdrop-blur-md p-1 rounded-full border border-zinc-800 shadow-xl z-20">
          <button className={`px-6 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer ${garmentView === 'front' ? 'bg-red-700 text-white shadow-lg' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'}`} onClick={() => setGarmentView('front')}>Front View</button>
          <button className={`px-6 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer ${garmentView === 'back' ? 'bg-red-700 text-white shadow-lg' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'}`} onClick={() => setGarmentView('back')}>Back View</button>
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

        {/* Card 3: Color & Size selection */}
        <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-3">
            <label className="text-sm font-semibold text-zinc-300">Garment Color</label>
            <div className="flex flex-wrap gap-2.5">
              {['#ebddddff', '#0f172a', '#ef4444', '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#64748b', '#1e1b4b'].map(c => (
                <button
                  key={c}
                  onClick={() => setGarmentColor(c === '#ffffff' ? 'transparent' : c)}
                  className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer"
                  style={{ backgroundColor: c, borderColor: garmentColor === c || (garmentColor === 'transparent' && c === '#ffffff') ? '#fff' : 'rgba(255,255,255,0.2)' }}
                ></button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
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
        </div>

        {/* Card 4: Custom Text */}
        <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl flex flex-col gap-3">
          <label className="text-sm font-semibold text-zinc-300">Custom Text</label>
          <input
            type="text"
            placeholder="Type text here..."
            value={textInputVal}
            onChange={e => setTextInputVal(e.target.value)}
            className="w-full bg-black border border-zinc-800 rounded-lg px-4 py-3 text-white text-sm outline-none focus:border-red-600"
          />

          <div className="grid grid-cols-[1fr_1.5fr_1.5fr] gap-2 mt-1">
            <div className="flex flex-col gap-1 relative" ref={colorPickerRef}>
              <label className="text-[10px] text-zinc-400">Color</label>
              <button
                onClick={() => setIsColorPickerOpen(!isColorPickerOpen)}
                className="w-full h-8 border border-zinc-800 cursor-pointer rounded transition-transform active:scale-95 bg-transparent"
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
                        onClick={() => handleColorChange(c)}
                        className={`w-full aspect-square rounded-md border transition-transform hover:scale-110 cursor-pointer ${textColor === c ? 'border-red-500 scale-110' : 'border-zinc-700'}`}
                        style={{ backgroundColor: c }}
                        aria-label={`Select color ${c}`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-3 bg-black border border-zinc-800 p-2 rounded-lg">
                    <input
                      type="color"
                      value={textColor}
                      onChange={e => handleColorChange(e.target.value)}
                      className="w-8 h-8 rounded cursor-pointer border-none p-0 bg-transparent flex-shrink-0"
                    />
                    <span className="text-sm text-zinc-300 font-mono uppercase tracking-wider">{textColor}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-zinc-400">Size</label>
              <input
                type="range"
                min="10"
                max="100"
                value={textSize}
                onChange={e => handleTextSizeChange(e.target.value)}
                className="w-full accent-red-600 mt-2 cursor-pointer"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-zinc-400">Font</label>
              <select
                value={textFont}
                onChange={e => handleTextFontChange(e.target.value)}
                className="w-full p-1.5 bg-black border border-zinc-800 text-white rounded text-xs outline-none cursor-pointer"
              >
                <option value="'Inter', sans-serif">Inter</option>
                <option value="'Times New Roman', serif">Serif</option>
                <option value="'Courier New', monospace">Monospace</option>
                <option value="cursive">Cursive</option>
                <option value="Impact, sans-serif">Impact</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 mt-2">
            <button onClick={handleUpdateText} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white py-2 rounded-lg font-medium transition-colors text-xs cursor-pointer">Update Text</button>
            <button onClick={handleDeleteText} className="flex-1 bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 py-2 rounded-lg font-medium transition-colors text-xs cursor-pointer">Delete</button>
          </div>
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
                <span className="text-zinc-400">Garment Color</span>
                <div className="flex items-center gap-1.5">
                  {garmentColor === 'transparent' ? (
                    <span className="text-white font-medium">Transparent / White</span>
                  ) : (
                    <>
                      <span className="w-3 h-3 rounded-full border border-white/20" style={{ backgroundColor: garmentColor }}></span>
                      <span className="text-white font-mono uppercase">{garmentColor}</span>
                    </>
                  )}
                </div>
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

        {/* Action Button Panel */}
        <div className="flex flex-col sm:flex-row gap-3 mt-4 pt-4 border-t border-zinc-900">
          <button
            onClick={handleSaveDesign}
            className="flex-1 flex justify-center items-center gap-2 bg-red-700 hover:bg-red-800 text-white py-3.5 px-4 rounded-xl font-bold transition-all duration-200 shadow-lg shadow-red-700/25 hover:shadow-red-700/40 active:scale-[0.99] cursor-pointer text-sm font-semibold"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
            Save & Add to Cart
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="sm:w-[120px] bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white py-3.5 rounded-xl font-semibold transition-colors cursor-pointer text-sm text-center"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditorView;
