import React from 'react';
import { Layers, Wand2 } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="border-b border-gray-700 bg-surface/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-br from-primary to-secondary p-2 rounded-lg">
            <Layers className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            ClearView AI
          </h1>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-400">
           <span className="flex items-center gap-1">
             <Wand2 className="w-4 h-4 text-secondary" />
             Powered by Gemini 2.5 & Veo
           </span>
        </div>
      </div>
    </header>
  );
};

export default Header;