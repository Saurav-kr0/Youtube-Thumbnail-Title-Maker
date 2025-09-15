import React, { useRef } from 'react';

const UploadIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
    </svg>
);
const CameraIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" >
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.776 48.776 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
    </svg>
);
const XCircleIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);


interface IdeaInputProps {
    value: string;
    onChange: (value: string) => void;
    onSubmit: () => void;
    isLoading: boolean;
    style: string;
    onStyleChange: (style: string) => void;
    isBulkMode: boolean;
    headshot: string | null;
    setHeadshot: (value: string | null) => void;
    onOpenCamera: () => void;
}

const IdeaInput: React.FC<IdeaInputProps> = ({ value, onChange, onSubmit, isLoading, style, onStyleChange, isBulkMode, headshot, setHeadshot, onOpenCamera }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
            onSubmit();
        }
    };
    
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setHeadshot(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
        event.target.value = ''; // Reset file input
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="w-full space-y-4">
            {/* Block 1: Main Inputs */}
            <div className="p-4 bg-gray-800 border-2 border-gray-700 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                        <label htmlFor="video-idea" className="block text-sm font-medium text-gray-400 mb-2">
                            Video Idea(s) {isBulkMode ? "(one per line)" : "(Cmd/Ctrl+Enter to submit)"}
                        </label>
                        <textarea
                            id="video-idea"
                            value={value}
                            onChange={(e) => onChange(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={isBulkMode 
                                ? "e.g., Making sourdough bread from scratch\nRecreating a famous movie scene with cats\nBuilding a PC for under $500" 
                                : "e.g., A video about making the perfect sourdough bread from scratch..."}
                            className="w-full h-24 p-4 bg-gray-900 border-2 border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                            disabled={isLoading}
                        />
                    </div>
                    <div>
                        <label htmlFor="thumbnail-style" className="block text-sm font-medium text-gray-400 mb-2">
                            Thumbnail Style
                        </label>
                        <select
                            id="thumbnail-style"
                            value={style}
                            onChange={(e) => onStyleChange(e.target.value)}
                            disabled={isLoading}
                            className="w-full p-4 bg-gray-900 border-2 border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors appearance-none"
                            style={{
                               backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                               backgroundPosition: 'right 0.5rem center',
                               backgroundRepeat: 'no-repeat',
                               backgroundSize: '1.5em 1.5em',
                            }}
                        >
                            <option>Professional</option>
                            <option>Funny</option>
                            <option>Dramatic</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Block 2: Optional Headshot */}
            <div className="p-4 bg-gray-800 border-2 border-gray-700 rounded-lg">
                <label className="block text-sm font-medium text-gray-400 mb-2">Optional: Add Your Headshot</label>
                <div className="flex items-center gap-4">
                    {!headshot ? (
                        <>
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept="image/png, image/jpeg"
                                className="hidden"
                            />
                            <button onClick={handleUploadClick} disabled={isLoading} className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors disabled:opacity-50">
                                <UploadIcon className="w-5 h-5"/> Upload Image
                            </button>
                            <button onClick={onOpenCamera} disabled={isLoading} className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors disabled:opacity-50">
                                <CameraIcon className="w-5 h-5"/> Take Photo
                            </button>
                        </>
                    ) : (
                        <div className="relative">
                            <img src={headshot} alt="Headshot preview" className="h-16 w-16 rounded-lg object-cover" />
                            <button 
                                onClick={() => setHeadshot(null)}
                                className="absolute -top-2 -right-2 bg-gray-800 rounded-full text-white hover:text-red-500 transition-colors"
                                aria-label="Remove headshot"
                            >
                                <XCircleIcon className="w-6 h-6"/>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <button
                onClick={onSubmit}
                disabled={isLoading || !value.trim()}
                className="w-full py-3 px-6 bg-red-600 text-white font-bold rounded-lg shadow-md hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100"
            >
                {isLoading ? 'Generating...' : 'Generate Ideas'}
            </button>
        </div>
    );
};

export default IdeaInput;