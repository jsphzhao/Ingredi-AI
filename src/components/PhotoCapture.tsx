import { useCallback, useRef, useState } from "react";
import type { CapturedPhoto } from "../types";

interface PhotoCaptureProps {
  photos: CapturedPhoto[];
  onPhotosChange: (photos: CapturedPhoto[]) => void;
  onDetect: () => void;
  disabled?: boolean;
}

function canUseLiveCamera() {
  return (
    typeof window !== "undefined" &&
    window.isSecureContext &&
    !!navigator.mediaDevices?.getUserMedia
  );
}

export function PhotoCapture({
  photos,
  onPhotosChange,
  onDetect,
  disabled,
}: PhotoCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const liveCamera = canUseLiveCamera();

  const addPhoto = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const photo: CapturedPhoto = {
        id: `photo-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      };
      onPhotosChange([...photos, photo]);
    },
    [photos, onPhotosChange]
  );

  const removePhoto = useCallback(
    (id: string) => {
      const removed = photos.find((p) => p.id === id);
      if (removed) URL.revokeObjectURL(removed.previewUrl);
      onPhotosChange(photos.filter((p) => p.id !== id));
    },
    [photos, onPhotosChange]
  );

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOpen(false);
  }, []);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch {
      alert("Could not access camera. Use Take photo or upload instead.");
    }
  }, []);

  const openCamera = useCallback(() => {
    if (cameraOpen) {
      stopCamera();
      return;
    }
    if (liveCamera) void startCamera();
    else cameraInputRef.current?.click();
  }, [cameraOpen, liveCamera, startCamera, stopCamera]);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        addPhoto(new File([blob], "capture.jpg", { type: "image/jpeg" }));
        stopCamera();
      },
      "image/jpeg",
      0.92
    );
  }, [addPhoto, stopCamera]);

  return (
    <section className="card capture-card" aria-labelledby="capture-heading">
      <h2 id="capture-heading">1. Photograph your ingredients</h2>
      <p className="lead">
        Take a photo of your fridge, pantry shelf, or countertop. You can add
        multiple photos for better detection.
      </p>

      <ul className="tips-list" aria-label="Photo tips">
        <li>Use good lighting</li>
        <li>Spread ingredients out so they are visible</li>
        <li>Turn labels forward on packaged items</li>
        <li>Add missing items manually on the next step</li>
      </ul>

      <div className="photo-grid" role="list">
        {photos.map((photo) => (
          <div key={photo.id} className="photo-thumb" role="listitem">
            <img src={photo.previewUrl} alt="Ingredient photo" />
            <button
              type="button"
              className="photo-remove"
              onClick={() => removePhoto(photo.id)}
              disabled={disabled}
              aria-label="Remove photo"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        multiple
        className="sr-only"
        disabled={disabled}
        onChange={(e) => {
          const files = e.target.files;
          if (files) Array.from(files).forEach(addPhoto);
          e.target.value = "";
        }}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        disabled={disabled}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) addPhoto(file);
          e.target.value = "";
        }}
      />

      <div className="btn-row">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => inputRef.current?.click()}
          disabled={disabled}
        >
          Upload photos
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={openCamera}
          disabled={disabled}
        >
          {cameraOpen ? "Close camera" : liveCamera ? "Use camera" : "Take photo"}
        </button>
      </div>

      {cameraOpen && (
        <div className="camera-panel">
          <video ref={videoRef} playsInline muted />
          <canvas ref={canvasRef} className="sr-only" />
          <button type="button" className="btn btn-primary" onClick={capturePhoto}>
            Capture
          </button>
        </div>
      )}

      <button
        type="button"
        className="btn btn-primary btn-lg"
        onClick={onDetect}
        disabled={disabled || photos.length === 0}
      >
        Detect ingredients
      </button>
    </section>
  );
}
