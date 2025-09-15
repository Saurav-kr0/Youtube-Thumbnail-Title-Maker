import React, { useEffect } from 'react';

interface ImagePreviewModalProps {
    isOpen: boolean;
    onClose: () => void;
    imageUrl: string;
}

const XIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({ isOpen, onClose, imageUrl }) => {
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'auto';
        };
    }, [isOpen, onClose]);

    if (!isOpen) {
        return null;
    }

    return (
        <div 
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 animate-fade-in" 
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="relative w-full max-w-4xl max-h-[90vh] p-4"
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking on the image container
            >
                <img src={imageUrl} alt="Enlarged thumbnail preview" className="block w-full h-full rounded-lg object-contain" />
                <button
                    onClick={onClose}
                    className="absolute top-0 right-0 m-4 bg-gray-900/50 rounded-full p-2 text-white hover:bg-gray-800/70 transition-colors"
                    aria-label="Close image preview"
                >
                    <XIcon className="w-6 h-6"/>
                </button>
            </div>
        </div>
    );
};

export default ImagePreviewModal;