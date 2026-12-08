/**
 * Constructs a full image URL from a relative path.
 * The server returns relative paths like "/uploads/menu-items/uuid.jpg"
 * This function prepends the API base URL from .env to build the full URL.
 *
 * @param {string|null} imagePath - Relative path like "/uploads/menu-items/uuid.jpg" or full URL
 * @returns {string|null} Full image URL or null
 */
export function getImageUrl(imagePath) {
  if (!imagePath) return null;

  // If it's already a full URL (http:// or https://), return as-is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // Prepend the API base URL from .env
  const apiUrl = import.meta.env.VITE_API_URL || '';
  return `${apiUrl}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
}
