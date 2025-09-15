import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Result } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    // In a real app, you might have a more graceful fallback or error display.
    // For this environment, we assume the key is always present.
    // However, adding a console error is good practice for local development.
    console.error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const schema = {
  type: Type.OBJECT,
  properties: {
    titles: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
        description: "A catchy, SEO-friendly YouTube video title."
      },
      description: "An array of 3 YouTube video title options."
    },
    thumbnail_image_prompt: {
      type: Type.STRING,
      description: "A detailed AI image prompt for generating the thumbnail. The prompt should specify a 1280x720 resolution, include prominent and stylish text (2-4 words), use bright contrasting colors, and feature relevant elements from the video idea for a professional, high-quality, vibrant look."
    },
    hashtags: {
        type: Type.ARRAY,
        items: {
            type: Type.STRING,
            description: "A relevant YouTube hashtag, starting with #"
        },
        description: "An array of 5-7 niche-relevant hashtags for the video."
    }
  },
  required: ["titles", "thumbnail_image_prompt", "hashtags"]
};

const getPrompt = (videoIdea: string, style: string) => `
You are a world-class YouTube content strategist AI. Your goal is to help creators produce viral content by generating highly optimized titles, thumbnail concepts, and relevant hashtags.

For the given video idea, you must generate:
1.  **Three YouTube Titles:** Each title must be catchy, SEO-friendly, and optimized for maximum click-through rate (CTR).
2.  **One Detailed Thumbnail Image Prompt:** This prompt will be used by an AI image generator. The prompt must describe a thumbnail that is:
    *   Highly clickable and engaging.
    *   Realistic, professional, and visually appealing.
    *   1280x720 px (YouTube thumbnail size).
    *   Uses bright, contrasting colors.
    *   Prominently displays a short, catchy thumbnail text (2–4 words) related to the video.
    *   Integrates a provided headshot naturally (the prompt should describe where a headshot could be placed to look professional and personal).
    *   Includes relevant visual elements or objects related to the video topic.
    *   Styled in a **${style}** way that grabs attention, evokes curiosity, and improves CTR.
3.  **Hashtags:** An array of 5-7 niche-relevant hashtags (each starting with '#') that will improve the video's discoverability.

Return the output in the specified JSON format.

User Input: ${videoIdea}
`;

export const generateContent = async (videoIdea: string, style: string): Promise<Result> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: getPrompt(videoIdea, style),
            config: {
                responseMimeType: "application/json",
                responseSchema: schema,
            },
        });
        
        const jsonText = response.text.trim();
        const parsedResult: Result = JSON.parse(jsonText);
        
        if (!parsedResult.titles || !parsedResult.thumbnail_image_prompt || !parsedResult.hashtags) {
            throw new Error("Invalid JSON structure received from API.");
        }

        return parsedResult;
    } catch (error) {
        console.error("Error generating content:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate content: ${error.message}`);
        }
        throw new Error("An unknown error occurred while generating content.");
    }
};

export const generateImageFromPrompt = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: '16:9',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        } else {
            throw new Error("No image was generated.");
        }
    } catch (error) {
        console.error("Error generating image:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate image: ${error.message}`);
        }
        throw new Error("An unknown error occurred while generating the image.");
    }
};

export const addHeadshotToImage = async (baseThumbnail: string, headshot: string, style: string): Promise<string> => {
    try {
        const baseThumbnailData = baseThumbnail.split(',')[1];
        const headshotData = headshot.split(',')[1];

        const thumbnailPart = {
            inlineData: { data: baseThumbnailData, mimeType: 'image/jpeg' },
        };
        const headshotPart = {
            inlineData: { data: headshotData, mimeType: 'image/png' },
        };
        const textPart = {
            text: `Your task is to professionally composite the person's headshot (second image) onto the YouTube thumbnail (first image). The final result must look natural, engaging, and highly clickable.
Key requirements:
- **Integration:** Seamlessly blend the headshot into the thumbnail. The lighting, shadows, and color grading on the headshot must match the background image perfectly.
- **Style:** The final composite image must maintain a cohesive **${style}** style.
- **Cutout:** Create a clean, professional cutout of the person.
- **Placement:** Position the headshot strategically (e.g., on the left or right) where it complements the composition without obscuring key elements.
- **Emphasis:** Add a subtle white or colored outline or a soft drop shadow to the headshot to make it stand out from the background.
- **Expression:** The person's expression is crucial. It must be engaging, authentic, and emotionally resonant with the thumbnail's theme to make the thumbnail feel personal and real.
The final image must be a professional, high-CTR YouTube thumbnail.`,
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [thumbnailPart, headshotPart, textPart],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);

        if (imagePart && imagePart.inlineData) {
             const base64ImageBytes: string = imagePart.inlineData.data;
             const mimeType = imagePart.inlineData.mimeType;
             return `data:${mimeType};base64,${base64ImageBytes}`;
        } else {
            throw new Error("No composite image was generated.");
        }

    } catch (error) {
        console.error("Error compositing image:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to add headshot to image: ${error.message}`);
        }
        throw new Error("An unknown error occurred while compositing the image.");
    }
};

export const improveThumbnail = async (baseImage: string, prompt: string): Promise<string> => {
    try {
        const baseImageData = baseImage.split(',')[1];
        const imagePart = {
            inlineData: { data: baseImageData, mimeType: 'image/jpeg' },
        };
        const textPart = {
            text: `You are an expert YouTube thumbnail editor. Your task is to modify the provided image based on the user's request.
The final image must remain a professional, high-CTR, 1280x720 YouTube thumbnail.
User's instruction: "${prompt}"`,
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [imagePart, textPart],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        const newImagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);
        if (newImagePart && newImagePart.inlineData) {
            const base64ImageBytes: string = newImagePart.inlineData.data;
            const mimeType = newImagePart.inlineData.mimeType;
            return `data:${mimeType};base64,${base64ImageBytes}`;
        } else {
            throw new Error("No improved image was generated.");
        }
    } catch (error) {
        console.error("Error improving image:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to improve image: ${error.message}`);
        }
        throw new Error("An unknown error occurred while improving the image.");
    }
};

const titlesSchema = {
  type: Type.OBJECT,
  properties: {
    titles: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
        description: "A catchy, SEO-friendly YouTube video title."
      },
      description: "An array of 3 new, unique YouTube video title options."
    },
  },
  required: ["titles"]
};

const getTitlesPrompt = (videoIdea: string, style: string) => `
You are a world-class YouTube content strategist AI. Your goal is to help creators produce viral content by generating highly optimized titles.

For the given video idea, you must generate **three new and unique YouTube Titles**. Each title must be catchy, SEO-friendly, and optimized for maximum click-through rate (CTR), matching a **${style}** style.

Do not repeat titles you may have generated before. Provide fresh ideas.

Return the output in the specified JSON format.

User Input: ${videoIdea}
`;

export const regenerateTitles = async (videoIdea: string, style: string): Promise<string[]> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: getTitlesPrompt(videoIdea, style),
            config: {
                responseMimeType: "application/json",
                responseSchema: titlesSchema,
            },
        });
        
        const jsonText = response.text.trim();
        const parsedResult: { titles: string[] } = JSON.parse(jsonText);
        
        if (!parsedResult.titles || !Array.isArray(parsedResult.titles) || parsedResult.titles.length === 0) {
            throw new Error("Invalid titles structure received from API.");
        }

        return parsedResult.titles;
    } catch (error) {
        console.error("Error regenerating titles:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to regenerate titles: ${error.message}`);
        }
        throw new Error("An unknown error occurred while regenerating titles.");
    }
};
