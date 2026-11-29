// Bump the screenshot revision when replacing the source JPEGs, and the
// WebP revision when changing the encoder settings or format.
export const screenshotRevision = '20261127-2';
export const screenshotWebpQuality = 92;
export const optimizedScreenshotRoot = `/optimized-screenshots/${screenshotRevision}-webp1`;
export const screenshotDeviceWidths = [640, 750, 828, 1080, 1200, 1920, 2048, 3840];

/** @param {number} sourceWidth */
export function screenshotWidths(sourceWidth) {
  return [...new Set(screenshotDeviceWidths.map((width) => Math.min(width, sourceWidth)))];
}
