import React, { useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import JSZip from 'jszip';
import { 
  Upload, 
  Download, 
  Palette, 
  Type, 
  Sparkles,
  Trash2,
  Loader2,
  Monitor,
  Move3d,
  RefreshCcw,
  Globe,
  Image as ImageIcon,
  Shapes,
  Grid3X3
} from 'lucide-react';
import { 
  GeneratorConfig, 
  UploadedAsset, 
  DecorationStyle,
  BackgroundPattern
} from './types';
import BrowserFrame from './components/PhoneFrame';

// Helper to determine text color based on background brightness
const getContrastColor = (hexcolor: string) => {
  if (hexcolor.length === 4) {
    hexcolor = '#' + hexcolor[1] + hexcolor[1] + hexcolor[2] + hexcolor[2] + hexcolor[3] + hexcolor[3];
  }
  const r = parseInt(hexcolor.substr(1, 2), 16);
  const g = parseInt(hexcolor.substr(3, 2), 16);
  const b = parseInt(hexcolor.substr(5, 2), 16);
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
  return yiq >= 128 ? 'dark' : 'light';
};

// 3D Glossy SVG Assets for "POP" Theme
const GlossyHeart = ({ className, style }: { className?: string, style?: React.CSSProperties }) => (
  <svg viewBox="0 0 100 100" className={className} style={style}>
    <defs>
      <radialGradient id="heartGrad" cx="30%" cy="30%" r="80%">
        <stop offset="0%" stopColor="#fff" stopOpacity="0.9"/>
        <stop offset="40%" stopColor="#f472b6" stopOpacity="0.8"/>
        <stop offset="100%" stopColor="#db2777" stopOpacity="1"/>
      </radialGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="2" result="blur"/>
        <feComposite in="SourceGraphic" in2="blur" operator="over"/>
      </filter>
    </defs>
    <path d="M50 88.9L16.7 55.6C7.2 46.1 7.2 30.9 16.7 21.4s24.7-9.5 33.3 0L50 21.4l0 0 0 0L50 21.4l0 0 0 0 .1-.1c8.7-9.5 23.8-9.4 33.3 0s9.5 24.7 0 34.3L50 88.9z" fill="url(#heartGrad)" filter="url(#glow)" stroke="rgba(255,255,255,0.4)" strokeWidth="2"/>
    <ellipse cx="30" cy="30" rx="8" ry="4" fill="white" transform="rotate(-45 30 30)" opacity="0.6" />
  </svg>
);

const GlossyStar = ({ className, style }: { className?: string, style?: React.CSSProperties }) => (
  <svg viewBox="0 0 100 100" className={className} style={style}>
    <defs>
      <radialGradient id="starGrad" cx="40%" cy="40%" r="70%">
        <stop offset="0%" stopColor="#fff" stopOpacity="0.9"/>
        <stop offset="100%" stopColor="#fbbf24" stopOpacity="1"/>
      </radialGradient>
      <filter id="starGlow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000" floodOpacity="0.1"/>
      </filter>
    </defs>
    <path d="M50 2L61 35L97 35L68 56L79 91L50 70L21 91L32 56L3 35L39 35Z" fill="url(#starGrad)" filter="url(#starGlow)" stroke="rgba(255,255,255,0.5)" strokeWidth="1"/>
    <circle cx="50" cy="40" r="10" fill="white" opacity="0.4" />
  </svg>
);

export default function App() {
  const [assets, setAssets] = useState<UploadedAsset[]>([]);
  
  const defaultConfig: GeneratorConfig = {
    title: 'NeonGen 2.0',
    subtitle: 'the next generation workflow',
    date: 'V 2.0',
    url: 'shop.neonlingo.ai',
    layout: 'focus',
    background: '#818cf8', 
    decorationStyle: 'cyber',
    backgroundPattern: 'dots',
    logo: null,
    angleX: 10,
    angleY: -12,
    angleZ: 2,
    scale: 1,
    phoneTilt: true,
  };

  const [config, setConfig] = useState<GeneratorConfig>(defaultConfig);
  const [isGenerating, setIsGenerating] = useState(false);
  const canvasRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  const colorPresets = [
    '#000000', '#ffffff', '#4F46E5', '#7C3AED', '#DB2777', 
    '#E11D48', '#F97316', '#FACC15', '#10B981', '#0EA5E9', 
    '#0F172A', '#14B8A6', '#6366f1', '#8b5cf6', '#A5B4FC', '#F9A8D4'
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newAssets: UploadedAsset[] = Array.from(e.target.files).map((file: File) => ({
        id: Math.random().toString(36).substr(2, 9),
        url: URL.createObjectURL(file),
        name: file.name
      }));
      setAssets((prev) => [...prev, ...newAssets]);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setConfig(prev => ({ ...prev, logo: url }));
    }
  };

  const removeAsset = (id: string) => {
    setAssets(prev => prev.filter(a => a.id !== id));
  };

  const resetTransform = () => {
    setConfig(prev => ({
      ...prev,
      angleX: defaultConfig.angleX,
      angleY: defaultConfig.angleY,
      angleZ: defaultConfig.angleZ,
      scale: defaultConfig.scale
    }));
  };

  const downloadAll = async () => {
    setIsGenerating(true);
    const zip = new JSZip();
    const folder = zip.folder("browser-assets");

    try {
      const promises = Object.entries(canvasRefs.current).map(async ([id, element]) => {
        if (!element) return;
        const canvas = await html2canvas(element, {
          scale: 3, 
          useCORS: true,
          backgroundColor: null,
          logging: false,
        });
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png', 1.0));
        if (blob && folder) folder.file(`neon-post-${id}.png`, blob);
      });

      await Promise.all(promises);
      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = "neon-posts.zip";
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Generation failed", error);
      alert("生成失败，请重试。");
    } finally {
      setIsGenerating(false);
    }
  };

  const pages = assets.length > 0 ? assets.map(asset => [asset]) : [];
  const isLightText = getContrastColor(config.background) === 'light';
  const textColorClass = isLightText ? 'text-white' : 'text-slate-900';
  const decorationColorClass = isLightText ? 'text-white' : 'text-slate-900';
  const borderColorClass = isLightText ? 'border-white/20' : 'border-black/10';

  return (
    <div className="flex h-screen bg-gray-50 text-slate-800 font-sans overflow-hidden selection:bg-indigo-100">
      <div className="w-80 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col h-full overflow-y-auto z-10 shadow-xl scrollbar-hide">
        <div className="p-6 border-b border-gray-100 bg-white sticky top-0 z-20">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center shadow-lg">
              <Monitor className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-display font-bold tracking-tight text-black">NeonGen</h1>
          </div>
          <p className="text-xs text-gray-500 font-medium pl-1">3D Browser Visualizer</p>
        </div>

        <div className="p-6 space-y-8">
          {/* Logo Upload */}
          <section>
             <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
              <ImageIcon className="w-3 h-3" /> 品牌 Logo
            </h3>
            <div className="flex items-center gap-3">
              <div className="relative w-16 h-16 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-center overflow-hidden group">
                {config.logo ? (
                  <>
                    <img src={config.logo} alt="Logo" className="w-full h-full object-contain p-2" />
                    <button 
                      onClick={() => setConfig(prev => ({...prev, logo: null}))}
                      className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <span className="text-xs text-gray-400">Empty</span>
                )}
              </div>
              <label className="flex-1 cursor-pointer">
                <div className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-bold text-center transition-colors">
                  上传 Logo
                </div>
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
            </div>
          </section>

          {/* Upload Section */}
          <section>
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Upload className="w-3 h-3" /> 核心素材
            </h3>
            <div className="grid grid-cols-3 gap-3 mb-3">
              {assets.map((asset) => (
                <div key={asset.id} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50 shadow-sm">
                  <img src={asset.url} alt="asset" className="w-full h-full object-cover" />
                  <button 
                    onClick={() => removeAsset(asset.id)}
                    className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity backdrop-blur-sm"
                  >
                    <Trash2 className="w-4 h-4 text-white" />
                  </button>
                </div>
              ))}
              <label className="aspect-square rounded-xl border-2 border-dashed border-gray-200 hover:border-black hover:bg-gray-50 transition-all cursor-pointer flex flex-col items-center justify-center text-gray-400 hover:text-black group">
                <Upload className="w-5 h-5 mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-medium">添加图片</span>
                <input type="file" multiple accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </section>

          {/* Decoration & Pattern */}
          <section>
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Shapes className="w-3 h-3" /> 装饰与纹理
            </h3>
            
            <div className="space-y-4">
               <div>
                  <label className="text-[10px] font-bold text-gray-500 mb-2 block">装饰主题</label>
                  <div className="grid grid-cols-4 gap-2">
                     {(['none', 'cyber', 'pop', 'minimal'] as DecorationStyle[]).map(style => (
                       <button
                         key={style}
                         onClick={() => setConfig({...config, decorationStyle: style})}
                         className={`py-2 rounded-lg text-[10px] font-bold border transition-all ${
                           config.decorationStyle === style 
                             ? 'bg-black text-white border-black' 
                             : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                         }`}
                       >
                         {style.toUpperCase()}
                       </button>
                     ))}
                  </div>
               </div>
               
               <div>
                  <label className="text-[10px] font-bold text-gray-500 mb-2 flex items-center gap-1">
                    <Grid3X3 className="w-3 h-3" /> 背景纹理
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                     {(['none', 'grid', 'dots', 'noise'] as BackgroundPattern[]).map(pat => (
                       <button
                         key={pat}
                         onClick={() => setConfig({...config, backgroundPattern: pat})}
                         className={`py-2 rounded-lg text-[10px] font-bold border transition-all ${
                           config.backgroundPattern === pat 
                             ? 'bg-black text-white border-black' 
                             : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                         }`}
                       >
                         {pat.toUpperCase()}
                       </button>
                     ))}
                  </div>
               </div>
            </div>
          </section>

          {/* 3D Transform Controls */}
          <section>
             <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest flex items-center gap-2">
                  <Move3d className="w-3 h-3" /> 3D 姿态调整
                </h3>
                <button onClick={resetTransform} className="text-gray-400 hover:text-black transition-colors"><RefreshCcw className="w-3 h-3" /></button>
             </div>
             <div className="space-y-5 p-4 bg-gray-50 rounded-xl border border-gray-100">
                {/* Sliders kept same as before */}
                <div>
                   <div className="flex justify-between text-[10px] font-bold text-gray-500 mb-1">
                      <span>上下旋转 (X)</span><span>{config.angleX}°</span>
                   </div>
                   <input type="range" min="-45" max="45" step="1" value={config.angleX} onChange={(e) => setConfig({...config, angleX: parseInt(e.target.value)})} className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black" />
                </div>
                <div>
                   <div className="flex justify-between text-[10px] font-bold text-gray-500 mb-1">
                      <span>左右旋转 (Y)</span><span>{config.angleY}°</span>
                   </div>
                   <input type="range" min="-45" max="45" step="1" value={config.angleY} onChange={(e) => setConfig({...config, angleY: parseInt(e.target.value)})} className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black" />
                </div>
                <div>
                   <div className="flex justify-between text-[10px] font-bold text-gray-500 mb-1">
                      <span>平面旋转 (Z)</span><span>{config.angleZ}°</span>
                   </div>
                   <input type="range" min="-45" max="45" step="1" value={config.angleZ} onChange={(e) => setConfig({...config, angleZ: parseInt(e.target.value)})} className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black" />
                </div>
                <div>
                   <div className="flex justify-between text-[10px] font-bold text-gray-500 mb-1">
                      <span>整体缩放</span><span>{config.scale}x</span>
                   </div>
                   <input type="range" min="0.5" max="1.5" step="0.05" value={config.scale} onChange={(e) => setConfig({...config, scale: parseFloat(e.target.value)})} className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black" />
                </div>
             </div>
          </section>

          {/* Style Section */}
          <section>
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Palette className="w-3 h-3" /> 基础色调
            </h3>
            <div className="space-y-4">
                <div className="flex gap-2 flex-wrap mb-3">
                  {colorPresets.map((color) => (
                    <button
                      key={color}
                      onClick={() => setConfig({ ...config, background: color })}
                      style={{ backgroundColor: color }}
                      className={`w-8 h-8 rounded-full shadow-sm transition-all border border-black/5 ${config.background === color ? 'ring-2 ring-offset-2 ring-black scale-110' : 'hover:scale-105'}`}
                    />
                  ))}
                  <div className="relative w-8 h-8 rounded-full overflow-hidden border border-gray-200 hover:scale-105 transition-transform">
                      <input type="color" value={config.background} onChange={(e) => setConfig({...config, background: e.target.value})} className="absolute inset-[-50%] w-[200%] h-[200%] cursor-pointer p-0 m-0" />
                  </div>
                </div>
            </div>
          </section>

          {/* Content Section */}
          <section>
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Type className="w-3 h-3" /> 排版内容
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1"><Globe className="w-3 h-3" /> 浏览器网址</label>
                <input type="text" value={config.url} onChange={(e) => setConfig({ ...config, url: e.target.value })} className="w-full mt-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-black/5 transition-all font-mono" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase">主标题</label>
                <input type="text" value={config.title} onChange={(e) => setConfig({ ...config, title: e.target.value })} className="w-full mt-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-black/5 transition-all" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-gray-500 uppercase">副标 / Slogan</label>
                  <input type="text" value={config.subtitle} onChange={(e) => setConfig({ ...config, subtitle: e.target.value })} className="w-full mt-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-black/5 transition-all" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-500 uppercase">版本 / 标签</label>
                  <input type="text" value={config.date} onChange={(e) => setConfig({ ...config, date: e.target.value })} className="w-full mt-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-black/5 transition-all" />
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="p-6 border-t border-gray-200 bg-white mt-auto">
          <button onClick={downloadAll} disabled={assets.length === 0 || isGenerating} className="w-full py-3.5 bg-black text-white rounded-xl font-bold text-sm shadow-xl hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all active:scale-95 tracking-wide">
            {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            {isGenerating ? 'RENDER...' : 'EXPORT STUDIO'}
          </button>
        </div>
      </div>

      {/* Main Preview Area */}
      <div className="flex-1 bg-[#eef2f6] overflow-y-auto p-8 lg:p-12 flex flex-col items-center">
        {assets.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <div className="w-24 h-24 bg-white rounded-3xl shadow-sm border border-gray-200 flex items-center justify-center mb-6">
              <Monitor className="w-10 h-10 text-gray-300" />
            </div>
            <p className="text-xl font-display font-bold text-gray-900">Ready to Create?</p>
            <p className="text-sm mt-2 font-medium text-gray-400">Upload your screenshots to begin</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-12 w-full max-w-6xl">
            {pages.map((pageAssets, pageIndex) => (
              <div key={pageIndex} className="flex flex-col items-center group">
                <div className="mb-4 flex items-center justify-between w-full max-w-[450px]">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Canvas {pageIndex + 1}</span>
                  <span className="text-[10px] px-2 py-1 bg-white border border-gray-200 rounded-full text-gray-400 font-mono font-bold">3:4 RATIO</span>
                </div>
                
                {/* Canvas */}
                <div 
                  ref={(el) => (canvasRefs.current[pageIndex] = el)}
                  className="relative shadow-2xl overflow-hidden rounded-sm transition-shadow duration-500 hover:shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)]"
                  style={{ width: '450px', height: '600px' }}
                >
                   {/* Background Container */}
                   <div 
                      className="w-full h-full relative flex flex-col items-center overflow-hidden transition-colors duration-300"
                      style={{ backgroundColor: config.background }}
                   >
                      {/* Background Pattern */}
                      {config.backgroundPattern === 'grid' && (
                        <div className={`absolute inset-0 grid-pattern pointer-events-none ${isLightText ? 'opacity-20 invert' : 'opacity-30'}`} />
                      )}
                      {config.backgroundPattern === 'dots' && (
                         <div className={`absolute inset-0 dot-pattern pointer-events-none ${isLightText ? 'opacity-20 invert' : 'opacity-30'}`} />
                      )}
                      {config.backgroundPattern === 'noise' && (
                         <div className="absolute inset-0 opacity-[0.15] pointer-events-none" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }} />
                      )}
                      
                      {/* Decorations */}
                      {config.decorationStyle === 'cyber' && (
                        <>
                          <div className={`absolute top-[-20%] left-[-20%] w-[500px] h-[500px] blur-[100px] rounded-full mix-blend-overlay pointer-events-none ${isLightText ? 'bg-white/20' : 'bg-white/40'}`} />
                          <div className={`absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] blur-[80px] rounded-full mix-blend-overlay pointer-events-none ${isLightText ? 'bg-black/20' : 'bg-black/5'}`} />
                          <Sparkles className={`absolute top-8 right-8 w-6 h-6 opacity-80 animate-pulse pointer-events-none ${decorationColorClass}`} />
                        </>
                      )}
                      
                      {config.decorationStyle === 'pop' && (
                         <>
                            <GlossyHeart className="absolute top-12 left-8 w-24 h-24 transform -rotate-12 animate-pulse drop-shadow-lg" />
                            <GlossyHeart className="absolute bottom-20 right-[-10px] w-32 h-32 transform rotate-12 blur-[1px] opacity-90 drop-shadow-xl" />
                            <GlossyStar className="absolute top-[30%] right-12 w-16 h-16 transform rotate-45 drop-shadow-md" />
                            <GlossyStar className="absolute bottom-12 left-12 w-12 h-12 transform -rotate-12 drop-shadow-sm opacity-80" />
                            <div className="absolute top-[-5%] right-[-10%] w-64 h-64 bg-white/20 rounded-full blur-2xl" />
                            <div className="absolute bottom-[-10%] left-[-20%] w-80 h-80 bg-pink-300/20 rounded-full blur-3xl" />
                         </>
                      )}

                      {/* Minimal Theme Visuals - Swiss Style */}
                      {config.decorationStyle === 'minimal' && (
                         <>
                            {/* Giant geometric stroke circle */}
                            <div className={`absolute -top-32 -right-32 w-[400px] h-[400px] rounded-full border-[1.5px] opacity-20 pointer-events-none ${isLightText ? 'border-white' : 'border-black'}`} />
                            {/* Crosshair decoration */}
                            <div className="absolute bottom-12 left-12 opacity-30 pointer-events-none">
                               <div className={`w-16 h-[1px] mb-[-1px] ${isLightText ? 'bg-white' : 'bg-black'}`}></div>
                               <div className={`h-16 w-[1px] ml-[8px] ${isLightText ? 'bg-white' : 'bg-black'}`}></div>
                            </div>
                            {/* Vertical Line */}
                            <div className={`absolute top-0 left-1/2 w-[1px] h-full opacity-[0.08] pointer-events-none ${isLightText ? 'bg-white' : 'bg-black'}`} />
                         </>
                      )}

                      {/* Content Area */}
                      <div className="w-full flex-1 flex flex-col relative z-10 p-8">
                        
                        {/* New Absolute Version Badge (Top Right of Poster) */}
                        {config.date && (
                           <div className="absolute top-8 right-8 z-50">
                              <div className={`
                                flex items-center gap-2 px-3 py-1.5 rounded-full 
                                backdrop-blur-xl border transition-all duration-300
                                shadow-[0_8px_32px_0_rgba(31,38,135,0.07)]
                                ${isLightText 
                                  ? 'bg-white/10 border-white/20 text-white shadow-[inset_0_1px_0_0_rgba(255,255,255,0.2)]' 
                                  : 'bg-white/60 border-white/50 text-slate-800 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.5)]'
                                }
                              `}>
                                <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${isLightText ? 'bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.8)]' : 'bg-indigo-500'}`} />
                                <span className="text-[9px] font-bold font-mono tracking-widest uppercase opacity-90 leading-none">
                                  {config.date}
                                </span>
                              </div>
                           </div>
                        )}

                        {/* Header: Logo, Title, Slogan */}
                        <div className="text-center mb-6 mt-4 relative z-20 flex flex-col items-center">
                           
                           {/* LOGO Area */}
                           {config.logo && (
                             <div className="mb-4 relative group cursor-move">
                               <img 
                                 src={config.logo} 
                                 alt="Brand Logo" 
                                 className="h-12 w-auto object-contain drop-shadow-sm hover:scale-105 transition-transform"
                               />
                             </div>
                           )}

                           {/* Title - Updated Font */}
                           <h1 className={`text-6xl font-display font-bold tracking-tight mb-3 leading-none drop-shadow-sm transition-colors duration-300 ${textColorClass}`}>
                             {config.title}
                           </h1>
                           
                           {/* Slogan - Updated Font & Style */}
                           <div className="flex justify-center">
                             <div className={`transition-all duration-300 ${isLightText ? 'text-white/80' : 'text-slate-900/70'}`}>
                               <p className="text-sm font-normal tracking-[0.25em] lowercase font-sans">
                                 {config.subtitle}
                               </p>
                             </div>
                           </div>
                        </div>

                        {/* Browser Visual */}
                        <div className="flex-1 flex items-center justify-center relative perspective-container">
                           <div 
                            className={`will-change-transform`}
                            style={{
                              transform: `perspective(1000px) rotateX(${config.angleX}deg) rotateY(${config.angleY}deg) rotateZ(${config.angleZ}deg) scale(${config.scale})`,
                              transformStyle: 'preserve-3d',
                              transition: 'transform 0.1s linear' 
                            }}
                          >
                             <BrowserFrame config={config} assets={pageAssets} />
                          </div>
                        </div>

                      </div>
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}