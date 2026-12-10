import React from 'react';
import { Download, Image as ImageIcon, Share2, X } from 'lucide-react';
import { canNativeShareFile, RenderedPhotoResult } from '../utils/exportPhoto';

interface PhotoSaveModalProps {
  photo: RenderedPhotoResult;
  onClose: () => void;
}

export const PhotoSaveModal: React.FC<PhotoSaveModalProps> = ({ photo, onClose }) => {
  const supportsShare = canNativeShareFile(photo.file);

  const handleNativeSaveToPhotos = async () => {
    try {
      // Chỉ truyền { files } (không kèm url/text) để iPhone & Android hiện ngay nút "Lưu hình ảnh / Save Image" vào Photos
      await navigator.share({ files: [photo.file] });
    } catch (err: unknown) {
      const name = (err as { name?: string })?.name;
      if (name === 'AbortError') return;
      // Fallback tải trực tiếp
      const a = document.createElement('a');
      a.href = photo.blobUrl;
      a.download = photo.filename;
      a.click();
    }
  };

  const handleDirectDownload = () => {
    const a = document.createElement('a');
    a.href = photo.blobUrl;
    a.download = photo.filename;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-emerald-700" />
            <h3 className="text-sm font-extrabold text-stone-900">
              Lưu ảnh vào Thư viện Ảnh (Photos)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-stone-500 hover:bg-stone-100 hover:text-stone-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Action buttons */}
        <div className="space-y-2 border-b border-stone-200 bg-emerald-50/70 px-4 py-3">
          {supportsShare ? (
            <button
              type="button"
              onClick={handleNativeSaveToPhotos}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-extrabold text-white shadow-md active:scale-[0.99] hover:bg-emerald-800"
            >
              <Share2 className="h-4 w-4" />
              Bấm Lưu vào Ảnh (Photos) / Gửi Zalo
            </button>
          ) : (
            <button
              type="button"
              onClick={handleDirectDownload}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-extrabold text-white shadow-md hover:bg-emerald-800"
            >
              <Download className="h-4 w-4" />
              Tải ảnh JPG về máy
            </button>
          )}
          <p className="text-center text-[11.5px] font-medium text-stone-700">
            {supportsShare
              ? 'Bấm nút xanh ở trên → chọn "Lưu hình ảnh" (Save Image), hoặc nhấn giữ trực tiếp vào hình bên dưới → chọn "Lưu vào Ảnh".'
              : 'Nhấn giữ trực tiếp ngón tay vào hình bên dưới (1 giây) → chọn "Lưu vào Ảnh" để lưu thẳng vào bộ sưu tập.'}
          </p>
        </div>

        {/* Rendered Image (supports native long-press -> Save to Photos on iOS/Android/Zalo) */}
        <div className="flex-1 overflow-y-auto bg-stone-200 p-3">
          <img
            src={photo.dataUrl}
            alt={photo.filename}
            className="mx-auto block h-auto w-full rounded-lg shadow-md"
          />
        </div>
      </div>
    </div>
  );
};
