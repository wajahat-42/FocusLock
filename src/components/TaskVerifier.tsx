import React, { useState, useRef } from 'react';
import { Camera, Upload, AlertCircle, CheckCircle2, RefreshCw, Zap, Flame } from 'lucide-react';
import { VerificationTask } from '../types';

interface TaskVerifierProps {
  task: VerificationTask;
  onSuccess: (feedback: string, xpEarned: number) => void;
  onClose: () => void;
}

export default function TaskVerifier({ task, onSuccess, onClose }: TaskVerifierProps) {
  const [useWebcam, setUseWebcam] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorString, setErrorString] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState<boolean | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Start webcam
  const startWebcam = async () => {
    setErrorString(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setUseWebcam(true);
    } catch (err: any) {
      console.error("Webcam blocked or unavailable:", err);
      setErrorString("Webcam permissions blocked or unavailable in this iframe. Please upload a snapshot file instead!");
      setUseWebcam(false);
    }
  };

  // Stop webcam
  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setUseWebcam(false);
  };

  // Capture snapshot from webcam
  const captureSnapshot = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/png');
        setPreviewImage(dataUrl);
        stopWebcam();
      }
    }
  };

  // Handle uploaded snapshot file
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit to Gemini validation backend
  const handleVerify = async () => {
    if (!previewImage) {
      setErrorString("Please capture or upload an image first!");
      return;
    }

    setIsLoading(true);
    setErrorString(null);
    setFeedbackMessage(null);
    setIsVerified(null);

    // Extract raw base64 data without metadata headers
    const base64Data = previewImage.split(',')[1];
    const mimeType = previewImage.split(';')[0].split(':')[1] || 'image/png';

    try {
      const res = await fetch('/api/verify-task', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          taskType: task.name,
          base64Image: base64Data,
          mimeType
        })
      });

      const data = await res.json();
      if (data.error) {
        setErrorString(data.error);
        setIsVerified(false);
      } else {
        setIsVerified(data.verified);
        setFeedbackMessage(data.feedback);
        if (data.verified) {
          // Trigger success callbacks
          onSuccess(data.feedback, 50); // Give 50 XP
        }
      }
    } catch (err: any) {
      console.error(err);
      setErrorString("Verification failed. Please configure your GEMINI_API_KEY in Secrets, or try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white max-w-md mx-auto shadow-2xl space-y-5">
      <div className="flex border-b border-slate-800 pb-3 items-center justify-between">
        <div>
          <span className="text-xs uppercase font-mono tracking-wider font-semibold text-emerald-400">
            AI Task Gatekeeper
          </span>
          <h3 className="text-lg font-semibold font-display">{task.name}</h3>
        </div>
        <button 
          onClick={() => { stopWebcam(); onClose(); }}
          className="text-slate-400 hover:text-white font-semibold text-sm px-2 py-1 rounded-lg hover:bg-slate-800"
        >
          Cancel
        </button>
      </div>

      <div className="text-slate-300 text-sm bg-slate-950 p-4 border border-slate-800/80 rounded-xl space-y-1">
        <div className="font-semibold text-white">Objective:</div>
        <div>{task.action}</div>
        <div className="text-xs text-slate-400 mt-2 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          Requirement: <span className="text-amber-400 font-mono font-medium">{task.baseRequirement}</span>
        </div>
      </div>

      {errorString && (
        <div className="bg-rose-500/10 border border-rose-500/25 p-3 rounded-xl text-rose-300 text-xs flex gap-2.5 items-start">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{errorString}</span>
        </div>
      )}

      {/* Media Capture / Display viewport */}
      <div className="bg-slate-950 rounded-xl relative overflow-hidden aspect-video border border-slate-800 flex flex-col items-center justify-center">
        {useWebcam ? (
          <div className="w-full h-full relative">
            <video 
              ref={videoRef} 
              className="w-full h-full object-cover scale-x-[-1]"
              playsInline
              muted
            />
            <button
              onClick={captureSnapshot}
              className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 px-4 py-2 rounded-full font-semibold hover:bg-emerald-400 active:scale-95 shadow-lg flex items-center gap-1.5 transition text-sm"
            >
              <Camera className="w-4 h-4" /> Snapshot
            </button>
          </div>
        ) : previewImage ? (
          <div className="w-full h-full relative">
            <img src={previewImage} className="w-full h-full object-cover" alt="Verification snapshot" />
            <button
              onClick={() => { setPreviewImage(null); }}
              className="absolute top-2 right-2 bg-slate-900/80 hover:bg-slate-900 hover:text-white text-xs px-2.5 py-1 rounded text-slate-300 font-mono"
            >
              Retake / Clear
            </button>
          </div>
        ) : (
          <div className="text-center p-6 space-y-4">
            <div className="text-slate-500 text-sm">Select input mechanism to verify challenge:</div>
            <div className="flex gap-4 justify-center">
              <button
                onClick={startWebcam}
                className="bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-100 font-medium px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 border border-slate-700/50 transition-all active:scale-95 shadow-md"
              >
                <Camera className="w-4 h-4 text-emerald-400" /> Use Webcam
              </button>
              
              <label className="bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-100 font-medium px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 border border-slate-700/50 transition-all cursor-pointer active:scale-95 shadow-md">
                <Upload className="w-4 h-4 text-blue-400" />
                <span>Upload Snapshot</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileUpload} 
                  className="hidden" 
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {previewImage && !isLoading && isVerified === null && (
        <button
          onClick={handleVerify}
          className="w-full bg-indigo-600 hover:bg-indigo-500 font-semibold py-3 px-4 rounded-xl text-white transition-all hover:shadow-indigo-500/20 hover:shadow-lg flex items-center justify-center gap-2"
        >
          <SparkleIcon className="w-4 h-4 text-amber-300" /> Perform AI Verification
        </button>
      )}

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-4 space-y-2">
          <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
          <span className="text-xs text-slate-400 font-mono tracking-wide">
            Gemini is evaluating your snapshot authenticity...
          </span>
        </div>
      )}

      {isVerified !== null && !isLoading && (
        <div className={`p-4 rounded-xl border ${
          isVerified 
            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200' 
            : 'bg-rose-500/10 border-rose-500/25 text-rose-200'
        } space-y-2`}>
          <div className="flex items-center gap-2 font-semibold">
            {isVerified ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                Verified & Complete! (+50 XP)
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-rose-400" />
                Validation Unsuccessful
              </>
            )}
          </div>
          <p className="text-sm italic">{feedbackMessage}</p>
          {!isVerified && (
            <button
              onClick={() => { setIsVerified(null); setPreviewImage(null); }}
              className="mt-2 text-xs text-indigo-400 hover:text-indigo-300 font-semibold underline"
            >
              Try different snapshot or posture
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function SparkleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275Z" />
      <path d="m5 3 1 2.5L8.5 6 6 7 5 9.5 4 7 1.5 6 4 5 5 3Z" />
      <path d="m19 17 1 2.5 2.5.5-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5Z" />
    </svg>
  );
}
