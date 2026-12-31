export interface CompressedImageResult {
  dataUrl: string;
  sizeBytes: number;
}

const MAX_DIMENSION = 480;
const JPEG_QUALITY = 0.72;
const MAX_OUTPUT_BYTES = 180 * 1024;

export function compressPetImage(file: File): Promise<CompressedImageResult> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('لطفاً فقط فایل تصویری انتخاب کنید.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('خواندن فایل تصویر انجام نشد.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('پردازش تصویر انتخاب‌شده ممکن نبود.'));
      img.onload = () => {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('مرورگر امکان فشرده‌سازی تصویر را ندارد.'));
          return;
        }

        ctx.fillStyle = '#FFF8F0';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        let quality = JPEG_QUALITY;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length * 0.75 > MAX_OUTPUT_BYTES && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        resolve({
          dataUrl,
          sizeBytes: Math.round(dataUrl.length * 0.75),
        });
      };
      img.src = String(reader.result);
    };

    reader.readAsDataURL(file);
  });
}
