import React from 'react';
import { GeneratorConfig, UploadedAsset } from '../types';
import { 
  Lock,
  Menu
} from 'lucide-react';

interface BrowserFrameProps {
  config: GeneratorConfig;
  assets: UploadedAsset[];
}

const BrowserFrame: React.FC<BrowserFrameProps> = ({ config, assets }) => {
  const asset = assets[0]; 

  return (
    <div 
      className="w-[440px] h-[300px] bg-white rounded-xl shadow-[0_50px_100px_-20px_rgba(50,50,93,0.25),0_30px_60px_-30px_rgba(0,0,0,0.3)] relative flex flex-col border border-white/50 ring-1 ring-black/5"
      style={{
        transformStyle: 'preserve-3d', 
      }}
    >
      {/* Browser Toolbar (Mac Style) */}
      <div className="h-9 bg-[#f9fafb] border-b border-gray-200/80 flex items-center px-4 gap-3 shrink-0 rounded-t-xl" style={{ transform: 'translateZ(1px)' }}>
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#FF5F57] shadow-inner" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] shadow-inner" />
          <div className="w-2.5 h-2.5 rounded-full bg-[#28C840] shadow-inner" />
        </div>
        
        {/* URL Bar */}
        <div className="flex-1 h-6 bg-white rounded shadow-sm border border-gray-200 flex items-center px-2 gap-2 mx-2">
            <Lock className="w-2.5 h-2.5 text-gray-400" />
            <div className="flex-1 text-[10px] text-gray-500 font-sans flex items-center gap-1 select-none truncate">
                {config.url || 'shop.neonlingo.ai'}
            </div>
        </div>
        
        <Menu className="w-3 h-3 text-gray-400" />
      </div>

      {/* Main Content Area - with 3D Pop */}
      <div className="flex-1 relative bg-slate-100 overflow-visible rounded-b-xl group">
        
        {/* The Grid/Background of the "Webpage" (visible if no asset) */}
        <div className="absolute inset-0 dot-pattern opacity-10 rounded-b-xl overflow-hidden" />
        
        {/* Floating Asset Container */}
        {asset && (
            <div 
                className="absolute inset-0 transition-transform duration-500 ease-out rounded-b-xl"
                style={{
                    transform: config.phoneTilt ? 'translateZ(30px)' : 'translateZ(0px)',
                    boxShadow: config.phoneTilt 
                        ? '0 20px 40px -10px rgba(0, 0, 0, 0.4)' 
                        : 'none',
                }}
            >
                <img 
                    src={asset.url} 
                    alt={asset.name} 
                    className="w-full h-full object-cover rounded-b-xl bg-white"
                />
            </div>
        )}

      </div>
    </div>
  );
};

export default BrowserFrame;