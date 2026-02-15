// Application-wide constants

/**
 * Upload progress simulation
 */
export const UPLOAD_PROGRESS_INTERVAL_MS = 50; // Update progress every 50ms
export const UPLOAD_PROGRESS_INCREMENT = 2; // Increment by 2% each interval

/**
 * Redirect and delay timings
 */
export const REDIRECT_DELAY_MS = 500; // Delay before calling onComplete after upload finishes

/**
 * File upload constraints
 */
export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
export const ACCEPTED_IMAGE_FORMATS = ['image/png', 'image/jpeg', 'image/jpg'];
