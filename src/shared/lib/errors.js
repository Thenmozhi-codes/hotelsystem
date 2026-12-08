/** Best human-readable message from an axios error (falls back to `fallback`). */
export const apiErrorMessage = (error, fallback) => error?.response?.data?.message || fallback;
