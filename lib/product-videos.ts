/** Approved final exports only. Match exact shop IDs; never infer storage variants. */
export type ProductVideo = {
  title: string; url: string; download: string; poster: string; youtube: string | null;
  sizeMB: number; durationSeconds: number; filename: string;
};
const videos: Record<string, ProductVideo> = {
  "STORE1798115364159": {
    "title": "Galaxy S22 256GB spotlight",
    "url": "https://res.cloudinary.com/djprcwnsz/video/upload/v1798285701/sureimports/affiliate-resources/galaxy-s22-256gb-20261226.mp4",
    "download": "https://res.cloudinary.com/djprcwnsz/video/upload/fl_attachment:galaxy-s22-256gb-sure-imports/v1798285701/sureimports/affiliate-resources/galaxy-s22-256gb-20261226.mp4",
    "poster": "https://res.cloudinary.com/djprcwnsz/video/upload/v1798285701/sureimports/affiliate-resources/galaxy-s22-256gb-20261226.jpg",
    "youtube": "https://www.youtube.com/shorts/tr6Jdf6r2zk",
    "sizeMB": 14,
    "durationSeconds": 36,
    "filename": "galaxy-s22-256gb-sure-imports.mp4"
  },
  "STORE1743682268884": {
    "title": "iPhone 14 Pro Max 128GB spotlight",
    "url": "https://res.cloudinary.com/djprcwnsz/video/upload/v1798285712/sureimports/affiliate-resources/iphone-14-pro-max-128gb-20261226.mp4",
    "download": "https://res.cloudinary.com/djprcwnsz/video/upload/fl_attachment:iphone-14-pro-max-128gb-sure-imports/v1798285712/sureimports/affiliate-resources/iphone-14-pro-max-128gb-20261226.mp4",
    "poster": "https://res.cloudinary.com/djprcwnsz/video/upload/v1798285712/sureimports/affiliate-resources/iphone-14-pro-max-128gb-20261226.jpg",
    "youtube": "https://www.youtube.com/shorts/Hd9geInKHio",
    "sizeMB": 22,
    "durationSeconds": 42,
    "filename": "iphone-14-pro-max-128gb-sure-imports.mp4"
  },
  "PIXEL_20261201_8_256": {
    "title": "Google Pixel 8 256GB spotlight",
    "url": "https://res.cloudinary.com/djprcwnsz/video/upload/v1798285722/sureimports/affiliate-resources/google-pixel-8-256gb-20261226.mp4",
    "download": "https://res.cloudinary.com/djprcwnsz/video/upload/fl_attachment:google-pixel-8-256gb-sure-imports/v1798285722/sureimports/affiliate-resources/google-pixel-8-256gb-20261226.mp4",
    "poster": "https://res.cloudinary.com/djprcwnsz/video/upload/v1798285722/sureimports/affiliate-resources/google-pixel-8-256gb-20261226.jpg",
    "youtube": null,
    "sizeMB": 15,
    "durationSeconds": 36,
    "filename": "google-pixel-8-256gb-sure-imports.mp4"
  }
};
export function getProductVideo(productId: string): ProductVideo | undefined {
  return Object.hasOwn(videos, productId) ? videos[productId] : undefined;
}
