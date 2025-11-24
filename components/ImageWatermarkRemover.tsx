import React, { useState, useEffect } from 'react';
import { ProcessedImage } from '../types';
import FileUploader from './FileUploader';
import { AppMode } from '../types';
import { removeImageWatermark } from '../services/geminiService';
import { Sparkles, Download, ArrowRight, X, AlertCircle } from 'lucide-react';

const ImageWatermarkRemover: React.FC = () => {
  const [currentImage, setCurrentImage] = useState<ProcessedImage | null>(null);
  const [prompt, setPrompt] = useState("Remove the watermark and any text overlays seamlessly.");
  const [error, setError] = useState<string | null>(null);

  // Convert File to Base64
  const handleFileSelect = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setCurrentImage({
          id: Date.now().toString(),
          originalUrl: e.target.result as string,
          processedUrl: null,
          status: 'idle',
          timestamp: Date.now()
        });
        setError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProcess = async () => {
    if (!currentImage) return;

    setCurrentImage(prev => prev ? { ...prev, status: 'processing' } : null);
    setError(null);

    try {
      // Extract base64 data and mime type
      const [mimePrefix, base64Data] = currentImage.originalUrl.split(',');
      const mimeType = mimePrefix.match(/:(.*?);/)?.[1] || 'image/png';

      const resultBase64 = await removeImageWatermark(base64Data, mimeType, prompt);

      setCurrentImage(prev => prev ? {
        ...prev,
        processedUrl: resultBase64,
        status: 'completed'
      } : null);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to process image. Please try again.");
      setCurrentImage(prev => prev ? { ...prev, status: 'error' } : null);
    }
  };

  const reset = () => {
    setCurrentImage(null);
    setError(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      {/* Header Section */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-white">Image Magic Eraser</h2>
        <p className="text-gray-400 max-w-xl mx-auto">
          Upload an image with watermarks, logos, or unwanted text. Gemini 2.5 will attempt to intelligently remove them and fill the background.
        </p>
      </div>

      {/* Upload or Editor View */}
      {!currentImage ? (
        <FileUploader mode={AppMode.IMAGE} onFileSelect={handleFileSelect} />
      ) : (
        <div className="bg-surface rounded-2xl border border-gray-700 overflow-hidden shadow-2xl">
          
          {/* Toolbar */}
          <div className="p-4 border-b border-gray-700 flex flex-col md:flex-row gap-4 items-center justify-between bg-dark/50">
            <button 
              onClick={reset}
              className="text-sm text-gray-400 hover:text-white flex items-center gap-1"
            >
              <X className="w-4 h-4" /> Cancel
            </button>
            
            <div className="flex-1 w-full md:w-auto flex gap-2">
               <input 
                  type="text" 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe what to remove..."
                  className="w-full bg-dark border border-gray-600 rounded-lg px-4 py-2 text-sm text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  disabled={currentImage.status === 'processing'}
               />
               <button
                  onClick={handleProcess}
                  disabled={currentImage.status === 'processing'}
                  className={`
                    px-6 py-2 rounded-lg font-semibold text-white flex items-center gap-2 whitespace-nowrap transition-all
                    ${currentImage.status === 'processing' 
                      ? 'bg-gray-600 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-primary to-secondary hover:shadow-lg hover:shadow-primary/25'}
                  `}
               >
                 {currentImage.status === 'processing' ? (
                   <>Processing...</>
                 ) : (
                   <><Sparkles className="w-4 h-4" /> Remove Watermark</>
                 )}
               </button>
            </div>
          </div>

          {/* Canvas / Preview Area */}
          <div className="p-8 grid md:grid-cols-2 gap-8 items-start justify-items-center min-h-[400px] relative">
            
            {/* Original */}
            <div className="w-full space-y-2">
               <div className="flex items-center justify-between text-sm text-gray-400 font-medium px-1">
                 <span>Original</span>
               </div>
               <div className="relative group rounded-xl overflow-hidden border border-gray-700 bg-dark/50 aspect-square flex items-center justify-center">
                 <img src={currentImage.originalUrl} alt="Original" className="max-w-full max-h-full object-contain" />
               </div>
            </div>

            {/* Mobile Arrow */}
            <div className="md:hidden flex justify-center w-full">
              <ArrowRight className="text-gray-500 rotate-90" />
            </div>

            {/* Result */}
            <div className="w-full space-y-2">
               <div className="flex items-center justify-between text-sm text-gray-400 font-medium px-1">
                 <span>Result</span>
                 {currentImage.status === 'completed' && currentImage.processedUrl && (
                    <a 
                      href={currentImage.processedUrl} 
                      download={`clearview-${Date.now()}.png`}
                      className="text-primary hover:text-white flex items-center gap-1 text-xs"
                    >
                      <Download className="w-3 h-3" /> Download
                    </a>
                 )}
               </div>
               
               <div className={`
                 relative rounded-xl overflow-hidden border border-gray-700 bg-dark/50 aspect-square flex items-center justify-center
                 ${currentImage.status === 'processing' ? 'animate-pulse' : ''}
               `}>
                 {currentImage.status === 'processing' && (
                   <div className="absolute inset-0 flex flex-col items-center justify-center bg-dark/80 backdrop-blur-sm z-10 text-center p-4">
                      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                      <p className="text-white font-medium">Magic in progress...</p>
                      <p className="text-xs text-gray-400 mt-2">Using gemini-2.5-flash-image</p>
                   </div>
                 )}

                 {currentImage.status === 'error' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                      <AlertCircle className="w-10 h-10 text-red-500 mb-2" />
                      <p className="text-red-400 text-sm">{error}</p>
                    </div>
                 )}
                 
                 {currentImage.processedUrl ? (
                   <img src={currentImage.processedUrl} alt="Processed" className="max-w-full max-h-full object-contain" />
                 ) : (
                   !currentImage.status.match(/processing|error/) && (
                     <div className="text-gray-600 text-sm text-center px-4">
                       Processed image will appear here
                     </div>
                   )
                 )}
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageWatermarkRemover;