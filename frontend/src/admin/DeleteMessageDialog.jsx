import { useEffect, useRef } from "react";
import { Trash2, X } from "lucide-react";

export default function DeleteMessageDialog({ message, pending, error, onCancel, onConfirm }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog className="inbox-delete-dialog" ref={ref} aria-labelledby="delete-message-title"
    onCancel={(event) => { event.preventDefault(); if (!pending) onCancel(); }}>
    <div className="inbox-delete-heading"><span><Trash2 size={20} /></span>
      <button type="button" onClick={onCancel} disabled={pending} aria-label="Close dialog"><X size={17} /></button></div>
    <h2 id="delete-message-title">Delete this inquiry?</h2>
    <p>The message from <strong>{message.name}</strong> about <strong>{message.subject}</strong> will be permanently removed.</p>
    {error && <p className="inbox-delete-error" role="alert">{error}</p>}
    <div className="inbox-delete-actions"><button className="aw-button aw-secondary" type="button" onClick={onCancel} disabled={pending}>Cancel</button>
      <button className="inbox-delete-confirm" type="button" onClick={onConfirm} disabled={pending}><Trash2 size={15} /> {pending ? "Deleting…" : "Delete message"}</button></div>
  </dialog>;
}
