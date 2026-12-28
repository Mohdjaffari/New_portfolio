import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Award,
  BadgeCheck,
  Building2,
  CalendarDays,
  Check,
  Clock3,
  Copy,
  ExternalLink,
  Eye,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { resolveMediaUrl } from "../../config/api";
import "./CertificatesShowcase.css";

function formatMonthYear(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatDuration(months, days) {
  const m = Number(months) || 0;
  const d = Number(days) || 0;
  const parts = [];
  if (m > 0) parts.push(`${m} ${m === 1 ? "month" : "months"}`);
  if (d > 0) parts.push(`${d} ${d === 1 ? "day" : "days"}`);
  return parts.join(", ");
}

function getValidityMeta(item) {
  const duration = formatDuration(item.durationMonths, item.durationDays);
  if (duration) {
    return { label: duration, tone: "valid" };
  }
  return null;
}

function CertificateModal({ item, onClose }) {
  const dialogRef = useRef(null);
  const [copied, setCopied] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  const image = resolveMediaUrl(item.image);
  const isAchievement = item.kind === "achievement";
  const Icon = isAchievement ? Trophy : Award;

  async function copyCredentialId() {
    if (!item.credentialId) return;
    try {
      await navigator.clipboard.writeText(item.credentialId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="cert-modal"
      aria-labelledby="cert-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <div className="cert-modal-surface">
        <button
          type="button"
          className="cert-modal-close"
          onClick={onClose}
          aria-label="Close certificate details"
        >
          <X size={18} />
        </button>

        <div className={`cert-modal-media${isAchievement ? " is-achievement" : ""}`}>
          {image && !imageFailed ? (
            <img
              src={image}
              alt={`${item.title} issued by ${item.issuer}`}
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="cert-art-crest cert-art-crest-large" aria-hidden="true">
              <span className="cert-art-ring" />
              <span className="cert-art-ring cert-art-ring-outer" />
              <span className="cert-art-icon">
                <Icon size={42} strokeWidth={1.6} />
              </span>
            </div>
          )}
        </div>

        <div className="cert-modal-body">
          <div className="cert-modal-badges">
            <span className={`cert-kind-pill${isAchievement ? " is-achievement" : ""}`}>
              {isAchievement ? <Trophy size={13} /> : <BadgeCheck size={13} />}
              {isAchievement ? "Achievement" : "Certificate"}
            </span>
            {item.category && <span className="cert-cat-pill">{item.category}</span>}
          </div>

          <h3 id="cert-modal-title">{item.title}</h3>

          <div className="cert-modal-meta">
            <span>
              <Building2 size={15} aria-hidden="true" />
              {item.issuer}
            </span>
            <span>
              <CalendarDays size={15} aria-hidden="true" />
              Issued {formatMonthYear(item.issueDate)}
            </span>
            {formatDuration(item.durationMonths, item.durationDays) && (
              <span>
                <Clock3 size={15} aria-hidden="true" />
                {formatDuration(item.durationMonths, item.durationDays)}
              </span>
            )}
          </div>

          {item.description && (
            <p className="cert-modal-description">{item.description}</p>
          )}

          {item.credentialId && (
            <div className="cert-modal-cred">
              <div>
                <small>Credential ID</small>
                <code>{item.credentialId}</code>
              </div>
              <button type="button" onClick={copyCredentialId}>
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          )}

          {!!item.skills?.length && (
            <div className="cert-modal-skills">
              {item.skills.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          )}

          <div className="cert-modal-actions">
            {item.credentialUrl && (
              <a
                href={item.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cert-verify-btn"
              >
                Verify credential <ExternalLink size={15} aria-hidden="true" />
              </a>
            )}
            <button type="button" className="cert-ghost-btn" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

function CredentialCard({ item, index, onInspect }) {
  const [failed, setFailed] = useState(false);
  const image = resolveMediaUrl(item.image);
  const isAchievement = item.kind === "achievement";
  const Icon = isAchievement ? Trophy : Award;
  const validity = getValidityMeta(item);
  const visibleSkills = (item.skills || []).slice(0, 4);
  const extraSkills = Math.max(0, (item.skills || []).length - visibleSkills.length);

  return (
    <motion.article
      className={`cert-card${isAchievement ? " is-achievement" : ""}${item.featured ? " is-featured" : ""}`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.42, delay: Math.min(index * 0.06, 0.3) }}
    >
      <button
        type="button"
        className="cert-card-media"
        onClick={() => onInspect(item)}
        aria-label={`Inspect ${item.title}`}
      >
        {image && !failed ? (
          <img
            src={image}
            alt={`${item.title} credential preview`}
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="cert-art-crest" aria-hidden="true">
            <span className="cert-art-ring" />
            <span className="cert-art-ring cert-art-ring-outer" />
            <span className="cert-art-icon">
              <Icon size={28} strokeWidth={1.6} />
            </span>
          </div>
        )}

        <div className="cert-media-overlay">
          <span className={`cert-kind-pill${isAchievement ? " is-achievement" : ""}`}>
            {isAchievement ? <Trophy size={12} /> : <BadgeCheck size={12} />}
            {isAchievement ? "Achievement" : "Certificate"}
          </span>
          {item.featured && (
            <span className="cert-featured-pill">
              <Sparkles size={11} /> Featured
            </span>
          )}
        </div>

        <span className="cert-inspect-hint">
          <Eye size={13} /> Inspect
        </span>
      </button>

      <div className="cert-card-content">
        <div className="cert-card-issuer-row">
          <span className="cert-issuer">
            <Building2 size={13} aria-hidden="true" />
            {item.issuer}
          </span>
          {validity && (
            <span className={`cert-validity-dot ${validity.tone}`}>
              {validity.label}
            </span>
          )}
        </div>

        <h3>{item.title}</h3>

        <div className="cert-card-meta">
          <span>
            <CalendarDays size={13} aria-hidden="true" />
            {formatMonthYear(item.issueDate)}
          </span>
          {item.category && <span className="cert-meta-sep">·</span>}
          {item.category && <span>{item.category}</span>}
        </div>

        {item.description && <p className="cert-card-desc">{item.description}</p>}

        {!!visibleSkills.length && (
          <div className="cert-skill-row">
            {visibleSkills.map((skill) => (
              <span key={skill}>{skill}</span>
            ))}
            {extraSkills > 0 && <span className="cert-skill-more">+{extraSkills}</span>}
          </div>
        )}

        <div className="cert-card-actions">
          <button
            type="button"
            className="cert-detail-btn"
            onClick={() => onInspect(item)}
          >
            View details
          </button>
          {item.credentialUrl && (
            <a
              href={item.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cert-link-btn"
            >
              Verify <ExternalLink size={13} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export default function CertificatesShowcase({ items = [], compact = false }) {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);

  const counts = useMemo(() => {
    const certificates = items.filter((item) => item.kind !== "achievement").length;
    const achievements = items.filter((item) => item.kind === "achievement").length;
    return { all: items.length, certificate: certificates, achievement: achievements };
  }, [items]);

  const visible = useMemo(() => {
    const filtered =
      filter === "all" ? items : items.filter((item) => item.kind === filter);
    return compact ? filtered.slice(0, 6) : filtered;
  }, [items, filter, compact]);

  if (!items.length) return null;

  return (
    <div className="cert-showcase">
      <div className="cert-showcase-bar">
        <div className="cert-summary-pills" aria-label="Credential counts">
          <span>
            <ShieldCheck size={15} aria-hidden="true" />
            <strong>{counts.all}</strong> Total
          </span>
          <span>
            <Award size={15} aria-hidden="true" />
            <strong>{counts.certificate}</strong> Certificates
          </span>
          <span className="is-gold">
            <Trophy size={15} aria-hidden="true" />
            <strong>{counts.achievement}</strong> Achievements
          </span>
        </div>

        <div className="cert-filter-tabs" role="group" aria-label="Filter credentials">
          {[
            ["all", "All", counts.all],
            ["certificate", "Certificates", counts.certificate],
            ["achievement", "Achievements", counts.achievement],
          ].map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              className={filter === key ? "active" : ""}
              onClick={() => setFilter(key)}
            >
              {label}
              <span>{count}</span>
            </button>
          ))}
        </div>
      </div>

      {visible.length ? (
        <div className="cert-grid">
          {visible.map((item, index) => (
            <CredentialCard
              key={item._id}
              item={item}
              index={index}
              onInspect={setSelected}
            />
          ))}
        </div>
      ) : (
        <p className="cert-empty-filter">
          No {filter === "achievement" ? "achievements" : "certificates"} published yet.
        </p>
      )}

      {selected && (
        <CertificateModal item={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

