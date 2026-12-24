"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ImagePlus, Move, RotateCcw, X, ZoomIn, ZoomOut } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const PREVIEW_KEY = "melodi_widget_photo_preview_v1";
const PREVIEW_LIST_KEY = "melodi_widget_photos_v2";
const CROP_BOX_SIZE = 220;
const OUTPUT_SIZE = 720;
const MAX_PHOTOS = 4;

type AndroidWidgetBridge = {
  setWidgetPhoto?: (dataUrl: string) => void;
  setWidgetPhotos?: (jsonArrayStr: string) => void;
  clearWidgetPhoto?: () => void;
};

function parseStoredPhotos(raw: string | null | undefined): string[] {
  if (!raw) return [];
  if (raw.startsWith("[")) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === "string" && item.length > 0).slice(0, MAX_PHOTOS);
      }
    } catch {
      return [];
    }
  }
  return [raw];
}

function serializePhotos(photos: string[]): string | null {
  if (photos.length === 0) return null;
  if (photos.length === 1) return photos[0];
  return JSON.stringify(photos.slice(0, MAX_PHOTOS));
}

function pushPhotosToAndroid(bridge: AndroidWidgetBridge | undefined, photos: string[]): boolean {
  if (!bridge) return false;
  if (photos.length === 0) {
    bridge.clearWidgetPhoto?.();
    return Boolean(bridge.clearWidgetPhoto);
  }
  if (bridge.setWidgetPhotos) {
    bridge.setWidgetPhotos(JSON.stringify(photos.slice(0, MAX_PHOTOS)));
    return true;
  }
  if (bridge.setWidgetPhoto) {
    bridge.setWidgetPhoto(photos[0]);
    return true;
  }
  return false;
}

interface CropState {
  src: string;
  naturalWidth: number;
  naturalHeight: number;
  zoom: number;
  offsetX: number;
  offsetY: number;
}

function clampOffsets(
  naturalWidth: number,
  naturalHeight: number,
  zoom: number,
  offsetX: number,
  offsetY: number
): { offsetX: number; offsetY: number } {
  const baseScale = Math.max(
    CROP_BOX_SIZE / naturalWidth,
    CROP_BOX_SIZE / naturalHeight
  );
  const displayW = naturalWidth * baseScale * zoom;
  const displayH = naturalHeight * baseScale * zoom;
  const maxX = Math.max(0, (displayW - CROP_BOX_SIZE) / 2);
  const maxY = Math.max(0, (displayH - CROP_BOX_SIZE) / 2);
  return {
    offsetX: Math.min(maxX, Math.max(-maxX, offsetX)),
    offsetY: Math.min(maxY, Math.max(-maxY, offsetY)),
  };
}

function renderCroppedSquare(crop: CropState): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error("Gagal memproses gambar."));
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(crop.src);
        return;
      }

      const baseScale = Math.max(
        CROP_BOX_SIZE / crop.naturalWidth,
        CROP_BOX_SIZE / crop.naturalHeight
      );
      const totalScale = baseScale * crop.zoom;
      const ratioToOutput = OUTPUT_SIZE / CROP_BOX_SIZE;

      const drawW = crop.naturalWidth * totalScale * ratioToOutput;
      const drawH = crop.naturalHeight * totalScale * ratioToOutput;
      const drawX =
        (OUTPUT_SIZE - drawW) / 2 + crop.offsetX * ratioToOutput;
      const drawY =
        (OUTPUT_SIZE - drawH) / 2 + crop.offsetY * ratioToOutput;

      ctx.fillStyle = "#FFFDF5";
      ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
      resolve(canvas.toDataURL("image/jpeg", 0.92));
    };
    img.src = crop.src;
  });
}

