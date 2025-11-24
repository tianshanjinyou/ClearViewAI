import React, { useState } from 'react';
import { GeneratedVideo } from '../types';
import FileUploader from './FileUploader';
import { AppMode } from '../types';
import { generateCleanVideo, checkVeoKeySelection, promptForVeoKey } from '../services/geminiService';
import { Video, Film, AlertTriangle, Key, ExternalLink } from 'lucide-react';

const VideoGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState("A cinematic nature scene, 4k, clean, no watermarks");
  const [videoStatus, setVideoStatus] = useState<GeneratedVideo['status']>('idle');
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setError(null);
    setVideoStatus('generating');

    try {
      // 1. Check/Request API Key for Veo
      let hasKey = await checkVeoKeySelection();
      if (!hasKey) {
        await promptForVeoKey();
        // Assume success or user cancelled. If cancelled, api call will fail naturally or we can recheck
        // Strict race condition handling implies we proceed.
      }

      // 2. Call API
      const url = await generateCleanVideo(prompt);
      setGeneratedUrl(url);
      setVideoStatus('completed');
    } catch (err: any) {
      console.error(err);
      if (err.message && err.message.includes("Requested entity was not found")) {
        // Specifically handle the key missing error scenario
        setError("API Key Error: Please select a valid paid API key to use Veo.");
        await promptForVeoKey(); // Retry prompt
      } else {
        setError(err.message || "Failed to generate video.");
      }
      setVideoStatus('error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Disclaimer / Info */}
      <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-4 flex gap-3 items-start">
        <AlertTriangle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-blue-200 font-semibold text-sm">Experimental Feature</h3>
          <p className="text-blue-300/80 text-xs mt-1 leading-relaxed">
            Direct watermark removal from uploaded MP4 files is currently limited by the API. 
            This tool uses Google's <strong>Veo 3.1</strong> model to <em>generate</em> a clean, high-quality video based on your description.
            Use this to recreate scenes without artifacts.
          </p>
          <div className="mt-2 text-xs text-blue-400/60 flex items-center gap-1">
             <Key className="w-3 h-3" /> Requires a paid project API key (Billing enabled)
          </div>
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-gray-700 p-6 md:p-8 space-y-6">
        
        {/* Input Section */}
        <div className="space-y-4">
           <label className="block text-sm font-medium text-gray-300">
             Describe the video you want (Clean Version)
           </label>
           <textarea
             value={prompt}
             onChange={(e) => setPrompt(e.target.value)}
             rows={3}
             className="w-full bg-dark border border-gray-600 rounded-lg p-4 text-white focus:ring-2 focus:ring-secondary focus:border-transparent outline-none resize-none"
             placeholder="e.g. A serene mountain landscape with a clear blue river, photorealistic, 4k"
             disabled={videoStatus === 'generating'}
           />
           
           <div className="flex items-center justify-between">
              <a 
                href="https://ai.google.dev/gemini-api/docs/billing" 
                target="_blank" 
                rel="noreferrer"
                className="text-xs text-gray-500 hover:text-gray-300 flex items-center gap-1"
              >
                Billing Info <ExternalLink className="w-3 h-3"/>
              </a>

              <button
                onClick={handleGenerate}
                disabled={videoStatus === 'generating' || !prompt.trim()}
                className={`
                  px-8 py-3 rounded-lg font-bold text-white shadow-lg transition-all flex items-center gap-2
                  ${videoStatus === 'generating' || !prompt.trim()
                    ? 'bg-gray-600 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-secondary to-primary hover:shadow-secondary/25'}
                `}
              >
                {videoStatus === 'generating' ? (
                  <>Generating (this may take a minute)...</>
                ) : (
                  <><Film className="w-5 h-5" /> Generate Clean Video</>
                )}
              </button>
           </div>
        </div>

        {/* Output Section */}
        <div className="min-h-[300px] border-2 border-dashed border-gray-700 rounded-xl bg-dark/30 flex items-center justify-center relative overflow-hidden">
          
          {videoStatus === 'idle' && (
            <div className="text-center text-gray-500">
              <Video className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Generated video will appear here</p>
            </div>
          )}

          {videoStatus === 'generating' && (
            <div className="text-center space-y-4 animate-pulse">
               <div className="w-16 h-16 border-4 border-secondary border-t-transparent rounded-full animate-spin mx-auto"></div>
               <p className="text-secondary font-medium">Veo is dreaming up your video...</p>
            </div>
          )}

          {videoStatus === 'error' && (
            <div className="text-center px-4 max-w-md">
               <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-2" />
               <p className="text-red-400 font-medium mb-4">{error}</p>
               {error?.includes("API Key") && (
                 <button 
                   onClick={() => promptForVeoKey()}
                   className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm text-white"
                 >
                   Open Key Selector
                 </button>
               )}
            </div>
          )}

          {videoStatus === 'completed' && generatedUrl && (
            <video 
              src={generatedUrl} 
              controls 
              autoPlay 
              loop 
              className="w-full h-full object-contain"
            />
          )}

        </div>
      </div>
    </div>
  );
};

export default VideoGenerator;