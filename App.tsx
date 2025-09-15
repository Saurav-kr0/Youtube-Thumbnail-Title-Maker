import React, { useState, useCallback } from 'react';
import { generateContent, generateImageFromPrompt, addHeadshotToImage, improveThumbnail, regenerateTitles } from './services/geminiService';
import { Result } from './types';
import IdeaInput from './components/IdeaInput';
import ResultsDisplay from './components/ResultsDisplay';
import Loader from './components/Loader';
import BulkModeToggle from './components/BulkModeToggle';
import CameraCapture from './components/CameraCapture';

interface BulkResult {
    id: number;
    idea: string;
    result: Result | null;
    imageHistory: string[];
    imageHistoryIndex: number;
    isImageLoading: boolean;
    isCompositing: boolean;
    isImproving: boolean;
    isRegeneratingTitles: boolean;
    contentError: string | null;
    imageError: string | null;
}

const App: React.FC = () => {
    const [videoIdea, setVideoIdea] = useState<string>('');
    const [thumbnailStyle, setThumbnailStyle] = useState<string>('Professional');
    const [headshot, setHeadshot] = useState<string | null>(null);
    const [isBulkMode, setIsBulkMode] = useState<boolean>(false);
    const [bulkResults, setBulkResults] = useState<BulkResult[]>([]);
    
    const [isProcessing, setIsProcessing] = useState<boolean>(false); 
    const [globalError, setGlobalError] = useState<string | null>(null);
    const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);

    const handleGenerate = useCallback(async () => {
        const ideas = (isBulkMode ? videoIdea.split('\n') : [videoIdea]).filter(line => line.trim() !== '');
        if (ideas.length === 0 || isProcessing) return;

        setIsProcessing(true);
        setGlobalError(null);
        setBulkResults(ideas.map((idea, i) => ({
            id: i,
            idea,
            result: null,
            imageHistory: [],
            imageHistoryIndex: -1,
            isImageLoading: false,
            isCompositing: false,
            isImproving: false,
            isRegeneratingTitles: false,
            contentError: null,
            imageError: null,
        })));

        for (let i = 0; i < ideas.length; i++) {
            const currentIdea = ideas[i];
            try {
                // Generate text content
                const generatedResults = await generateContent(currentIdea, thumbnailStyle);
                
                setBulkResults(prev => prev.map(item =>
                    item.id === i ? { ...item, result: generatedResults, isImageLoading: true } : item
                ));
                
                // Generate image
                if (generatedResults.thumbnail_image_prompt) {
                    try {
                        let finalImageUrl = await generateImageFromPrompt(generatedResults.thumbnail_image_prompt);
                        
                        // If a headshot is provided, composite it onto the base image
                        if (headshot) {
                            setBulkResults(prev => prev.map(item =>
                                item.id === i ? { ...item, isImageLoading: false, isCompositing: true } : item
                            ));
                            finalImageUrl = await addHeadshotToImage(finalImageUrl, headshot, thumbnailStyle);
                        }

                        setBulkResults(prev => prev.map(item =>
                            item.id === i ? { ...item, imageHistory: [finalImageUrl], imageHistoryIndex: 0, isImageLoading: false, isCompositing: false } : item
                        ));
                    } catch (imgErr) {
                         console.error(`Image generation/compositing failed for idea "${currentIdea}":`, imgErr);
                         const errorMessage = imgErr instanceof Error ? imgErr.message : "Image generation failed.";
                         setBulkResults(prev => prev.map(item =>
                            item.id === i ? { ...item, isImageLoading: false, isCompositing: false, imageError: errorMessage } : item
                         ));
                    }
                }

            } catch (err) {
                 console.error(`Content generation failed for idea "${currentIdea}":`, err);
                 const errorMessage = err instanceof Error ? err.message : "Content generation failed.";
                 setBulkResults(prev => prev.map(item =>
                    item.id === i ? { ...item, isImageLoading: false, contentError: errorMessage } : item
                 ));
            }
        }
        
        setIsProcessing(false);
    }, [videoIdea, isBulkMode, isProcessing, thumbnailStyle, headshot]);
    
    const handleCapture = useCallback((imageDataUrl: string) => {
        setHeadshot(imageDataUrl);
        setIsCameraOpen(false);
    }, []);

    const handleImproveThumbnail = useCallback(async (id: number, currentImage: string, prompt: string) => {
        setBulkResults(prev => prev.map(item =>
            item.id === id ? { ...item, isImproving: true, imageError: null } : item
        ));
    
        try {
            const improvedImage = await improveThumbnail(currentImage, prompt);
            setBulkResults(prev => prev.map(item => {
                if (item.id === id) {
                    const newHistory = item.imageHistory.slice(0, item.imageHistoryIndex + 1);
                    newHistory.push(improvedImage);
                    return {
                        ...item,
                        imageHistory: newHistory,
                        imageHistoryIndex: newHistory.length - 1,
                        isImproving: false,
                    };
                }
                return item;
            }));
        } catch (err) {
            console.error(`Image improvement failed for item ${id}:`, err);
            const errorMessage = err instanceof Error ? err.message : "Image improvement failed.";
            setBulkResults(prev => prev.map(item =>
                item.id === id ? { ...item, isImproving: false, imageError: errorMessage } : item
            ));
        }
    }, []);

    const handleUndo = useCallback((id: number) => {
        setBulkResults(prev => prev.map(item =>
            (item.id === id && item.imageHistoryIndex > 0)
                ? { ...item, imageHistoryIndex: item.imageHistoryIndex - 1 }
                : item
        ));
    }, []);

    const handleRedo = useCallback((id: number) => {
        setBulkResults(prev => prev.map(item =>
            (item.id === id && item.imageHistoryIndex < item.imageHistory.length - 1)
                ? { ...item, imageHistoryIndex: item.imageHistoryIndex + 1 }
                : item
        ));
    }, []);

    const handleRegenerateTitles = useCallback(async (id: number) => {
        const itemToUpdate = bulkResults.find(item => item.id === id);
        if (!itemToUpdate || !itemToUpdate.result) return;

        setBulkResults(prev => prev.map(item =>
            item.id === id ? { ...item, isRegeneratingTitles: true, contentError: null } : item
        ));

        try {
            const newTitles = await regenerateTitles(itemToUpdate.idea, thumbnailStyle);
            setBulkResults(prev => prev.map(item => {
                if (item.id === id && item.result) {
                    return {
                        ...item,
                        result: { ...item.result, titles: newTitles },
                        isRegeneratingTitles: false,
                    };
                }
                return item;
            }));
        } catch (err) {
            console.error(`Title regeneration failed for item ${id}:`, err);
            const errorMessage = err instanceof Error ? err.message : "Title regeneration failed.";
            setBulkResults(prev => prev.map(item =>
                item.id === id ? { ...item, isRegeneratingTitles: false, contentError: errorMessage } : item
            ));
        }
    }, [bulkResults, thumbnailStyle]);

    return (
        <>
        {isCameraOpen && (
            <CameraCapture
                onCapture={handleCapture}
                onClose={() => setIsCameraOpen(false)}
            />
        )}
        <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-6 md:p-8">
            <main className="max-w-4xl mx-auto">
                <header className="text-center my-10">
                    <div className="flex justify-center items-center gap-4">
                         <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-rose-500">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.528l-.259-1.035a3.375 3.375 0 00-2.456-2.456L13.125 16.5l1.035-.259a3.375 3.375 0 002.456-2.456l.259-1.035.259 1.035a3.375 3.375 0 002.456 2.456l1.035.259-1.035.259a3.375 3.375 0 00-2.456 2.456l-.259 1.035z" />
                        </svg>
                        <h1 className="text-4xl sm:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-500 via-rose-500 to-indigo-500">
                            YouTube Viral Title & Thumbnail AI
                        </h1>
                    </div>
                    <p className="mt-4 text-lg text-gray-400">
                        Generate Click-Worthy Titles & Thumbnails in Seconds.
                    </p>
                </header>

                <section className="bg-gray-800/50 p-6 rounded-xl border border-gray-700 shadow-lg">
                   <BulkModeToggle 
                        isBulkMode={isBulkMode}
                        setIsBulkMode={setIsBulkMode}
                        disabled={isProcessing}
                   />
                   <IdeaInput 
                        value={videoIdea}
                        onChange={setVideoIdea}
                        onSubmit={handleGenerate}
                        isLoading={isProcessing}
                        style={thumbnailStyle}
                        onStyleChange={setThumbnailStyle}
                        isBulkMode={isBulkMode}
                        headshot={headshot}
                        setHeadshot={setHeadshot}
                        onOpenCamera={() => setIsCameraOpen(true)}
                   />
                </section>
                
                 {isProcessing && bulkResults.length > 0 && (
                    <div className="mt-6 text-center text-gray-400">
                        <p>Processing {bulkResults.length} idea{bulkResults.length > 1 ? 's' : ''}... Results will appear below as they are generated.</p>
                    </div>
                )}

                {globalError && (
                    <div className="mt-6 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-center">
                        <p><span className="font-bold">Error:</span> {globalError}</p>
                    </div>
                )}

                <section className="mt-6">
                    {isProcessing && bulkResults.length === 0 && <Loader />}
                    {bulkResults.map((item) => {
                         const hasImage = item.imageHistory.length > 0 && item.imageHistoryIndex !== -1;
                         const currentImage = hasImage ? item.imageHistory[item.imageHistoryIndex] : null;
                         const canUndo = hasImage && item.imageHistoryIndex > 0;
                         const canRedo = hasImage && item.imageHistoryIndex < item.imageHistory.length - 1;

                        return item.result ? (
                             <ResultsDisplay 
                                key={item.id}
                                id={item.id}
                                idea={item.idea}
                                results={item.result} 
                                thumbnailImage={currentImage} 
                                isImageLoading={item.isImageLoading}
                                isCompositing={item.isCompositing}
                                isImproving={item.isImproving}
                                onImproveThumbnail={handleImproveThumbnail}
                                onUndo={handleUndo}
                                onRedo={handleRedo}
                                canUndo={canUndo}
                                canRedo={canRedo}
                                onRegenerateTitles={handleRegenerateTitles}
                                isRegeneratingTitles={item.isRegeneratingTitles}
                                imageError={item.imageError}
                            />
                        ) : item.contentError ? (
                            <div key={item.id} className="w-full space-y-8 animate-fade-in border-2 border-red-700 rounded-2xl p-6 bg-red-900/20 mb-8">
                                <h2 className="text-xl font-bold text-gray-300 border-b border-gray-600 pb-2">
                                  Results for: <span className="text-white font-mono text-base">{item.idea}</span>
                                </h2>
                                <div className="text-red-300 text-center py-4">
                                    <p><span className="font-bold">Generation Failed:</span> {item.contentError}</p>
                                </div>
                            </div>
                        ) : null
                    })}
                </section>
                
                 <footer className="text-center mt-12 text-gray-500 text-sm">
                    <p>Powered by Google Gemini. Designed for creators.</p>
                </footer>
            </main>
        </div>
        </>
    );
}

export default App;