export function WidgetPhotoSettingsCard() {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    origOffsetX: number;
    origOffsetY: number;
  } | null>(null);

  const [photos, setPhotos] = useState<string[]>([]);
  const [cropState, setCropState] = useState<CropState | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [isAndroidApp, setIsAndroidApp] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const bridge = (window as Window & { MelodiAndroid?: AndroidWidgetBridge }).MelodiAndroid;
    setIsAndroidApp(Boolean(bridge?.setWidgetPhotos || bridge?.setWidgetPhoto));

    let localPhotos: string[] = [];
    try {
      const savedList = localStorage.getItem(PREVIEW_LIST_KEY);
      localPhotos = parseStoredPhotos(savedList ?? localStorage.getItem(PREVIEW_KEY));
      if (localPhotos.length > 0) setPhotos(localPhotos);
    } catch {
      // Ignore storage errors
    }

    // Restore widget photos from Supabase backup when local cache is empty or stale
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let cancelled = false;
    (async () => {
      try {
        const { data: authData } = await supabase.auth.getUser();
        const userId = authData.user?.id;
        if (!userId || cancelled) return;
        const { data, error } = await supabase
          .from("profiles")
          .select("widget_photo_url")
          .eq("id", userId)
          .single();
        if (error || cancelled) return;
        const remotePhotos = parseStoredPhotos(data?.widget_photo_url as string | null | undefined);
        if (
          remotePhotos.length > 0 &&
          JSON.stringify(remotePhotos) !== JSON.stringify(localPhotos)
        ) {
          setPhotos(remotePhotos);
          try {
            localStorage.setItem(PREVIEW_LIST_KEY, JSON.stringify(remotePhotos));
          } catch {
            // Ignore storage quota
          }
          pushPhotosToAndroid(bridge, remotePhotos);
        }
      } catch {
        // Ignore if migration 008_widget_photo.sql is not applied yet
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSelectPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus(null);

    const reader = new FileReader();
    reader.onerror = () => setStatus("Gagal membaca file foto.");
    reader.onload = (ev) => {
      const src = ev.target?.result as string;
      const img = new Image();
      img.onerror = () => setStatus("Format gambar tidak didukung.");
      img.onload = () => {
        setCropState({
          src,
          naturalWidth: img.width,
          naturalHeight: img.height,
          zoom: 1,
          offsetX: 0,
          offsetY: 0,
        });
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleZoomChange = (nextZoom: number) => {
    setCropState((prev) => {
      if (!prev) return null;
      const clampedZoom = Math.min(3, Math.max(1, nextZoom));
      const { offsetX, offsetY } = clampOffsets(
        prev.naturalWidth,
        prev.naturalHeight,
        clampedZoom,
        prev.offsetX,
        prev.offsetY
      );
      return { ...prev, zoom: clampedZoom, offsetX, offsetY };
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!cropState) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origOffsetX: cropState.offsetX,
      origOffsetY: cropState.offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || !cropState) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const { offsetX, offsetY } = clampOffsets(
      cropState.naturalWidth,
      cropState.naturalHeight,
      cropState.zoom,
      dragRef.current.origOffsetX + dx,
      dragRef.current.origOffsetY + dy
    );
    setCropState((prev) => (prev ? { ...prev, offsetX, offsetY } : null));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const persistPhotos = async (nextPhotos: string[], successMessage: string) => {
    setPhotos(nextPhotos);
    try {
      if (nextPhotos.length === 0) {
        localStorage.removeItem(PREVIEW_LIST_KEY);
        localStorage.removeItem(PREVIEW_KEY);
      } else {
        localStorage.setItem(PREVIEW_LIST_KEY, JSON.stringify(nextPhotos));
        localStorage.setItem(PREVIEW_KEY, nextPhotos[0]);
      }
    } catch {
      // Ignore storage quota
    }

    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      try {
        const { data: authData } = await supabase.auth.getUser();
        if (authData.user?.id) {
          await supabase
            .from("profiles")
            .update({ widget_photo_url: serializePhotos(nextPhotos) })
            .eq("id", authData.user.id);
        }
      } catch {
        // Ignore cloud backup error so local widget update still succeeds
      }
    }

    const bridge = (window as Window & { MelodiAndroid?: AndroidWidgetBridge }).MelodiAndroid;
    const syncedToAndroid = pushPhotosToAndroid(bridge, nextPhotos);
    if (nextPhotos.length === 0) {
      setStatus("Foto widget dikembalikan ke animasi Capybara");
    } else if (syncedToAndroid) {
      setStatus(successMessage);
    } else {
      setStatus(
        "Preview tersimpan! Buka lewat aplikasi Melodi.apk di Android untuk pasang ke widget."
      );
    }
  };

  const handleApplyCrop = async () => {
    if (!cropState) return;
    setIsSaving(true);
    setStatus(null);
    try {
      const dataUrl = await renderCroppedSquare(cropState);
      const nextPhotos = [...photos, dataUrl].slice(0, MAX_PHOTOS);
      setCropState(null);
      await persistPhotos(
        nextPhotos,
        nextPhotos.length > 1
          ? `${nextPhotos.length} foto HD terpasang! Widget akan berganti otomatis âœ¨`
          : "Foto HD widget berhasil diperbarui! Cek layar beranda HP âœ¨"
      );
    } catch {
      setStatus("Gagal memproses foto. Coba pilih foto lain.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemovePhotoAt = async (index: number) => {
    const nextPhotos = photos.filter((_, idx) => idx !== index);
    await persistPhotos(nextPhotos, "Foto widget diperbarui âœ¨");
  };

  const handleResetPhoto = async () => {
    setCropState(null);
    await persistPhotos([], "Foto widget dikembalikan ke animasi Capybara");
  };

  const cropPreviewStyle = cropState
    ? (() => {
        const baseScale = Math.max(
          CROP_BOX_SIZE / cropState.naturalWidth,
          CROP_BOX_SIZE / cropState.naturalHeight
        );
        const w = cropState.naturalWidth * baseScale * cropState.zoom;
        const h = cropState.naturalHeight * baseScale * cropState.zoom;
        return {
          width: `${w}px`,
          height: `${h}px`,
          left: `${(CROP_BOX_SIZE - w) / 2 + cropState.offsetX}px`,
          top: `${(CROP_BOX_SIZE - h) / 2 + cropState.offsetY}px`,
        };
      })()
    : undefined;

  return (
    <div className="rounded-2xl border-[2.5px] border-d2-dark bg-d2-tosca-light p-3.5 shadow-neo-sm space-y-2.5">
      <div className="flex items-center gap-3">
        <div className="h-14 w-14 rounded-2xl border-2 border-d2-dark bg-white overflow-hidden flex items-center justify-center shrink-0">
          {photos[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photos[0]}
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
            Foto Widget Layar Beranda ({photos.length}/{MAX_PHOTOS})
          </p>
          <p className="text-[11px] font-bold text-d2-dark/80 leading-snug">
            {isAndroidApp
              ? "Upload hingga 4 foto HD; kalau lebih dari 1 foto akan berganti otomatis."
              : "Upload hingga 4 foto HD untuk slideshow widget Melodi.apk."}
          </p>
        </div>
      </div>

      {photos.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {photos.map((photoSrc, idx) => (
            <div
              key={`${idx}-${photoSrc.slice(-16)}`}
              className="relative aspect-square rounded-xl border-2 border-d2-dark bg-white overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoSrc}
                alt={`Foto Widget ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => handleRemovePhotoAt(idx)}
                aria-label={`Hapus foto ${idx + 1}`}
                className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full border border-d2-dark bg-white/95 text-d2-dark shadow-sm"
              >
                <X size={11} strokeWidth={3} />
              </button>
            </div>
          ))}
        </div>
      )}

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
          disabled={photos.length >= MAX_PHOTOS}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-butter px-3 py-1.5 text-xs font-black text-d2-dark shadow-neo-sm transition-transform duration-75 active:scale-95 disabled:opacity-50"
        >
          <ImagePlus size={14} strokeWidth={2.5} />
          <span>
            {photos.length >= MAX_PHOTOS
              ? "Maksimal 4 Foto"
              : photos.length > 0
              ? `Tambah Foto (${photos.length}/${MAX_PHOTOS})`
              : "Pilih Foto Berdua"}
          </span>
        </button>

        {photos.length > 0 && (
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

      {/* Interactive Crop & Zoom Modal */}
      {cropState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-d2-dark/70 p-4">
          <div className="w-full max-w-sm rounded-3xl border-[2.5px] border-d2-dark bg-d2-cream p-4 sm:p-5 shadow-neo-lg space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-black text-d2-dark">
                  Atur Posisi &amp; Ukuran Foto
                </h3>
                <p className="text-[11px] font-bold text-d2-muted">
                  Geser foto &amp; atur zoom agar pas di bingkai widget
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCropState(null)}
                aria-label="Batal crop foto"
                className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-d2-dark bg-white text-d2-dark shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Interactive Square Frame */}
            <div className="flex flex-col items-center gap-2">
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{ width: CROP_BOX_SIZE, height: CROP_BOX_SIZE }}
                className="relative overflow-hidden rounded-[26px] border-[3px] border-d2-dark bg-white shadow-neo cursor-grab active:cursor-grabbing touch-none select-none"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cropState.src}
                  alt="Crop Preview"
                  draggable={false}
                  style={cropPreviewStyle}
                  className="absolute max-w-none pointer-events-none select-none"
                />
                {/* Subtle rule-of-thirds guide */}
                <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-25">
                  <div className="border-r border-b border-white" />
                  <div className="border-r border-b border-white" />
                  <div className="border-b border-white" />
                  <div className="border-r border-b border-white" />
                  <div className="border-r border-b border-white" />
                  <div className="border-b border-white" />
                  <div className="border-r border-white" />
                  <div className="border-r border-white" />
                  <div />
                </div>
              </div>

              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-d2-muted">
                <Move size={12} />
                <span>Geser foto dengan jari untuk atur posisi</span>
              </span>
            </div>

            {/* Zoom Controls */}
            <div className="rounded-2xl border-2 border-d2-dark bg-white px-3 py-2.5 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-black text-d2-dark">
                <span>Zoom Foto</span>
                <span>{Math.round(cropState.zoom * 100)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleZoomChange(cropState.zoom - 0.15)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border-2 border-d2-dark bg-d2-cream text-d2-dark shrink-0"
                  aria-label="Perkecil"
                >
                  <ZoomOut size={14} />
                </button>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={cropState.zoom}
                  onChange={(e) => handleZoomChange(Number(e.target.value))}
                  className="w-full accent-d2-dark cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => handleZoomChange(cropState.zoom + 0.15)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border-2 border-d2-dark bg-d2-cream text-d2-dark shrink-0"
                  aria-label="Perbesar"
                >
                  <ZoomIn size={14} />
                </button>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  setCropState((prev) =>
                    prev ? { ...prev, zoom: 1, offsetX: 0, offsetY: 0 } : null
                  )
                }
                className="rounded-xl border-2 border-d2-dark bg-white py-2.5 text-xs font-black text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75"
              >
                Reset Posisi
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleApplyCrop}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-d2-dark bg-d2-tosca py-2.5 text-xs font-black text-d2-dark shadow-neo-sm active:scale-95 transition-transform duration-75 disabled:opacity-60"
              >
                <Check size={15} strokeWidth={3} />
                <span>{isSaving ? "Menyimpan..." : "Pasang ke Widget"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
