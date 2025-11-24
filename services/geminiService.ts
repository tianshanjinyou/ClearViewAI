import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

// Helper to get fresh API client
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

// Helper for checking Veo key
export const checkVeoKeySelection = async (): Promise<boolean> => {
  if ((window as any).aistudio && (window as any).aistudio.hasSelectedApiKey) {
    return await (window as any).aistudio.hasSelectedApiKey();
  }
  return false; // Fallback if API not injected yet
};

export const promptForVeoKey = async (): Promise<void> => {
  if ((window as any).aistudio && (window as any).aistudio.openSelectKey) {
    await (window as any).aistudio.openSelectKey();
  } else {
    console.warn("AI Studio bridge not available");
  }
};

/**
 * Removes watermark from an image using generative edit capabilities.
 * We use `gemini-2.5-flash-image` which supports image editing via prompting.
 */
export const removeImageWatermark = async (
  base64Image: string,
  mimeType: string,
  customInstruction: string = "Remove all watermarks, logos, and text overlays from this image. Reconstruct the background seamlessly."
): Promise<string> => {
  const ai = getAiClient();
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: customInstruction,
          },
        ],
      },
    });

    // Extract image from response
    // The response might contain text or inlineData. We look for inlineData.
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("No image data received from the model.");
  } catch (error) {
    console.error("Error removing watermark:", error);
    throw error;
  }
};

/**
 * Generates a video using Veo.
 * Since direct "Video Inpainting" (Upload Video -> Remove Watermark) isn't fully supported 
 * in the standard API for existing MP4s yet, we offer a "Generate Clean Video" feature.
 */
export const generateCleanVideo = async (prompt: string): Promise<string> => {
  // Ensure we use a fresh client to pick up any newly selected API key for Veo
  const ai = getAiClient();

  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    // Polling for completion
    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Poll every 5s
      operation = await ai.operations.getVideosOperation({ operation: operation });
    }

    if (operation.error) {
      throw new Error(operation.error.message || "Video generation failed");
    }

    const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!videoUri) {
      throw new Error("No video URI returned");
    }

    // Append API key for download access as per docs
    return `${videoUri}&key=${process.env.API_KEY}`;

  } catch (error) {
    console.error("Error generating video:", error);
    throw error;
  }
};