import React, { useState, useRef } from 'react';

interface LogoUploaderProps {
  onClose: () => void;
  onLogoUpload: (dataUrl: string) => void;
  onLogoReset: () => void;
  currentLogo: string;
}

const LogoUploader: React.FC<LogoUploaderProps> = ({ onClose, onLogoUpload, onLogoReset, currentLogo }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        alert("File is too large. Please select a logo smaller than 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = () => {
    if (preview) {
      onLogoUpload(preview);
    }
  };
  
  const handleReset = () => {
    onLogoReset();
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4 sm:p-6 w-full max-w-md">
        <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-white text-center mb-4">
          Manage Custom Logo
        </h3>
        <div className="mt-4 flex flex-col items-center">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 text-center">Upload your own logo file (e.g., logo.jpg). It will be saved in your browser for future visits.</p>
            <div className="w-32 h-32 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center overflow-hidden mb-4 border-2 border-gray-300 dark:border-gray-600">
                <img src={preview || currentLogo} alt="Logo Preview" className="w-full h-full object-contain" />
            </div>
            <input
                type="file"
                accept="image/png, image/jpeg, image/gif, image/svg+xml"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
            />
            <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
            >
                Choose File...
            </button>
        </div>
        <div className="mt-6 flex flex-col sm:flex-row-reverse gap-3">
          <button
            type="button"
            onClick={handleUpload}
            disabled={!preview}
            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm disabled:bg-indigo-400 disabled:cursor-not-allowed"
          >
            Save Custom Logo
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:text-sm"
          >
            Reset to Default
          </button>
           <button
            type="button"
            onClick={onClose}
            className="w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-700 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogoUploader;
