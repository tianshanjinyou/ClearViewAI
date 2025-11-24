import React, { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, Film } from 'lucide-react';
import { AppMode } from '../types';

interface FileUploaderProps {
  mode: AppMode;
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({ mode, onFileSelect, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndPassFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndPassFile(e.target.files[0]);
    }
  };

  const validateAndPassFile = (file: File) => {
    if (mode === AppMode.IMAGE) {
      if (!file.type.startsWith('image/')) {
        alert('Please upload an image file');
        return;
      }
    } else {
       // For Veo (Video Generation), we actually might accept an image as a starter, or no file.
       // But if the user wants to "clean a video", we might accept video for future implementation
       // or accept an image to animate.
       // Based on the specific constraints of Veo in this demo, let's allow images as 'reference' for video gen.
       if (!file.type.startsWith('image/')) {
          alert('For this demo, please upload a reference image to generate a clean video from.');
          return;
       }
    }
    onFileSelect(file);
  };

  const triggerSelect = () => {
    if (!disabled) fileInputRef.current?.click();
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={triggerSelect}
      className={`
        relative border-2 border-dashed rounded-xl p-10 transition-all duration-300 cursor-pointer group
        ${isDragging 
          ? 'border-primary bg-primary/10 scale-[1.02]' 
          : 'border-gray-600 hover:border-gray-500 hover:bg-surface'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInput}
        accept={mode === AppMode.IMAGE ? "image/*" : "image/*"} // Veo uses image-to-video commonly
        className="hidden"
        disabled={disabled}
      />
      
      <div className="flex flex-col items-center justify-center gap-4 text-center">
        <div className={`p-4 rounded-full bg-surface group-hover:bg-gray-700 transition-colors ${isDragging ? 'bg-primary/20' : ''}`}>
          {mode === AppMode.IMAGE ? (
            <ImageIcon className={`w-8 h-8 ${isDragging ? 'text-primary' : 'text-gray-400'}`} />
          ) : (
            <Film className={`w-8 h-8 ${isDragging ? 'text-primary' : 'text-gray-400'}`} />
          )}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">
            {mode === AppMode.IMAGE ? "Upload Image to Clean" : "Upload Reference Image"}
          </h3>
          <p className="text-sm text-gray-400 mt-1">
            Drag & drop or click to browse
          </p>
        </div>
        <div className="flex gap-2">
           <span className="px-2 py-1 rounded bg-gray-800 text-xs text-gray-500 font-mono">PNG</span>
           <span className="px-2 py-1 rounded bg-gray-800 text-xs text-gray-500 font-mono">JPG</span>
           <span className="px-2 py-1 rounded bg-gray-800 text-xs text-gray-500 font-mono">WEBP</span>
        </div>
      </div>
    </div>
  );
};

export default FileUploader;