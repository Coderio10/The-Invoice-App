import { useEffect, useRef } from 'react';

export default function DeleteModal({ invoiceId, onConfirm, onCancel }) {
  const confirmRef = useRef(null);

  useEffect(() => {
    confirmRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  return (
    <>
      <div
        className="overlay"
        onClick={onCancel}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50
                   bg-white dark:bg-dark-3 rounded-lg p-12 w-[480px] max-w-[90vw] shadow-2xl"
      >
        <h2
          id="delete-modal-title"
          className="text-2xl font-bold text-dark-1 dark:text-white mb-3"
        >
          Confirm Deletion
        </h2>
        <p className="text-light-3 dark:text-light-3 text-sm leading-relaxed mb-8">
          Are you sure you want to delete invoice #{invoiceId}? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="btn-secondary"
          >
            Cancel
          </button>
          <button
            ref={confirmRef}
            onClick={onConfirm}
            className="btn-danger"
          >
            Delete
          </button>
        </div>
      </div>
    </>
  );
}
