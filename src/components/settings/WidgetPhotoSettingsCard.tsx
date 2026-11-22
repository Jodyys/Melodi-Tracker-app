"use client";

import React, { useEffect, useRef, useState } from "react";
import { ImagePlus, RotateCcw } from "lucide-react";

const PREVIEW_KEY = "melodi_widget_photo_preview_v1";

function cropImageForWidget(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file foto."));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Format gambar tidak didukung."));
      img.onload = () => {
        const targetW = 360;
        const targetH = 390;
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        const targetRatio = targetW / targetH;
        const srcRatio = img.width / img.height;
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;

        if (srcRatio > targetRatio) {
          sw = img.height * targetRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / targetRatio;
          sy = (img.height - sh) / 2;
        }

        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL("image/jpeg", 0.88));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function WidgetPhotoSettingsCard() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [isAndroidApp, setIsAndroidApp] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const bridge = (
      window as Window & {
        MelodiAndroid?: {
          setWidgetPhoto?: (dataUrl: string) => void;
          clearWidgetPhoto?: () => void;
        };
      }
    ).MelodiAndroid;
    setIsAndroidApp(Boolean(bridge?.setWidgetPhoto));

    try {
      const saved = localStorage.getItem(PREVIEW_KEY);
      if (saved) setPreview(saved);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSelectPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus(null);
    try {
      const dataUrl = await cropImageForWidget(file);
      setPreview(dataUrl);
      try {
        localStorage.setItem(PREVIEW_KEY, dataUrl);
      } catch {
        // Ignore storage quota
      }
      const bridge = (
        window as Window & {
          MelodiAndroid?: { setWidgetPhoto?: (d: string) => void };
        }
      ).MelodiAndroid;
      if (bridge?.setWidgetPhoto) {
        bridge.setWidgetPhoto(dataUrl);
        setStatus("Foto widget berhasil diperbarui! Cek layar beranda HP ✨");
      } else {
        setStatus("Preview tersimpan! Buka lewat aplikasi Melodi.apk di Android untuk pasang ke widget.");
      }
    } catch {
      setStatus("Gagal memproses foto. Coba pilih foto lain.");
    } finally {
      e.target.value = "";
    }
  };

  const handleResetPhoto = () => {
    setPreview(null);
    try {
      localStorage.removeItem(PREVIEW_KEY);
    } catch {
      // Ignore storage errors
    }
    const bridge = (
      window as Window & {
        MelodiAndroid?: { clearWidgetPhoto?: () => void };
      }
    ).MelodiAndroid;
    if (bridge?.clearWidgetPhoto) {
      bridge.clearWidgetPhoto();
    }
    setStatus("Foto widget dikembalikan ke animasi Capybara 🦫");
  };

  return (
    <div className="rounded-2xl border-[2.5px] border-d2-dark bg-d2-lavender/60 p-3.5 shadow-neo-sm space-y-2.5">
      <div className="flex items-center gap-3">
        <div className="h-14 w-12 rounded-xl border-2 border-d2-dark bg-white overflow-hidden flex items-center justify-center shrink-0">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt="Foto Widget Berdua"
              className="h-full w-full object-cover"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src="/mascots/capy-scooter-ride.png"
              alt="Default Capy"
              className="h-10 w-10 object-contain"
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-display text-xs sm:text-sm font-black text-d2-dark">
            Foto Widget Layar Beranda
          </p>
          <p className="text-[11px] font-bold text-d2-dark/80 leading-snug">
            {isAndroidApp
              ? "Upload foto berdua kalian untuk tampil di bingkai widget HP."
              : "Pasang foto berdua di widget Melodi.apk Android."}
          </p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleSelectPhoto}
      />

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-butter px-3 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm transition-transform duration-75 active:scale-95"
        >
          <ImagePlus size={14} strokeWidth={2.5} />
          <span>{preview ? "Ganti Foto" : "Pilih Foto Berdua"}</span>
        </button>

        {preview && (
          <button
            type="button"
            onClick={handleResetPhoto}
            className="inline-flex items-center gap-1 rounded-xl border-2 border-d2-dark bg-white px-3 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm transition-transform duration-75 active:scale-95"
          >
            <RotateCcw size={13} strokeWidth={2.5} />
            <span>Reset ke Capy</span>
          </button>
        )}
      </div>

      {status && (
        <p className="text-[11px] font-extrabold text-d2-dark bg-white/80 rounded-xl border border-d2-dark/20 px-2.5 py-1.5">
          {status}
        </p>
      )}
    </div>
  );
}
