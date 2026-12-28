import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Award,
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
  X,
} from "lucide-react";
import {
  certificateImageUrl,
  deleteCertificate,
  getCertificates,
  saveCertificate,
} from "./certificateApi";
import CenteredNotice from "./CenteredNotice";
import "./certificatesPage.css";

const CATEGORY_SUGGESTIONS = [
  "Cloud",
  "Full-Stack",
  "Frontend",
  "Backend",
  "Security",
  "Data & AI",
  "Mobile",
  "DevOps",
  "Hackathon",
  "Award",
  "Academic",
];

const URL_PATTERN = /^https?:\/\/[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?::\d{1,5})?(?:[/?#][^\s]*)?$/;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function toInputDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function formatMonthYear(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatBytes(bytes) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDuration(months, days) {
  const m = Number(months) || 0;
  const d = Number(days) || 0;
  const parts = [];
  if (m > 0) parts.push(`${m} ${m === 1 ? "month" : "months"}`);
  if (d > 0) parts.push(`${d} ${d === 1 ? "day" : "days"}`);
  return parts.join(", ");
}

function initialForm(item) {
  return {
    title: item?.title || "",
    issuer: item?.issuer || "",
    kind: item?.kind || "certificate",
    category: item?.category || "",
    issueDate: toInputDate(item?.issueDate),
    durationMonths: item?.durationMonths ?? "",
    durationDays: item?.durationDays ?? "",
    credentialId: item?.credentialId || "",
    credentialUrl: item?.credentialUrl || "",
    description: item?.description || "",
    skills: Array.isArray(item?.skills) ? item.skills : [],
    featured: Boolean(item?.featured),
    displayOrder: item?.displayOrder ?? 0,
    status: item?.status || "published",
  };
}

function CertificateDeleteDialog({ item, pending, error, onCancel, onConfirm }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return undefined;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="aw-dialog cert-delete-dialog"
      aria-labelledby="cert-del-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onCancel();
      }}
      onClick={(event) => {
        if (event.target === ref.current && !pending) onCancel();
      }}
    >
      <div className="aw-dialog-head">
        <div>
          <span className="aw-kicker">Confirm deletion</span>
          <h2 id="cert-del-title">Delete {item.kind === "achievement" ? "achievement" : "certificate"}?</h2>
        </div>
        <button type="button" className="aw-icon-button" onClick={onCancel} aria-label="Close dialog">
          <X size={18} />
        </button>
      </div>
      <div className="cert-delete-body">
        <p>
          <strong>{item.title}</strong> ({item.issuer}) will be permanently removed from your
          portfolio and its uploaded image will be deleted.
        </p>
        {error && (
          <p className="cert-form-alert" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </div>
      <div className="aw-dialog-actions">
        <button type="button" className="aw-button aw-secondary" onClick={onCancel} disabled={pending}>
          Cancel
        </button>
        <button type="button" className="aw-button cert-danger-btn" onClick={onConfirm} disabled={pending}>
          {pending ? <Loader2 size={15} className="cert-spinner" /> : <Trash2 size={15} />}
          {pending ? "Deleting…" : "Delete permanently"}
        </button>
      </div>
    </dialog>
  );
}

