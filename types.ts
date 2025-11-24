export enum AppMode {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO'
}

export interface ProcessedImage {
  id: string;
  originalUrl: string;
  processedUrl: string | null;
  status: 'idle' | 'processing' | 'completed' | 'error';
  timestamp: number;
}

export interface GeneratedVideo {
  id: string;
  prompt: string;
  videoUrl: string | null;
  status: 'idle' | 'generating' | 'completed' | 'error';
  timestamp: number;
}
