import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, ExternalLink, Mail, X } from "lucide-react";
import "./EmailAction.css";

function ComposeDialog({ email, subject: initialSubject, onClose }) {
  const dialog = useRef(null);
  const address = useRef(null);
  const [subject, setSubject] = useState(initialSubject || "");
  const [message, setMessage] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  const gmail = new URL("https://mail.google.com/mail/");
  gmail.search = new URLSearchParams({ view: "cm", fs: "1", to: email, su: subject, body: message }).toString();
  const outlook = new URL("https://outlook.live.com/mail/0/deeplink/compose");
  outlook.search = new URLSearchParams({ to: email, subject, body: message }).toString();
  const mailto = `mailto:${email}?${new URLSearchParams({ subject, body: message }).toString().replace(/\+/g, "%20")}`;
  async function copy() {
    try { await navigator.clipboard.writeText(email); setCopyStatus("Email address copied."); }
    catch { address.current?.focus(); address.current?.select(); setCopyStatus("Address selected. Press Ctrl+C or Cmd+C to copy."); }
  }
  return createPortal(<dialog className="email-compose" ref={dialog} onCancel={onClose} aria-labelledby="email-compose-title" onClick={(event) => {
    if (event.target === dialog.current) {
      const rect = dialog.current.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
    }
  }}>
    <div className="email-compose-heading"><span><Mail size={20} /></span><div><small>CONTACT</small><h2 id="email-compose-title">Send an email</h2></div>
      <button type="button" onClick={onClose} aria-label="Close email dialog"><X size={19} /></button></div>
    <p>Choose a mail service to open a new message addressed to this portfolio.</p>
    <label>To<div className="email-compose-address"><input ref={address} value={email} readOnly onFocus={(event) => event.target.select()} />
      <button type="button" onClick={copy} aria-label="Copy email address">{copyStatus.startsWith("Email address copied") ? <Check size={16} /> : <Copy size={16} />}</button></div></label>
    <label>Subject <input value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Project inquiry" maxLength={150} /></label>
    <label>Message <textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write a short message (optional)" rows={3} maxLength={3000} /></label>
    <div className="email-compose-options">
      <a href={gmail.href} target="_blank" rel="noreferrer">Gmail <ExternalLink size={15} /></a>
      <a href={outlook.href} target="_blank" rel="noreferrer">Outlook <ExternalLink size={15} /></a>
      <a href={mailto}>Default mail app <Mail size={15} /></a>
    </div>
    {copyStatus && <p className="email-compose-status" role="status">{copyStatus}</p>}
  </dialog>, document.body);
}

export default function EmailAction({ email, subject, children, className, ...props }) {
  const [open, setOpen] = useState(false);
  if (!email) return null;
  return <><a href={`mailto:${email}`} className={className} {...props} onClick={(event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); setOpen(true);
  }}>{children}</a>{open && <ComposeDialog email={email} subject={subject} onClose={() => setOpen(false)} />}</>;
}
