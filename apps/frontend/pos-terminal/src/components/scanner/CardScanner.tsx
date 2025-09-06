// Card Scanner Component with QR/Barcode Support

import React, { useState, useEffect, useRef } from "react";
import {
  Scan,
  QrCode,
  CreditCard,
  X,
  CheckCircle,
  AlertCircle,
  Camera,
} from "lucide-react";
import TouchButton from "../ui/TouchButton";
import { ScannerResult } from "../../types";
import { SOUND_EFFECTS } from "../../constants";
import toast from "react-hot-toast";

interface CardScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (result: ScannerResult) => void;
  mode?: "qr" | "barcode" | "auto";
}

type ScannerMode = "qr" | "barcode" | "auto";

const CardScanner: React.FC<CardScannerProps> = ({
  isOpen,
  onClose,
  onScan,
  mode = "auto",
}) => {
  const [currentMode, setCurrentMode] = useState<ScannerMode>(mode);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string>("");
  const [error, setError] = useState<string>("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen]);

  const startCamera = async () => {
    try {
      setError("");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: { ideal: "environment" }, // Back camera
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsScanning(true);

        // Start scanning simulation
        simulateScanning();
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("دسترسی به دوربین ممکن نیست. لطفاً دسترسی دوربین را فعال کنید.");
      toast.error("خطا در دسترسی به دوربین");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  };

  // Simulate scanning process (in real implementation, use a library like ZXing or QuaggaJS)
  const simulateScanning = () => {
    // Mock scanning after 3 seconds
    setTimeout(() => {
      if (isScanning) {
        const mockCards = [
          "1234567890123456",
          "9876543210987654",
          "5555444433332222",
          "4111111111111111",
        ];

        const randomCard =
          mockCards[Math.floor(Math.random() * mockCards.length)];
        const scanFormat =
          currentMode === "qr"
            ? "qr"
            : currentMode === "barcode"
              ? "barcode"
              : "qr";

        handleScanSuccess(randomCard, scanFormat);
      }
    }, 3000);
  };

  const handleScanSuccess = (data: string, format: "qr" | "barcode") => {
    setScanResult(data);

    // Play success sound
    playSound("scan");

    // Vibrate if supported
    if ("vibrate" in navigator) {
      navigator.vibrate([100, 50, 100]);
    }

    const result: ScannerResult = {
      data,
      format,
      timestamp: new Date(),
    };

    // Show success message
    toast.success(`کارت اسکن شد: ****${data.slice(-4)}`, { duration: 3000 });

    // Close scanner after 1 second
    setTimeout(() => {
      onScan(result);
      onClose();
    }, 1000);
  };

  const handleManualEntry = () => {
    onClose();
    toast.info("لطفاً شماره کارت را به صورت دستی وارد کنید");
  };

  const playSound = (soundType: "scan" | "error") => {
    try {
      const audio = new Audio(
        soundType === "scan" ? SOUND_EFFECTS.SCAN : SOUND_EFFECTS.ERROR,
      );
      audio.volume = 0.3;
      audio.play().catch(console.warn);
    } catch (error) {
      console.warn("Could not play sound:", error);
    }
  };

  const toggleFlashlight = async () => {
    try {
      const track = streamRef.current?.getVideoTracks()[0];
      if (track) {
        const capabilities = track.getCapabilities();
        if (capabilities.torch) {
          const settings = track.getSettings();
          await track.applyConstraints({
            advanced: [{ torch: !settings.torch }],
          });
          toast.success(settings.torch ? "فلاش خاموش شد" : "فلاش روشن شد");
        } else {
          toast.info("فلاش در این دستگاه پشتیبانی نمی‌شود");
        }
      }
    } catch (error) {
      console.warn("Could not toggle flashlight:", error);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gray-50 px-6 py-4 border-b flex items-center justify-between">
          <div className="flex items-center space-x-3 space-x-reverse">
            <Scan className="w-8 h-8 text-blue-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-800">اسکنر کارت</h2>
              <p className="text-sm text-gray-600">
                {currentMode === "qr"
                  ? "اسکن QR Code"
                  : currentMode === "barcode"
                    ? "اسکن بارکد"
                    : "اسکن خودکار"}
              </p>
            </div>
          </div>
          <TouchButton variant="secondary" size="md" onClick={onClose}>
            <X className="w-5 h-5" />
          </TouchButton>
        </div>

        <div className="p-6">
          {error ? (
            /* Error State */
            <div className="text-center space-y-6">
              <AlertCircle className="w-16 h-16 text-red-500 mx-auto" />
              <div>
                <h3 className="text-lg font-bold text-red-800 mb-2">
                  خطا در دسترسی به دوربین
                </h3>
                <p className="text-red-600 mb-4">{error}</p>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">برای حل این مشکل:</p>
                  <ul className="text-sm text-gray-600 text-right space-y-1">
                    <li>• دسترسی دوربین را در تنظیمات مرورگر فعال کنید</li>
                    <li>
                      • مطمئن شوید دوربین توسط برنامه دیگری استفاده نمی‌شود
                    </li>
                    <li>• صفحه را رفرش کنید و دوباره تلاش کنید</li>
                  </ul>
                </div>
              </div>
              <div className="flex space-x-4 space-x-reverse justify-center">
                <TouchButton variant="primary" size="lg" onClick={startCamera}>
                  تلاش مجدد
                </TouchButton>
                <TouchButton
                  variant="secondary"
                  size="lg"
                  onClick={handleManualEntry}
                >
                  ورود دستی
                </TouchButton>
              </div>
            </div>
          ) : scanResult ? (
            /* Success State */
            <div className="text-center space-y-6">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              <div>
                <h3 className="text-lg font-bold text-green-800 mb-2">
                  اسکن موفق
                </h3>
                <p className="text-green-600">کارت با موفقیت اسکن شد</p>
                <p className="text-lg font-mono text-gray-800 mt-2">
                  ****{scanResult.slice(-4)}
                </p>
              </div>
            </div>
          ) : (
            /* Scanning State */
            <div className="space-y-6">
              {/* Camera View */}
              <div
                className="relative bg-black rounded-xl overflow-hidden"
                style={{ aspectRatio: "16/9" }}
              >
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />

                {/* Scanning Overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative">
                    {/* Scanning Frame */}
                    <div className="w-64 h-40 border-4 border-blue-500 rounded-lg relative">
                      <div className="absolute top-0 left-0 w-8 h-8 border-l-4 border-t-4 border-white rounded-tl-lg"></div>
                      <div className="absolute top-0 right-0 w-8 h-8 border-r-4 border-t-4 border-white rounded-tr-lg"></div>
                      <div className="absolute bottom-0 left-0 w-8 h-8 border-l-4 border-b-4 border-white rounded-bl-lg"></div>
                      <div className="absolute bottom-0 right-0 w-8 h-8 border-r-4 border-b-4 border-white rounded-br-lg"></div>

                      {/* Scanning Line */}
                      <div className="absolute inset-x-0 top-1/2 h-0.5 bg-blue-400 animate-pulse"></div>
                    </div>

                    {/* Instructions */}
                    <div className="text-center text-white mt-4">
                      <p className="text-lg font-medium">
                        کارت را در مرکز قاب قرار دهید
                      </p>
                      <p className="text-sm opacity-75 mt-1">
                        {currentMode === "qr"
                          ? "QR Code کارت را نشان دهید"
                          : currentMode === "barcode"
                            ? "بارکد کارت را نشان دهید"
                            : "QR Code یا بارکد کارت را نشان دهید"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Loading Indicator */}
                {isScanning && (
                  <div className="absolute top-4 left-4">
                    <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm flex items-center space-x-1 space-x-reverse">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                      <span>در حال اسکن...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Mode Selection */}
              <div className="grid grid-cols-3 gap-2 p-1 bg-gray-100 rounded-lg">
                <TouchButton
                  variant={currentMode === "qr" ? "primary" : "secondary"}
                  size="md"
                  onClick={() => setCurrentMode("qr")}
                >
                  <QrCode className="w-4 h-4 ml-1" />
                  QR Code
                </TouchButton>
                <TouchButton
                  variant={currentMode === "barcode" ? "primary" : "secondary"}
                  size="md"
                  onClick={() => setCurrentMode("barcode")}
                >
                  <CreditCard className="w-4 h-4 ml-1" />
                  بارکد
                </TouchButton>
                <TouchButton
                  variant={currentMode === "auto" ? "primary" : "secondary"}
                  size="md"
                  onClick={() => setCurrentMode("auto")}
                >
                  <Scan className="w-4 h-4 ml-1" />
                  خودکار
                </TouchButton>
              </div>

              {/* Controls */}
              <div className="flex space-x-4 space-x-reverse justify-center">
                <TouchButton
                  variant="secondary"
                  size="lg"
                  onClick={toggleFlashlight}
                >
                  💡 فلاش
                </TouchButton>
                <TouchButton
                  variant="secondary"
                  size="lg"
                  onClick={handleManualEntry}
                >
                  ورود دستی
                </TouchButton>
              </div>
            </div>
          )}
        </div>

        {/* Hidden canvas for image processing */}
        <canvas ref={canvasRef} className="hidden" width="640" height="480" />
      </div>
    </div>
  );
};

export default CardScanner;
