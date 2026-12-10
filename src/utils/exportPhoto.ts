import html2canvas from 'html2canvas';

export interface RenderedPhotoResult {
  blob: Blob;
  file: File;
  blobUrl: string;
  dataUrl: string;
  filename: string;
}

/**
 * Chuyển URL ảnh (relative / same-origin / dataURL) thành base64 Data URL đã giải mã hoàn chỉnh
 * để đảm bảo 100% ảnh Layout & Mặt bằng hiển thị sắc nét trên iOS Safari, Home Screen WebClip & Android.
 */
async function imageToInlineDataUrl(imgEl: HTMLImageElement): Promise<string> {
  const src = imgEl.currentSrc || imgEl.src;
  if (!src) return '';
  if (src.startsWith('data:')) return src;

  // Cách 1: Fetch trực tiếp file ảnh cùng domain -> FileReader DataURL (giữ nguyên chất lượng gốc)
  try {
    const resp = await fetch(src, { cache: 'force-cache' });
    if (resp.ok) {
      const blob = await resp.blob();
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () =>
          typeof reader.result === 'string' ? resolve(reader.result) : reject();
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      if (dataUrl) return dataUrl;
    }
  } catch {
    // Fallback sang vẽ từ HTMLImageElement
  }

  // Cách 2: Vẽ từ thẻ <img> đã load trên trang sang canvas tạm
  try {
    if (!imgEl.complete || imgEl.naturalWidth === 0) {
      await new Promise<void>((resolve) => {
        const done = () => resolve();
        imgEl.addEventListener('load', done, { once: true });
        imgEl.addEventListener('error', done, { once: true });
        setTimeout(done, 2500);
      });
    }
    if (imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
      const c = document.createElement('canvas');
      c.width = imgEl.naturalWidth;
      c.height = imgEl.naturalHeight;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(imgEl, 0, 0);
        return c.toDataURL('image/jpeg', 0.94);
      }
    }
  } catch {
    // ignore
  }

  return src;
}

export function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod|Android|Mobile/i.test(ua)) return true;
  // iPadOS desktop-mode Safari
  if (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return true;
  return false;
}

export function canNativeShareFile(file: File): boolean {
  try {
    return (
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    );
  } catch {
    return false;
  }
}

/**
 * Kết xuất Phiếu tính giá ra file ảnh JPEG chuẩn HD (1950px ngang, nhận diện trực tiếp là Photo trên iOS/Android).
 */
export async function renderSheetToPhotoFile(
  sourceEl: HTMLElement,
  unitCode: string
): Promise<RenderedPhotoResult> {
  // Đợi font tiếng Việt sẵn sàng (tối đa 1.5s để không treo nếu mạng chậm)
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await Promise.race([
      (document as Document & { fonts: FontFaceSet }).fonts.ready,
      new Promise((r) => setTimeout(r, 1500)),
    ]);
  }

  // 1. Tạo khung offscreen cố định đúng 780px (không bị ảnh hưởng bởi scale thu nhỏ trên màn hình điện thoại)
  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-10000px';
  host.style.top = '0';
  host.style.width = '780px';
  host.style.zIndex = '-10';
  host.style.pointerEvents = 'none';
  host.style.background = '#F5EFE4';

  const clone = sourceEl.cloneNode(true) as HTMLElement;
  clone.style.width = '780px';
  clone.style.minWidth = '780px';
  clone.style.maxWidth = '780px';
  clone.style.transform = 'none';
  clone.style.margin = '0';
  host.appendChild(clone);
  document.body.appendChild(host);

  // Tailwind đặt img { display: block } làm html2canvas đo sai đường chân chữ (chữ trong ảnh bị tụt xuống, bị cắt).
  // Trả ảnh đo thử của html2canvas (body > div > img) về inline trong lúc xuất.
  const metricsFix = document.createElement('style');
  metricsFix.textContent = 'body > div > img { display: inline-block !important; }';
  document.head.appendChild(metricsFix);

  try {
    // 2. Nhúng trực tiếp toàn bộ ảnh thành base64 đã decode để không bao giờ bị ô trắng trên iPhone/Android
    const origImgs = Array.from(sourceEl.querySelectorAll('img'));
    const cloneImgs = Array.from(clone.querySelectorAll('img'));

    await Promise.all(
      cloneImgs.map(async (cImg, idx) => {
        const oImg = origImgs[idx] || cImg;
        const inlineSrc = await imageToInlineDataUrl(oImg);
        if (inlineSrc) {
          cImg.removeAttribute('srcset');
          cImg.removeAttribute('loading');
          cImg.src = inlineSrc;
          try {
            if (typeof cImg.decode === 'function') {
              await cImg.decode();
            }
          } catch {
            // ignore decode warning
          }
        }
      })
    );

    // Đợi trình duyệt layout xong khung 780px rồi khóa kích thước thực của từng thẻ <img>
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    for (const cImg of cloneImgs) {
      const rect = cImg.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        cImg.style.width = `${rect.width}px`;
        cImg.style.height = `${rect.height}px`;
      }
    }

    // 3. Vẽ bằng html2canvas (Canvas 2D thuần, tương thích 100% iOS Safari / WebClip / Android)
    const canvas = await html2canvas(clone, {
      scale: 2.4,
      backgroundColor: '#F5EFE4',
      useCORS: true,
      allowTaint: true,
      logging: false,
      width: 780,
      windowWidth: 1200,
    });

    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Không tạo được dữ liệu ảnh JPEG'))),
        'image/jpeg',
        0.95
      );
    });

    const safeCode = (unitCode || 'PhieuTinhGia').replace(/[^a-zA-Z0-9._-]+/g, '_');
    const filename = `BangTinhGia_${safeCode}.jpg`;
    const file = new File([blob], filename, {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });
    const blobUrl = URL.createObjectURL(blob);

    return { blob, file, blobUrl, dataUrl, filename };
  } finally {
    metricsFix.remove();
    if (host.parentNode) {
      host.parentNode.removeChild(host);
    }
  }
}
