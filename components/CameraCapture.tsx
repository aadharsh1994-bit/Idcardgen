import React, { useRef, useEffect, useCallback, useState } from 'react';

interface CameraCaptureProps {
  onCapture: (dataUrl: string) => void;
  onClose: () => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraState, setCameraState] = useState<'initializing' | 'active' | 'error'>('initializing');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    setCameraState('initializing');
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraState('active');
      }
    } catch (err) {
      console.error("Error accessing camera: ", err);
      let message = "Could not access the camera. Please ensure you have given permission and are on a secure (HTTPS) connection.";
      if (err instanceof Error) {
        if (err.name === 'NotAllowedError') {
          message = "Camera access was denied. To use this feature, please allow camera access for this site in your browser settings.";
        } else if (err.name === 'NotFoundError') {
          message = "No camera was found on your device. Please connect a camera and try again.";
        } else if (err.name === 'NotReadableError') {
          message = "The camera may be in use by another application. Please close the other application and try again.";
        }
      }
      setErrorMessage(message);
      setCameraState('error');
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current && cameraState === 'active') {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        const video = videoRef.current;
        canvasRef.current.width = video.videoWidth;
        canvasRef.current.height = video.videoHeight;
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const dataUrl = canvasRef.current.toDataURL('image/png');
        onCapture(dataUrl);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-4 sm:p-6 w-full max-w-lg">
        <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-white text-center mb-4">
          Take a Photo
        </h3>
        <div className="relative w-full aspect-video bg-gray-900 rounded-md overflow-hidden flex items-center justify-center text-white">
          {cameraState === 'initializing' && <p>Starting camera...</p>}
          {cameraState === 'error' && (
            <div className="p-4 text-center">
              <p className="font-semibold text-red-400">Camera Error</p>
              <p className="text-sm mt-2 text-gray-300">{errorMessage}</p>
            </div>
          )}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${cameraState !== 'active' ? 'hidden' : ''}`}
          ></video>
          <canvas ref={canvasRef} className="hidden"></canvas>
        </div>
        <div className="mt-6 flex flex-col sm:flex-row-reverse gap-3">
          <button
            type="button"
            onClick={handleCapture}
            disabled={cameraState !== 'active'}
            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm disabled:bg-indigo-400 disabled:cursor-not-allowed"
          >
            Capture
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-600 shadow-sm px-4 py-2 bg-white dark:bg-gray-700 text-base font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:text-sm"
          >
            {cameraState === 'error' ? 'Close' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CameraCapture;