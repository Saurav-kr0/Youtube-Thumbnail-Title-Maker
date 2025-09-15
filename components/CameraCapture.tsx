import React, { useRef, useEffect, useState, useCallback } from 'react';

interface CameraCaptureProps {
    onCapture: (imageDataUrl: string) => void;
    onClose: () => void;
}

const CameraIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.776 48.776 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
    </svg>
);


const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let stream: MediaStream | null = null;
        
        const startCamera = async () => {
            try {
                stream = await navigator.mediaDevices.getUserMedia({ 
                    video: {
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                        facingMode: 'user'
                    } 
                });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Error accessing camera:", err);
                setError("Could not access camera. Please check your browser permissions.");
            }
        };

        startCamera();

        return () => {
            stream?.getTracks().forEach(track => track.stop());
        };
    }, []);

    const handleCapture = useCallback(() => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (video && canvas) {
            const context = canvas.getContext('2d');
            if (context) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/png');
                onCapture(dataUrl);
            }
        }
    }, [onCapture]);

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 animate-fade-in" aria-modal="true" role="dialog">
            <div className="bg-gray-900 rounded-2xl border border-gray-700 p-6 w-full max-w-2xl text-white shadow-xl">
                 <h2 className="text-2xl font-bold mb-4 text-center">Capture Headshot</h2>
                <div className="aspect-video w-full bg-black rounded-lg overflow-hidden relative border border-gray-600">
                    {error ? (
                        <div className="w-full h-full flex items-center justify-center text-red-400 text-center p-4">
                            <p>{error}</p>
                        </div>
                    ) : (
                        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" style={{ transform: 'scaleX(-1)' }}/>
                    )}
                </div>
                <div className="mt-6 flex justify-center items-center gap-4">
                     <button 
                        onClick={onClose}
                        className="py-2 px-6 bg-gray-700 hover:bg-gray-600 font-semibold rounded-lg transition-colors"
                        aria-label="Close camera view"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleCapture}
                        disabled={!!error}
                        className="flex items-center gap-2 py-3 px-8 bg-red-600 hover:bg-red-700 font-bold rounded-lg transition-all transform hover:scale-105 disabled:bg-gray-600 disabled:scale-100"
                        aria-label="Capture photo"
                    >
                        <CameraIcon className="w-5 h-5" />
                        Capture
                    </button>
                </div>
                 <canvas ref={canvasRef} className="hidden" />
            </div>
        </div>
    );
};

export default CameraCapture;