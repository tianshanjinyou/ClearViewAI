import React, { useState } from 'react';
import Header from './components/Header';
import ImageWatermarkRemover from './components/ImageWatermarkRemover';
import VideoGenerator from './components/VideoGenerator';
import { AppMode } from './types';
import { Image, Video } from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.IMAGE);

  return (
    <div className="min-h-screen bg-dark text-slate-100 font-sans selection:bg-primary/30 selection:text-white">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Mode Switcher */}
        <div className="flex justify-center mb-12">
          <div className="bg-surface/80 p-1.5 rounded-full border border-gray-700 flex shadow-xl backdrop-blur-sm">
            <button
              onClick={() => setMode(AppMode.IMAGE)}
              className={`
                flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300
                ${mode === AppMode.IMAGE 
                  ? 'bg-gradient-to-r from-primary to-indigo-600 text-white shadow-lg shadow-primary/25' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'}
              `}
            >
              <Image className="w-4 h-4" />
              Remove Image Watermark
            </button>
            <button
              onClick={() => setMode(AppMode.VIDEO)}
              className={`
                flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-300
                ${mode === AppMode.VIDEO 
                  ? 'bg-gradient-to-r from-secondary to-purple-600 text-white shadow-lg shadow-secondary/25' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5'}
              `}
            >
              <Video className="w-4 h-4" />
              Video (Veo Gen)
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="transition-all duration-500 ease-in-out">
          {mode === AppMode.IMAGE ? (
            <div className="animate-fade-in">
              <ImageWatermarkRemover />
            </div>
          ) : (
            <div className="animate-fade-in">
              <VideoGenerator />
            </div>
          )}
        </div>
        
      </main>

      {/* Footer */}
      <footer className="py-8 text-center text-gray-600 text-sm">
        <p>&copy; {new Date().getFullYear()} ClearView AI. Powered by Google Gemini.</p>
      </footer>
    </div>
  );
};

export default App;