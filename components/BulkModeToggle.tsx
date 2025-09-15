import React from 'react';

interface BulkModeToggleProps {
    isBulkMode: boolean;
    setIsBulkMode: (value: boolean) => void;
    disabled: boolean;
}

const BulkModeToggle: React.FC<BulkModeToggleProps> = ({ isBulkMode, setIsBulkMode, disabled }) => {
    return (
        <div className="flex items-center justify-center gap-4 mb-6">
            <span className={`font-medium transition-colors ${!isBulkMode ? 'text-white' : 'text-gray-500'}`}>Single Idea</span>
            <button
                onClick={() => setIsBulkMode(!isBulkMode)}
                disabled={disabled}
                type="button"
                className={`${isBulkMode ? 'bg-red-600' : 'bg-gray-700'} relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50`}
                role="switch"
                aria-checked={isBulkMode}
                aria-label="Toggle bulk mode"
            >
                <span
                    aria-hidden="true"
                    className={`${isBulkMode ? 'translate-x-5' : 'translate-x-0'} pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                />
            </button>
             <span className={`font-medium transition-colors ${isBulkMode ? 'text-white' : 'text-gray-500'}`}>Bulk Mode</span>
        </div>
    );
};

export default BulkModeToggle;
