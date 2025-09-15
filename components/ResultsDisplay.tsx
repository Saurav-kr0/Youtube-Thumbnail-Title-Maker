import React, { useState, useCallback } from 'react';
import { Result } from '../types';
import TitleCard from './TitleCard';
import ImageLoader from './ImageLoader';
import ImagePreviewModal from './ImagePreviewModal';

interface ResultsDisplayProps {
  id: number;
  idea: string;
  results: Result;
  thumbnailImage: string | null;
  isImageLoading: boolean;
  isCompositing: boolean;
  isImproving: boolean;
  onImproveThumbnail: (id: number, currentImage: string, prompt: string) => void;
  onUndo: (id: number) => void;
  onRedo: (id: number) => void;
  canUndo: boolean;
  canRedo: boolean;
  onRegenerateTitles: (id: number) => void;
  isRegeneratingTitles: boolean;
  imageError: string | null;
}

const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.528l-.259-1.035a3.375 3.375 0 00-2.456-2.456L13.125 16.5l1.035-.259a3.375 3.375 0 002.456-2.456l.259-1.035.259 1.035a3.375 3.375 0 002.456 2.456l1.035.259-1.035.259a3.375 3.375 0 00-2.456 2.456l-.259 1.035z" />
    </svg>
);

const CopyIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

const UndoIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
    </svg>
);

const RedoIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l6-6m0 0l-6-6m6 6H9a6 6 0 000 12h3" />
    </svg>
);

const RegenerateIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
    </svg>
);

const MiniSpinnerIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={`animate-spin ${className}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const WarningIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
    </svg>
);

const ZoomIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6" />
    </svg>
);

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ id, idea, results, thumbnailImage, isImageLoading, isCompositing, isImproving, onImproveThumbnail, onUndo, onRedo, canUndo, canRedo, onRegenerateTitles, isRegeneratingTitles, imageError }) => {
    const [copiedHashtags, setCopiedHashtags] = useState(false);
    const [isImprovingPanelOpen, setIsImprovingPanelOpen] = useState(false);
    const [improvementPrompt, setImprovementPrompt] = useState('');
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);

    const handleDownload = useCallback(() => {
        if (!thumbnailImage) return;
        const link = document.createElement('a');
        link.href = thumbnailImage;
        const safeFilename = idea.substring(0, 30).replace(/[^a-z0-9]/gi, '_').toLowerCase();
        link.download = `thumbnail_${safeFilename || 'generated'}.jpeg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [thumbnailImage, idea]);
    
    const handleCopyHashtags = useCallback(() => {
        if (!results.hashtags || results.hashtags.length === 0) return;
        const hashtagsString = results.hashtags.join(' ');
        navigator.clipboard.writeText(hashtagsString);
        setCopiedHashtags(true);
        setTimeout(() => setCopiedHashtags(false), 2000);
    }, [results.hashtags]);

    const handleImproveSubmit = useCallback(() => {
        if (improvementPrompt.trim() && thumbnailImage) {
            onImproveThumbnail(id, thumbnailImage, improvementPrompt);
            setIsImprovingPanelOpen(false);
            setImprovementPrompt('');
        }
    }, [id, thumbnailImage, improvementPrompt, onImproveThumbnail]);


    const canInteractWithImage = !isImageLoading && !isCompositing && !isImproving;

    return (
        <>
            <div className="w-full space-y-8 animate-fade-in border-2 border-gray-700 rounded-2xl p-6 bg-gray-800/20 mb-8">
                <h2 className="text-xl font-bold text-gray-300 border-b border-gray-600 pb-2 truncate">
                    Results for: <span className="text-white font-mono text-base">{idea}</span>
                </h2>
                
                {/* Thumbnail Image Section */}
                <div>
                     <div className="flex flex-wrap justify-between items-center gap-4 mb-4">
                        <h3 className="text-2xl font-bold text-white">Generated Thumbnail Preview</h3>
                         <div className="flex flex-wrap gap-2">
                            {thumbnailImage && (
                                <>
                                    <button
                                        onClick={() => onUndo(id)}
                                        disabled={!canUndo || !canInteractWithImage}
                                        className="flex items-center space-x-2 text-sm text-white bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        aria-label="Undo change"
                                    >
                                        <UndoIcon className="w-4 h-4" />
                                        <span>Undo</span>
                                    </button>
                                    <button
                                        onClick={() => onRedo(id)}
                                        disabled={!canRedo || !canInteractWithImage}
                                        className="flex items-center space-x-2 text-sm text-white bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        aria-label="Redo change"
                                    >
                                        <RedoIcon className="w-4 h-4" />
                                        <span>Redo</span>
                                    </button>
                                   <button
                                        onClick={() => setIsImprovingPanelOpen(prev => !prev)}
                                        disabled={!canInteractWithImage}
                                        className="flex items-center space-x-2 text-sm text-white bg-gray-700 hover:bg-gray-600 px-3 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        aria-label="Improve thumbnail"
                                    >
                                        <SparklesIcon className="w-4 h-4" />
                                        <span>Improve</span>
                                    </button>
                                    <button
                                        onClick={handleDownload}
                                        disabled={!canInteractWithImage}
                                        className="flex items-center space-x-2 text-sm text-white bg-red-600 hover:bg-red-700 px-3 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                        aria-label="Download thumbnail"
                                    >
                                        <DownloadIcon className="w-4 h-4" />
                                        <span>Download</span>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="relative aspect-video w-full bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center border border-gray-700 group">
                        {isImageLoading && <ImageLoader text="Generating Thumbnail..." />}
                        
                        {thumbnailImage && (
                            <button
                                onClick={() => setIsPreviewOpen(true)}
                                className="w-full h-full block relative cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-900 rounded-lg"
                                aria-label="Enlarge thumbnail preview"
                                disabled={!canInteractWithImage}
                            >
                                <img 
                                    src={thumbnailImage} 
                                    alt="AI-generated thumbnail preview" 
                                    className={`w-full h-full object-cover transition-all duration-300 ${isCompositing || isImproving ? 'opacity-50 blur-sm' : 'group-hover:scale-105'}`} 
                                />
                                {canInteractWithImage && (
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <ZoomIcon className="w-12 h-12 text-white" />
                                    </div>
                                )}
                            </button>
                        )}
                        
                        {isCompositing && (
                            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center z-10">
                                <ImageLoader text="Adding headshot..." />
                            </div>
                        )}
                        
                        {isImproving && (
                             <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center z-10">
                                <ImageLoader text="Improving thumbnail..." />
                            </div>
                        )}

                        {!thumbnailImage && !isImageLoading && !isCompositing && !isImproving && (
                             imageError ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-red-300 bg-red-900/20 p-4">
                                    <WarningIcon className="w-10 h-10 text-red-400 mb-2" />
                                    <p className="font-semibold text-red-200">Image Generation Failed</p>
                                    <p className="text-xs text-red-300 mt-1 max-w-md">{imageError}</p>
                                    <p className="text-xs text-gray-400 mt-2 max-w-md">This can occur with sensitive topics due to safety policies. Your titles and hashtags are still available.</p>
                                </div>
                            ) : (
                                <div className="text-center text-gray-500 p-4">
                                    <p>Thumbnail preview will appear here.</p>
                                    <p className="text-xs mt-1">(Image generation can take a moment)</p>
                                </div>
                            )
                        )}
                    </div>
                    {isImprovingPanelOpen && (
                        <div className="mt-4 p-4 bg-gray-800 rounded-lg border border-gray-700 space-y-3 animate-fade-in">
                            <label htmlFor={`improve-prompt-${id}`} className="block text-sm font-medium text-gray-400">
                                Describe the changes you want to make:
                            </label>
                            <textarea
                                id={`improve-prompt-${id}`}
                                value={improvementPrompt}
                                onChange={(e) => setImprovementPrompt(e.target.value)}
                                placeholder="e.g., Make the background blue, change text to 'New Discovery!', add a sense of urgency..."
                                className="w-full p-2 bg-gray-900 border-2 border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500"
                                rows={2}
                            />
                            <div className="flex justify-end gap-2">
                                <button
                                    onClick={() => setIsImprovingPanelOpen(false)}
                                    className="px-4 py-2 text-sm bg-gray-600 hover:bg-gray-500 rounded-lg"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleImproveSubmit}
                                    disabled={!improvementPrompt.trim()}
                                    className="px-4 py-2 text-sm bg-red-600 hover:bg-red-700 rounded-lg disabled:bg-gray-500"
                                >
                                    Generate Improvement
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Titles Section */}
                <div>
                     <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                        <h3 className="text-2xl font-bold text-white">Video Title Options</h3>
                        <button
                            onClick={() => onRegenerateTitles(id)}
                            disabled={isRegeneratingTitles}
                            className="flex items-center gap-2 text-sm text-gray-300 hover:text-white bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            aria-label="Regenerate titles"
                        >
                            {isRegeneratingTitles ? <MiniSpinnerIcon className="w-4 h-4" /> : <RegenerateIcon className="w-4 h-4" />}
                            <span>{isRegeneratingTitles ? 'Regenerating...' : 'Regenerate'}</span>
                        </button>
                    </div>
                    <div className="space-y-3">
                        {results.titles.map((title, index) => (
                            <TitleCard key={index} title={title} />
                        ))}
                    </div>
                </div>

                {/* Hashtags Section */}
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-2xl font-bold text-white">Suggested Hashtags</h3>
                        <button 
                            onClick={handleCopyHashtags} 
                            className="flex items-center gap-2 text-sm text-gray-300 hover:text-white bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded-lg transition-colors"
                            aria-label="Copy all hashtags"
                        >
                            {copiedHashtags ? <CheckIcon className="w-4 h-4 text-green-400" /> : <CopyIcon className="w-4 h-4" />}
                            <span>{copiedHashtags ? 'Copied!' : 'Copy'}</span>
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {results.hashtags.map((tag, index) => (
                            <span key={index} className="bg-gray-700 text-gray-300 text-sm font-medium px-3 py-1 rounded-full">
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
            {thumbnailImage && (
                <ImagePreviewModal 
                    isOpen={isPreviewOpen}
                    onClose={() => setIsPreviewOpen(false)}
                    imageUrl={thumbnailImage}
                />
            )}
        </>
    );
};

export default ResultsDisplay;