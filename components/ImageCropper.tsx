
import React, { useRef, useEffect } from 'react';

// Since we are loading Cropper.js via a script tag, we declare it globally
declare const Cropper: any;

interface ImageCropperProps {
  imageSrc: string;
  onCropComplete: (dataUrl: string) => void;
  onCancel: () => void;
}

const ImageCropper: React.FC<ImageCropperProps> = ({ imageSrc, onCropComplete, onCancel }) => {
  const imageRef = useRef<HTMLImageElement>(null);
  const cropperRef = useRef<any>(null);

  useEffect(() => {
    if (imageRef.current && imageSrc) {
      const cropper = new Cropper(imageRef.current, {
        aspectRatio: 1,
        viewMode: 1,
        dragMode: 'move',
        background: false,
        cropBoxMovable: false,
        cropBoxResizable: false,
        guides: false,
        center: false,
        highlight: false,
        toggleDragModeOnDblclick: false,
      });
      cropperRef.current = cropper;

      return () => {
        cropper.destroy();
      };
    }
  }, [imageSrc]);

  const handleCrop = () => {
    if (cropperRef.current) {
      const croppedCanvas = cropperRef.current.getCroppedCanvas({
        width: 512,
        height: 512,
        imageSmoothingQuality: 'high',
      });
      onCropComplete(croppedCanvas.toDataURL('image/png'));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4 sm:p-6 w-full max-w-lg">
        <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-white text-center mb-4">
          Adjust Your Photo
        </h3>
        <div className="w-full h-64 sm:h-80 bg-gray-900 overflow-hidden">
          <img ref={imageRef} src={imageSrc} alt="Source" style={{ maxWidth: '100%', display: 'block' }}/>
        </div>
        <div className="mt-6 flex flex-col sm:flex-row-reverse gap-3">
          <button
            type="button"
            onClick={handleCrop}
            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
          >
            Confirm
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-700 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:text-sm"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageCropper;