import { useEffect } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, X } from "lucide-react";

export default function CenteredNotice({ message, onClose }) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, 3500);
    return () => window.clearTimeout(timer);
  }, [onClose]);
  return createPortal(<div className="inbox-centered-notice" role="status">
    <span><CheckCircle2 size={20} /></span><div><strong>Done</strong><p>{message}</p></div>
    <button type="button" onClick={onClose} aria-label="Dismiss notification"><X size={16} /></button>
  </div>, document.body);
}
