import FullPage from '../FullPage';

/**
 * Choice / confirmation screen. Kept under the old name so every caller works unchanged, but it is a full page now
 * (big Back button, content, optional button bar at the bottom) instead of a sheet floating over the screen.
 * Mount it only while open: {open && <Sheet ... />}
 */
export default function Sheet({ title, description, size = 'sm', onClose, children, footer = null }) {
  return (
    <FullPage title={title} description={description} size={size} onClose={onClose} footer={footer}>
      <div className="px-5 pb-5 pt-4">{children}</div>
    </FullPage>
  );
}
