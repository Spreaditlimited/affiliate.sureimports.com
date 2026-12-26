# Affiliate product videos

Approved product films are registered in `lib/product-videos.ts`, keyed by the exact live shop product ID. The card badge, video filter, preview player and download actions derive from the same registry. Products without an approved film have no video controls. Do not match by model name: a storage-specific film must not be attached to another variant.

For each new approved film:

1. Upload the final watermarked MP4 to Sure Imports Cloudinary under `sureimports/affiliate-resources` with a unique versioned name. Never upload a draft.
2. Verify the MP4, poster and attachment download URLs. Retain the original quality and visible watermark.
3. Add the exact product ID and asset metadata to the registry. Add the public YouTube URL only after publication is verified.
4. Check the product card, mobile player, download and referral link in local Resources. Follow the Git-only deployment and owner approval rules.

Playback uses native controls, no autoplay and `preload="none"`. MP4s are served directly from Cloudinary; they are not committed to Git or streamed through Vercel. Closing the sharing dialog unmounts the player. Affiliates are reminded to include their own product referral link when posting a video.