function CertificateFormDialog({ item, onClose, onSaved }) {
  const dialogRef = useRef(null);
  const fileInputRef = useRef(null);
  const isEditing = Boolean(item?._id);

  const [form, setForm] = useState(() => initialForm(item));
  const [skillDraft, setSkillDraft] = useState("");
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const existingImage = !removeExistingImage && item?.image ? certificateImageUrl(item.image) : "";
  const activePreview = file ? previewUrl : existingImage;

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
    if (submitError) setSubmitError("");
  }

  function handleSelectFile(nextFile) {
    if (!nextFile) return;
    if (!ALLOWED_TYPES.has(nextFile.type)) {
      setErrors((prev) => ({
        ...prev,
        image: "Choose a JPG, PNG, WebP, or GIF image.",
      }));
      return;
    }
    if (nextFile.size > MAX_IMAGE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        image: "Image must be 5 MB or smaller.",
      }));
      return;
    }
    setErrors((prev) => ({ ...prev, image: "" }));
    setRemoveExistingImage(false);
    setFile(nextFile);
  }

  function handleRemoveImage() {
    setFile(null);
    setPreviewUrl("");
    setRemoveExistingImage(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function addSkillsFromText(raw) {
    const parts = raw
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    if (!parts.length) return form.skills;

    const existingLower = new Set(form.skills.map((skill) => skill.toLowerCase()));
    const next = [...form.skills];
    for (const part of parts) {
      if (next.length >= 12) break;
      if (part.length > 40) continue;
      if (!existingLower.has(part.toLowerCase())) {
        existingLower.add(part.toLowerCase());
        next.push(part);
      }
    }
    setForm((prev) => ({ ...prev, skills: next }));
    setSkillDraft("");
    return next;
  }

  function removeSkill(skillToRemove) {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((skill) => skill !== skillToRemove),
    }));
  }

  function validate(currentForm) {
    const nextErrors = {};
    const title = currentForm.title.trim();
    const issuer = currentForm.issuer.trim();

    if (title.length < 3) nextErrors.title = "Title must be at least 3 characters.";
    else if (title.length > 120) nextErrors.title = "Title cannot exceed 120 characters.";

    if (issuer.length < 2) nextErrors.issuer = "Issuer must be at least 2 characters.";
    else if (issuer.length > 100) nextErrors.issuer = "Issuer cannot exceed 100 characters.";

    if (!currentForm.issueDate) nextErrors.issueDate = "Issue date is required.";

    const monthsVal =
      currentForm.durationMonths === "" || currentForm.durationMonths === null
        ? 0
        : Number(currentForm.durationMonths);
    if (!Number.isInteger(monthsVal) || monthsVal < 0 || monthsVal > 120) {
      nextErrors.durationMonths = "Enter a whole number from 0 to 120.";
    }

    const daysVal =
      currentForm.durationDays === "" || currentForm.durationDays === null
        ? 0
        : Number(currentForm.durationDays);
    if (!Number.isInteger(daysVal) || daysVal < 0 || daysVal > 365) {
      nextErrors.durationDays = "Enter a whole number from 0 to 365.";
    }

    const credUrl = currentForm.credentialUrl.trim();
    if (credUrl && !URL_PATTERN.test(credUrl)) {
      nextErrors.credentialUrl = "Enter a valid URL starting with https:// or http://.";
    }

    const orderNum = Number(currentForm.displayOrder);
    if (!Number.isInteger(orderNum) || orderNum < 0 || orderNum > 9999) {
      nextErrors.displayOrder = "Enter a whole number between 0 and 9999.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const finalSkills = skillDraft.trim() ? addSkillsFromText(skillDraft) : form.skills;
    const candidate = { ...form, skills: finalSkills };

    if (!validate(candidate)) return;

    setSaving(true);
    setSubmitError("");

    try {
      const payload = new FormData();
      payload.append("title", candidate.title.trim());
      payload.append("issuer", candidate.issuer.trim());
      payload.append("kind", candidate.kind);
      payload.append("category", candidate.category.trim() || "General");
      payload.append("issueDate", candidate.issueDate);
      payload.append(
        "durationMonths",
        candidate.durationMonths === "" ? "0" : String(Number(candidate.durationMonths)),
      );
      payload.append(
        "durationDays",
        candidate.durationDays === "" ? "0" : String(Number(candidate.durationDays)),
      );
      payload.append("credentialId", candidate.credentialId.trim());
      payload.append("credentialUrl", candidate.credentialUrl.trim());
      payload.append("description", candidate.description.trim());
      payload.append("skills", JSON.stringify(candidate.skills));
      payload.append("featured", String(candidate.featured));
      payload.append("displayOrder", String(Number(candidate.displayOrder) || 0));
      payload.append("status", candidate.status);
      if (file) payload.append("image", file);
      if (removeExistingImage && !file) payload.append("removeImage", "true");

      const saved = await saveCertificate(item?._id, payload);
      onSaved(saved, isEditing);
    } catch (error) {
      setSubmitError(error.message || "Could not save certificate.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="aw-dialog cert-dialog"
      aria-labelledby="cert-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current && !saving) onClose();
      }}
    >
      <form className="cert-form" onSubmit={handleSubmit} noValidate>
        <div className="aw-dialog-head">
          <div>
            <span className="aw-kicker">
              {isEditing ? "Update credential" : "New credential"}
            </span>
            <h2 id="cert-dialog-title">
              {isEditing ? "Edit certificate or achievement" : "Add certificate or achievement"}
            </h2>
          </div>
          <button
            type="button"
            className="aw-icon-button"
            onClick={onClose}
            aria-label="Close form"
          >
            <X size={18} />
          </button>
        </div>

        <div className="cert-form-body">
          {submitError && (
            <p className="cert-form-alert" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{submitError}</span>
            </p>
          )}

          {/* Type selector */}
          <fieldset className="cert-section">
            <legend>Entry type</legend>
            <div className="cert-type-picker">
              {[
                {
                  id: "certificate",
                  title: "Certificate",
                  desc: "Verified course, license, or exam credential",
                  icon: BadgeCheck,
                },
                {
                  id: "achievement",
                  title: "Achievement",
                  desc: "Award, hackathon win, honor, or milestone",
                  icon: Trophy,
                },
              ].map(({ id, title, desc, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={form.kind === id}
                  className={`cert-type-option${form.kind === id ? " active" : ""}${id === "achievement" ? " is-gold" : ""}`}
                  onClick={() => updateField("kind", id)}
                >
                  <span className="cert-type-icon">
                    <Icon size={19} />
                  </span>
                  <span>
                    <strong>{title}</strong>
                    <small>{desc}</small>
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          {/* Image uploader */}
          <section className="cert-section">
            <h3>Certificate artwork / image <span className="cert-optional">Optional</span></h3>
            <div
              className={`cert-dropzone${dragActive ? " is-drag" : ""}${activePreview ? " has-preview" : ""}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragActive(false);
                handleSelectFile(event.dataTransfer.files?.[0]);
              }}
            >
              {activePreview ? (
                <div className="cert-preview-layout">
                  <img src={activePreview} alt="Certificate preview" />
                  <div className="cert-preview-info">
                    <strong>{file ? file.name : "Current uploaded image"}</strong>
                    <span>
                      {file ? formatBytes(file.size) : "Displayed on your public portfolio card."}
                    </span>
                    <div className="cert-preview-actions">
                      <button
                        type="button"
                        className="aw-button aw-secondary"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload size={14} /> Replace
                      </button>
                      <button
                        type="button"
                        className="aw-button cert-ghost-danger"
                        onClick={handleRemoveImage}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="cert-dropzone-empty"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <span className="cert-dropzone-icon">
                    <ImagePlus size={22} />
                  </span>
                  <strong>Drop an image here, or click to browse</strong>
                  <span>JPG, PNG, WebP, or GIF · Max 5 MB · Recommended 16:9</span>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                hidden
                onChange={(event) => handleSelectFile(event.target.files?.[0])}
              />
            </div>
            {errors.image && <span className="cert-field-error">{errors.image}</span>}
          </section>

          {/* Core details */}
          <section className="cert-section">
            <h3>Core details</h3>
            <div className="cert-field-grid">
              <div className="aw-field cert-span-2">
                <label htmlFor="cert-title">
                  Title <span className="cert-req">*</span>
                  <span className="cert-count">{form.title.length}/120</span>
                </label>
                <input
                  id="cert-title"
                  type="text"
                  maxLength={120}
                  placeholder="e.g. AWS Certified Solutions Architect – Associate"
                  value={form.title}
                  aria-invalid={Boolean(errors.title)}
                  onChange={(event) => updateField("title", event.target.value)}
                />
                {errors.title && <span className="cert-field-error">{errors.title}</span>}
              </div>

              <div className="aw-field">
                <label htmlFor="cert-issuer">
                  Issuer / Organization <span className="cert-req">*</span>
                </label>
                <input
                  id="cert-issuer"
                  type="text"
                  maxLength={100}
                  placeholder="e.g. Amazon Web Services"
                  value={form.issuer}
                  aria-invalid={Boolean(errors.issuer)}
                  onChange={(event) => updateField("issuer", event.target.value)}
                />
                {errors.issuer && <span className="cert-field-error">{errors.issuer}</span>}
              </div>

              <div className="aw-field">
                <label htmlFor="cert-category">Category</label>
                <input
                  id="cert-category"
                  type="text"
                  list="cert-category-list"
                  maxLength={60}
                  placeholder="e.g. Cloud, Full-Stack, Hackathon"
                  value={form.category}
                  onChange={(event) => updateField("category", event.target.value)}
                />
                <datalist id="cert-category-list">
                  {CATEGORY_SUGGESTIONS.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>
            </div>
          </section>

          {/* Timeline & verification */}
          <section className="cert-section">
            <h3>Timeline &amp; verification</h3>
            <div className="cert-field-grid">
              <div className="aw-field">
                <label htmlFor="cert-issue-date">
                  Issue date <span className="cert-req">*</span>
                </label>
                <input
                  id="cert-issue-date"
                  type="date"
                  value={form.issueDate}
                  aria-invalid={Boolean(errors.issueDate)}
                  onChange={(event) => updateField("issueDate", event.target.value)}
                />
                {errors.issueDate && <span className="cert-field-error">{errors.issueDate}</span>}
              </div>

              <div className="aw-field">
                <label htmlFor="cert-cred-id">Credential ID</label>
                <input
                  id="cert-cred-id"
                  type="text"
                  maxLength={100}
                  placeholder="e.g. AWS-ASA-123456"
                  value={form.credentialId}
                  onChange={(event) => updateField("credentialId", event.target.value)}
                />
              </div>

              <div className="aw-field cert-span-2">
                <label htmlFor="cert-duration-months">
                  Course time / Duration <span className="cert-optional">Optional</span>
                </label>
                <div className="cert-duration-grid">
                  <div className={`cert-duration-box${errors.durationMonths ? " has-error" : ""}`}>
                    <input
                      id="cert-duration-months"
                      type="number"
                      min={0}
                      max={120}
                      step={1}
                      inputMode="numeric"
                      placeholder="0"
                      value={form.durationMonths}
                      aria-label="Course duration in months"
                      aria-invalid={Boolean(errors.durationMonths)}
                      onChange={(event) => updateField("durationMonths", event.target.value)}
                    />
                    <span className="cert-unit">months</span>
                  </div>
                  <div className={`cert-duration-box${errors.durationDays ? " has-error" : ""}`}>
                    <input
                      id="cert-duration-days"
                      type="number"
                      min={0}
                      max={365}
                      step={1}
                      inputMode="numeric"
                      placeholder="0"
                      value={form.durationDays}
                      aria-label="Course duration in days"
                      aria-invalid={Boolean(errors.durationDays)}
                      onChange={(event) => updateField("durationDays", event.target.value)}
                    />
                    <span className="cert-unit">days</span>
                  </div>
                </div>
                {(errors.durationMonths || errors.durationDays) ? (
                  <span className="cert-field-error">
                    {errors.durationMonths || errors.durationDays}
                  </span>
                ) : (
                  <span className="cert-duration-preview">
                    <Clock3 size={13} aria-hidden="true" />
                    {formatDuration(form.durationMonths, form.durationDays)
                      ? `Total duration: ${formatDuration(form.durationMonths, form.durationDays)}`
                      : "Enter months and/or days (e.g. 3 months, 15 days)"}
                  </span>
                )}
              </div>

              <div className="aw-field cert-span-2">
                <label htmlFor="cert-cred-url">Verification URL</label>
                <input
                  id="cert-cred-url"
                  type="url"
                  placeholder="https://www.credly.com/badges/..."
                  value={form.credentialUrl}
                  aria-invalid={Boolean(errors.credentialUrl)}
                  onChange={(event) => updateField("credentialUrl", event.target.value)}
                />
                {errors.credentialUrl && (
                  <span className="cert-field-error">{errors.credentialUrl}</span>
                )}
              </div>
            </div>
          </section>

          {/* Description & skills */}
          <section className="cert-section">
            <h3>Description &amp; skills</h3>
            <div className="aw-field">
              <label htmlFor="cert-desc">
                Summary
                <span className="cert-count">{form.description.length}/800</span>
              </label>
              <textarea
                id="cert-desc"
                rows={3}
                maxLength={800}
                placeholder="Briefly describe what you accomplished, key topics covered, or impact achieved."
                value={form.description}
                onChange={(event) => updateField("description", event.target.value)}
              />
            </div>

            <div className="aw-field">
              <label htmlFor="cert-skill-input">
                Skills &amp; tags
                <span className="cert-count">{form.skills.length}/12</span>
              </label>
              <div className="cert-skill-input-row">
                <input
                  id="cert-skill-input"
                  type="text"
                  maxLength={40}
                  placeholder="Type a skill and press Enter (e.g. AWS, React, Docker)"
                  value={skillDraft}
                  disabled={form.skills.length >= 12}
                  onChange={(event) => setSkillDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === ",") {
                      event.preventDefault();
                      addSkillsFromText(skillDraft);
                    }
                  }}
                />
                <button
                  type="button"
                  className="aw-button aw-secondary"
                  disabled={!skillDraft.trim() || form.skills.length >= 12}
                  onClick={() => addSkillsFromText(skillDraft)}
                >
                  <Plus size={15} /> Add
                </button>
              </div>
              {!!form.skills.length && (
                <div className="cert-chip-list">
                  {form.skills.map((skill) => (
                    <span key={skill} className="cert-chip">
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        aria-label={`Remove ${skill}`}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Publishing options */}
          <section className="cert-section">
            <h3>Visibility &amp; ordering</h3>
            <div className="cert-field-grid">
              <div className="aw-field">
                <label htmlFor="cert-status">Visibility status</label>
                <select
                  id="cert-status"
                  value={form.status}
                  onChange={(event) => updateField("status", event.target.value)}
                >
                  <option value="published">Published (visible publicly)</option>
                  <option value="draft">Draft (hidden from portfolio)</option>
                </select>
              </div>

              <div className="aw-field">
                <label htmlFor="cert-order">Display order</label>
                <input
                  id="cert-order"
                  type="number"
                  min={0}
                  max={9999}
                  value={form.displayOrder}
                  aria-invalid={Boolean(errors.displayOrder)}
                  onChange={(event) => updateField("displayOrder", event.target.value)}
                />
                {errors.displayOrder && (
                  <span className="cert-field-error">{errors.displayOrder}</span>
                )}
              </div>

              <label className="cert-toggle-row cert-span-2">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) => updateField("featured", event.target.checked)}
                />
                <span>
                  <strong>Feature on portfolio</strong> — Highlight this entry first on your Home
                  and About pages.
                </span>
              </label>
            </div>
          </section>
        </div>

        <div className="aw-dialog-actions">
          <button
            type="button"
            className="aw-button aw-secondary"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button type="submit" className="aw-button aw-primary" disabled={saving}>
            {saving ? (
              <>
                <Loader2 size={15} className="cert-spinner" /> Saving…
              </>
            ) : (
              <>
                <CheckCircle2 size={15} />
                {isEditing ? "Save changes" : "Add to portfolio"}
              </>
            )}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default function CertificatesPage({ search = "" }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [localSearch, setLocalSearch] = useState("");
  const [editing, setEditing] = useState(null); // null | {} (new) | item (edit)
  const [deleting, setDeleting] = useState(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [notice, setNotice] = useState("");

  const dismissNotice = useCallback(() => setNotice(""), []);

  const load = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const data = await getCertificates(signal);
      if (!signal?.aborted) setItems(data || []);
    } catch (err) {
      if (!signal?.aborted) setError(err.message || "Could not load certificates.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const stats = useMemo(
    () => ({
      total: items.length,
      certificates: items.filter((item) => item.kind !== "achievement").length,
      achievements: items.filter((item) => item.kind === "achievement").length,
      published: items.filter((item) => item.status === "published").length,
      featured: items.filter((item) => item.featured).length,
    }),
    [items],
  );

  const visible = useMemo(() => {
    const terms = [search, localSearch].map((term) => term.trim().toLowerCase()).filter(Boolean);
    return items.filter((item) => {
      const matchesFilter =
        filter === "all" ||
        (filter === "certificate" && item.kind !== "achievement") ||
        (filter === "achievement" && item.kind === "achievement") ||
        (filter === "published" && item.status === "published") ||
        (filter === "draft" && item.status === "draft") ||
        (filter === "featured" && item.featured);

      if (!matchesFilter) return false;
      if (!terms.length) return true;

      const haystack = [
        item.title,
        item.issuer,
        item.category,
        item.credentialId,
        item.description,
        ...(item.skills || []),
      ]
        .join(" ")
        .toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }, [items, filter, search, localSearch]);

  async function handleConfirmDelete() {
    if (!deleting || deletePending) return;
    setDeletePending(true);
    setDeleteError("");
    try {
      await deleteCertificate(deleting._id);
      setItems((prev) => prev.filter((item) => item._id !== deleting._id));
      setDeleting(null);
      setNotice("Certificate deleted.");
    } catch (err) {
      setDeleteError(err.message || "Could not delete certificate.");
    } finally {
      setDeletePending(false);
    }
  }

  function handleSaved(saved, isEditing) {
    setItems((prev) => {
      const next = isEditing
        ? prev.map((item) => (item._id === saved._id ? saved : item))
        : [saved, ...prev];
      return [...next].sort((a, b) => {
        if (Boolean(b.featured) !== Boolean(a.featured)) return b.featured ? 1 : -1;
        if ((a.displayOrder ?? 0) !== (b.displayOrder ?? 0)) {
          return (a.displayOrder ?? 0) - (b.displayOrder ?? 0);
        }
        return new Date(b.issueDate || 0) - new Date(a.issueDate || 0);
      });
    });
    setEditing(null);
    setNotice(isEditing ? "Certificate updated." : "Certificate added to your portfolio.");
  }

  return (
    <div className="cert-admin">
      <div className="aw-heading project-page-heading">
        <div>
          <span className="aw-kicker">Credentials</span>
          <h1>Certificates &amp; achievements</h1>
          <p>Showcase verified certifications, awards, and milestones on your portfolio.</p>
        </div>
        <div className="cert-header-actions">
          <button
            type="button"
            className="aw-button aw-secondary"
            onClick={() => load()}
            disabled={loading}
          >
            <RefreshCw size={15} /> Refresh
          </button>
          <button
            type="button"
            className="aw-button aw-primary"
            onClick={() => setEditing({})}
          >
            <Plus size={16} /> Add entry
          </button>
        </div>
      </div>

      {notice && <CenteredNotice message={notice} onClose={dismissNotice} />}

      <div className="cert-stats">
        <div>
          <Award size={18} />
          <span>
            <strong>{stats.total}</strong>
            <small>Total entries</small>
          </span>
        </div>
        <div>
          <BadgeCheck size={18} />
          <span>
            <strong>{stats.certificates}</strong>
            <small>Certificates</small>
          </span>
        </div>
        <div className="is-gold">
          <Trophy size={18} />
          <span>
            <strong>{stats.achievements}</strong>
            <small>Achievements</small>
          </span>
        </div>
        <div>
          <Sparkles size={18} />
          <span>
            <strong>{stats.featured}</strong>
            <small>Featured</small>
          </span>
        </div>
      </div>

      <div className="cert-toolbar">
        <div className="cert-admin-filters" aria-label="Filter certificates">
          {[
            ["all", "All", stats.total],
            ["certificate", "Certificates", stats.certificates],
            ["achievement", "Achievements", stats.achievements],
            ["published", "Published", stats.published],
            ["draft", "Drafts", stats.total - stats.published],
            ["featured", "Featured", stats.featured],
          ].map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {label} <span>{count}</span>
            </button>
          ))}
        </div>

        <label className="cert-search">
          <Search size={15} />
          <input
            type="text"
            value={localSearch}
            onChange={(event) => setLocalSearch(event.target.value)}
            placeholder="Search title, issuer, skill…"
            aria-label="Search certificates"
          />
          {localSearch && (
            <button
              type="button"
              onClick={() => setLocalSearch("")}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </label>
      </div>

      {error && (
        <div className="aw-notice" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="cert-admin-empty" role="status">
          <Loader2 size={22} className="cert-spinner" />
          <p>Loading certificates &amp; achievements…</p>
        </div>
      ) : !visible.length ? (
        <div className="cert-admin-empty">
          <Award size={28} />
          <h2>{items.length ? "No matching entries" : "No certificates added yet"}</h2>
          <p>
            {items.length
              ? "Try adjusting your search or filter."
              : "Add your first certificate or achievement to display it on your portfolio."}
          </p>
          {!items.length && (
            <button type="button" className="aw-button aw-primary" onClick={() => setEditing({})}>
              <Plus size={16} /> Add first entry
            </button>
          )}
        </div>
      ) : (
        <div className="cert-admin-grid">
          {visible.map((item) => {
            const image = certificateImageUrl(item.image);
            const isAchievement = item.kind === "achievement";
            const Icon = isAchievement ? Trophy : Award;
            return (
              <article
                className={`cert-admin-card${isAchievement ? " is-achievement" : ""}`}
                key={item._id}
              >
                <div className="cert-admin-cover">
                  {image ? (
                    <img src={image} alt={item.title} loading="lazy" />
                  ) : (
                    <Icon size={34} strokeWidth={1.5} />
                  )}
                  <span className={`cert-status-badge ${item.status}`}>
                    {item.status === "published" ? "Published" : "Draft"}
                  </span>
                  {item.featured && (
                    <span className="cert-star-badge">
                      <Sparkles size={11} /> Featured
                    </span>
                  )}
                </div>

                <div className="cert-admin-card-body">
                  <div className="cert-admin-meta">
                    <span className={`cert-type-label${isAchievement ? " is-gold" : ""}`}>
                      {isAchievement ? "Achievement" : "Certificate"}
                    </span>
                    <span>{item.category || "General"}</span>
                  </div>

                  <h3>{item.title}</h3>

                  <div className="cert-admin-facts">
                    <span>
                      <Building2 size={13} /> {item.issuer}
                    </span>
                    <span>
                      <CalendarDays size={13} /> {formatMonthYear(item.issueDate)}
                    </span>
                    {formatDuration(item.durationMonths, item.durationDays) && (
                      <span className="cert-admin-duration">
                        <Clock3 size={13} /> {formatDuration(item.durationMonths, item.durationDays)}
                      </span>
                    )}
                  </div>

                  {item.credentialId && (
                    <code className="cert-admin-id">ID: {item.credentialId}</code>
                  )}

                  {!!item.skills?.length && (
                    <div className="cert-admin-skills">
                      {item.skills.slice(0, 4).map((skill) => (
                        <span key={skill}>{skill}</span>
                      ))}
                      {item.skills.length > 4 && <span>+{item.skills.length - 4}</span>}
                    </div>
                  )}

                  <div className="cert-admin-actions">
                    {item.credentialUrl && (
                      <a
                        href={item.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cert-verify-link"
                        title="Verify credential"
                      >
                        <ExternalLink size={14} /> Verify
                      </a>
                    )}
                    <button
                      type="button"
                      className="aw-button aw-secondary"
                      onClick={() => setEditing(item)}
                    >
                      <Pencil size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="aw-button cert-ghost-danger"
                      onClick={() => {
                        setDeleteError("");
                        setDeleting(item);
                      }}
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {editing && (
        <CertificateFormDialog
          item={editing._id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}

      {deleting && (
        <CertificateDeleteDialog
          item={deleting}
          pending={deletePending}
          error={deleteError}
          onCancel={() => setDeleting(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}

