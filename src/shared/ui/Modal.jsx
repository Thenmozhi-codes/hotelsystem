import FullPage from './FullPage';

/**
 * Form / detail screen. Kept under the old name so every caller works unchanged, but it is a full page now:
 * Back button on top, content in the middle, and ModalFooter's buttons stay pinned at the bottom.
 * Mount it only while it is open (`{open && <Modal ... />}`). Esc or Back leaves it.
 */
export default function Modal({ title, description, icon = null, size = 'md', onClose, children }) {
  return (
    <FullPage title={title} description={description} icon={icon} size={size} onClose={onClose} autoFocus>
      {children}
    </FullPage>
  );
}

/** Button row at the bottom of a form inside a Modal. It stays visible while the form scrolls. */
export function ModalFooter({ children }) {
  return <div className="sticky bottom-0 z-10 mt-6 flex justify-end gap-3 border-t border-slate-100 bg-white pb-2 pt-4 max-sm:[&>*]:flex-1 sm:[&>*]:min-w-36">{children}</div>;
}
