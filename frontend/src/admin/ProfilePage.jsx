import { useCallback, useEffect, useRef, useState } from "react";
import {
  BriefcaseBusiness, Check, GraduationCap, Layers, Link2,
  Camera, ImagePlus, Pencil, Plus, RefreshCw, Sparkles, Trash2, UserRound, Wrench, X,
} from "lucide-react";
import "./profile.css";
import { profileApiBase } from "./profileApi";

const API = profileApiBase;
const groups = [
  { key: "personal", title: "Personal information", description: "Your portfolio identity and contact details.", icon: UserRound,
    fields: [["title", "Professional title", "text", true], ["description", "About you", "textarea", true],
      ["mobileNo", "Phone number", "tel", true], ["email", "Email address", "email", true], ["location", "Location", "text", true]] },
  { key: "heroSection", title: "Hero section", description: "The introduction visitors see on your portfolio.", icon: Sparkles,
    fields: [["mainTitle", "Main headline", "text", true], ["subtitle", "Supporting text", "textarea", true],
      ["stack", "Technology stack", "text", true], ["imageUrl", "Image URL or upload path", "image", true]] },
  { key: "educationSection", title: "Education", description: "Academic qualifications and institutions.", icon: GraduationCap, list: true,
    fields: [["institution", "Institution", "text", true], ["degree", "Degree", "text", true],
      ["fieldOfStudy", "Field of study"], ["startDate", "Start date", "date"], ["endDate", "End date", "date"],
      ["currentlyStudying", "Currently studying", "checkbox"], ["description", "Description", "textarea"]] },
  { key: "experienceSection", title: "Professional experience", description: "Roles, organizations, and responsibilities.", icon: BriefcaseBusiness, list: true,
    fields: [["company", "Company", "text", true], ["position", "Position", "text", true], ["location", "Location"],
      ["employmentType", "Employment type", "select"], ["startDate", "Start date", "date"], ["endDate", "End date", "date"],
      ["currentlyWorking", "Currently working", "checkbox"], ["description", "Description", "textarea"], ["technologies", "Technologies", "tags"]] },
  { key: "developmentAreasSection", title: "Development areas", description: "Services and areas of technical focus.", icon: Layers, list: true,
    fields: [["name", "Area name", "text", true], ["description", "Description", "textarea"], ["technologies", "Technologies", "tags"]] },
  { key: "skillsSection", title: "Technical skills", description: "Skills, categories, and proficiency levels.", icon: Wrench, list: true,
    fields: [["name", "Skill name", "text", true], ["category", "Category"], ["proficiency", "Proficiency", "level"]] },
  { key: "socialMediaLinks", title: "Social links", description: "Professional profiles and external destinations.", icon: Link2, list: true,
    fields: [["platform", "Platform", "text", true], ["url", "Profile URL", "url", true]] },
];

const choices = {
  select: ["", "Full-time", "Part-time", "Freelance", "Internship", "Contract"],
  level: ["Beginner", "Intermediate", "Advanced", "Expert"],
};

function blank(group) {
  return Object.fromEntries(group.fields.map(([key, , type]) =>
    [key, type === "checkbox" ? false : type === "tags" ? [] : type === "level" ? "Intermediate" : ""]));
}

function valueForInput(value, type) {
  if (type === "date") return typeof value === "string" ? value.slice(0, 10) : "";
  if (type === "tags") return Array.isArray(value) ? value.join(", ") : "";
  return value ?? "";
}

function payloadFor(profile) {
  const clean = (item, group) => {
    if (!item) return null;
    const result = {};
    if (item._id) result._id = item._id;
    for (const [key, , type] of group.fields) {
      const value = item[key];
      if (type === "tags") result[key] = Array.isArray(value) ? value.map((v) => v.trim()).filter(Boolean) : [];
      else if (type === "date") { if (value) result[key] = value; }
      else if (value !== undefined) result[key] = value;
    }
    return result;
  };
  const result = {};
  for (const group of groups) {
    if (group.key === "personal") Object.assign(result, clean(profile, group));
    else if (group.list) result[group.key] = (profile[group.key] ?? []).map((item) => clean(item, group));
    else result[group.key] = clean(profile[group.key], group);
  }
  if (result.heroSection === null) delete result.heroSection;
  return result;
}

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    credentials: "include",
    ...options,
    headers: options.body instanceof FormData ? options.headers : { "Content-Type": "application/json", ...options.headers },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.success) throw new Error(data?.message || `Request failed (${response.status})`);
  return data.data;
}

function displayValue(value, type) {
  if (type === "checkbox") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ");
  if (type === "date" && value) return String(value).slice(0, 10);
  return value == null || value === "" ? "—" : String(value);
}

function DetailFields({ group, item, index }) {
  const primaryKey = {
    educationSection: "degree", experienceSection: "position",
    developmentAreasSection: "name", skillsSection: "name", socialMediaLinks: "platform",
  }[group.key];
  const fields = group.fields.filter(([key, , type]) =>
    key !== primaryKey && item[key] != null && item[key] !== "" &&
    !(Array.isArray(item[key]) && !item[key].length) && !(type === "checkbox" && !item[key]));
  return <div className="pp-record">
    {primaryKey && <div className="pp-record-title">
      <span className="pp-record-number">{String(index + 1).padStart(2, "0")}</span>
      <h3>{item[primaryKey] || `Entry ${index + 1}`}</h3>
    </div>}
    <dl className="pp-details">
      {fields.map(([key, label, type]) => <div key={key} className={type === "tags" ? "pp-tag-field" : ""}>
        <dt>{label}</dt>
        <dd>{type === "tags" && Array.isArray(item[key])
          ? <span className="pp-tags">{item[key].map((tag, i) => <span key={i}>{tag}</span>)}</span>
          : displayValue(item[key], type)}</dd>
      </div>)}
    </dl>
  </div>;
}

function ProfileBanner({ profile, onEdit, onImage }) {
  const initials = (profile.title || "Portfolio Profile").split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
  const [failedImage, setFailedImage] = useState("");
  const image = profile.profileImage || profile.heroSection?.imageUrl || "";
  const imageUrl = image.startsWith("/") ? new URL(image, API).href : image;
  return <section className="pp-banner">
    <div className="pp-cover" aria-hidden="true" />
    <div className="pp-banner-content">
      <button className="pp-profile-avatar" type="button" onClick={onImage} aria-label="Change profile image">
        {imageUrl && failedImage !== imageUrl
          ? <img src={imageUrl} alt="" onError={() => setFailedImage(imageUrl)} /> : initials}
        <span className="pp-camera"><Camera size={13} /></span>
      </button>
      <div className="pp-profile-identity"><h2>{profile.title}</h2><p>{profile.email}</p></div>
      <div className="pp-banner-actions">
        <button className="aw-button pp-banner-edit" onClick={onImage}><ImagePlus size={14} /> Change photo</button>
        <button className="aw-button pp-banner-edit" onClick={onEdit}><Pencil size={14} /> Edit profile</button>
      </div>
    </div>
  </section>;
}

function ImageEditor({ onClose, onUpload, saving, error }) {
  const dialog = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [validation, setValidation] = useState("");
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function selectFile(event) {
    const next = event.target.files?.[0];
    if (!next) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(next.type) || next.size > 5 * 1024 * 1024) {
      setValidation("Choose a JPG, PNG, or WebP image up to 5 MB.");
      setFile(null);
      setPreview("");
      return;
    }
    setValidation("");
    setFile(next);
  }
  return <dialog ref={dialog} className="aw-dialog pp-dialog" onCancel={(event) => { if (saving) event.preventDefault(); else onClose(); }}>
    <form onSubmit={(event) => { event.preventDefault(); if (file) onUpload(file); }}>
      <div className="aw-dialog-head"><div><span className="aw-kicker">Profile media</span><h2>Change profile photo</h2></div>
        <button type="button" className="aw-icon-button" onClick={onClose} disabled={saving} aria-label="Close photo editor"><X size={18} /></button></div>
      <div className="aw-dialog-fields">
        <label className="pp-upload">
          {preview ? <img src={preview} alt="Selected profile preview" /> : <ImagePlus size={28} />}
          <strong>{file ? file.name : "Choose a profile image"}</strong>
          <span>JPG, PNG or WebP · Up to 5 MB</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={selectFile} />
        </label>
        {(validation || error) && <p className="pp-error" role="alert">{validation || error}</p>}
      </div>
      <div className="aw-dialog-actions">
        <button className="aw-button aw-secondary" type="button" onClick={onClose} disabled={saving}>Cancel</button>
        <button className="aw-button aw-primary" type="submit" disabled={!file || saving}>{saving ? "Uploading…" : "Upload photo"}</button>
      </div>
    </form>
  </dialog>;
}

function Field({ field, value, onChange }) {
  const [, label, type = "text", required = false] = field;
  if (type === "checkbox") return <label className="aw-check">
    <input type="checkbox" checked={!!value} onChange={(event) => onChange(event.target.checked)} />{label}
  </label>;
  return <label className="aw-field"><span>{label}</span>
    {type === "textarea" ? <textarea rows={4} required={required} value={value ?? ""} onChange={(event) => onChange(event.target.value)} />
      : choices[type] ? <select required={required} value={value ?? ""} onChange={(event) => onChange(event.target.value)}>
        {choices[type].map((choice) => <option key={choice} value={choice}>{choice || "Select an option"}</option>)}
      </select>
      : <input required={required} type={type === "tags" || type === "image" ? "text" : type}
        placeholder={type === "tags" ? "React, Node.js, MongoDB" : ""}
        value={valueForInput(value, type)}
        onChange={(event) => onChange(type === "tags" ? event.target.value.split(",") : event.target.value)} />}
  </label>;
}

function HeroImagePicker({ current, file, onFile }) {
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const image = file ? preview : current?.startsWith("/") ? new URL(current, API).href : current;
  return <div className="pp-hero-image-picker">
    <label className="pp-upload">
      {image ? <img src={image} alt="Hero image preview" /> : <ImagePlus size={26} />}
      <strong>{file ? file.name : "Choose hero image"}</strong>
      <span>JPG, PNG or WebP · Up to 5 MB</span>
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => {
        const next = event.target.files?.[0];
        if (!next) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(next.type) || next.size > 5 * 1024 * 1024) {
          setError("Choose a JPG, PNG, or WebP image up to 5 MB.");
          event.target.value = "";
          return;
        }
        setError("");
        onFile(next);
      }} />
    </label>
    {error && <p className="pp-error" role="alert">{error}</p>}
  </div>;
}

function SectionEditor({ group, profile, onClose, onSave, saving, error }) {
  const dialog = useRef(null);
  const [imageFile, setImageFile] = useState(null);
  const [imageError, setImageError] = useState("");
  const [items, setItems] = useState(() => {
    if (group.key === "personal") return [{ ...profile }];
    if (group.list) return (profile[group.key] ?? []).map((item) => ({ ...item }));
    return [{ ...(profile[group.key] ?? blank(group)) }];
  });
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  function change(index, key, value) {
    setItems((previous) => previous.map((item, i) => i === index ? { ...item, [key]: value } : item));
  }
  function submit(event) {
    event.preventDefault();
    if (group.key === "heroSection" && !imageFile && !items[0]?.imageUrl) {
      setImageError("Choose a hero image before saving.");
      return;
    }
    const value = group.list ? items : items[0];
    const next = group.key === "personal" ? { ...profile, ...value } : { ...profile, [group.key]: value };
    onSave(next, imageFile, (url) => {
      setImageFile(null);
      change(0, "imageUrl", url);
    });
  }
  return <dialog ref={dialog} className="aw-dialog pp-dialog" onCancel={(event) => { if (saving) event.preventDefault(); else onClose(); }}>
    <form onSubmit={submit}>
      <div className="aw-dialog-head"><div><span className="aw-kicker">Profile editor</span><h2>Edit {group.title.toLowerCase()}</h2></div>
        <button type="button" className="aw-icon-button" onClick={onClose} disabled={saving} aria-label="Close editor"><X size={18} /></button></div>
      <div className="aw-dialog-fields">
        {items.map((item, index) => <div className="pp-edit-item" key={index}>
          {group.list && <div className="pp-edit-heading"><strong>Entry {index + 1}</strong>
            <button type="button" className="aw-icon-button aw-delete" aria-label={`Remove entry ${index + 1}`}
              onClick={() => setItems(items.filter((_, i) => i !== index))}><Trash2 size={16} /></button></div>}
          {group.key === "heroSection" && <HeroImagePicker current={item.imageUrl} file={imageFile}
            onFile={(file) => { setImageError(""); setImageFile(file); }} />}
          {imageError && <p className="pp-error" role="alert">{imageError}</p>}
          {group.fields.filter(([key]) => !(group.key === "heroSection" && key === "imageUrl")).map((field) => <Field key={field[0]} field={field} value={item[field[0]]}
            onChange={(value) => change(index, field[0], value)} />)}
        </div>)}
        {group.list && <button className="aw-button aw-secondary" type="button" onClick={() => setItems([...items, blank(group)])}>
          <Plus size={16} /> Add entry</button>}
        {error && <p className="pp-error" role="alert">{error}</p>}
      </div>
      <div className="aw-dialog-actions">
        <button className="aw-button aw-secondary" type="button" onClick={onClose} disabled={saving}>Cancel</button>
        <button className="aw-button aw-primary" type="submit" disabled={saving}><Check size={16} /> {saving ? "Saving…" : "Save section"}</button>
      </div>
    </form>
  </dialog>;
}

export default function ProfilePage({ search = "", onProfileUpdated }) {
  const [profiles, setProfiles] = useState([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [imageEditor, setImageEditor] = useState(false);
  const profile = profiles.find((item) => item._id === selected);

  const load = useCallback(async (signal) => {
    try {
      const data = await request("/profiles", { signal });
      if (!signal?.aborted) {
        setProfiles(data);
        setSelected((previous) => data.some((item) => item._id === previous) ? previous : data[0]?._id ?? "");
      }
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message || "Could not load profiles.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  async function save(next, imageFile, onImageSaved) {
    setSaving(true);
    setSaveError("");
    let imageSaved = false;
    try {
      if (imageFile) {
        const body = new FormData();
        body.append("image", imageFile);
        const uploaded = await request(`/profiles/${selected}/image`, { method: "POST", body });
        imageSaved = true;
        next = { ...next, heroSection: { ...next.heroSection, imageUrl: uploaded.profileImage } };
        setProfiles((previous) => previous.map((item) => item._id === uploaded._id ? uploaded : item));
        onProfileUpdated?.(uploaded);
        onImageSaved?.(uploaded.profileImage);
      }
      const updated = await request(`/profiles/${selected}`, { method: "PUT", body: JSON.stringify(payloadFor(next)) });
      setProfiles((previous) => previous.map((item) => item._id === updated._id ? updated : item));
      onProfileUpdated?.(updated);
      setEditing(null);
      setNotice("Profile changes saved to MongoDB.");
    } catch (err) {
      setSaveError((imageSaved ? "Image uploaded. Remaining changes could not be saved. " : "") + (err.message || "Could not save profile."));
    } finally {
      setSaving(false);
    }
  }

  async function uploadImage(file) {
    setSaving(true);
    setSaveError("");
    try {
      const body = new FormData();
      body.append("image", file);
      const updated = await request(`/profiles/${selected}/image`, { method: "POST", body });
      setProfiles((previous) => previous.map((item) => item._id === updated._id ? updated : item));
      onProfileUpdated?.(updated);
      setImageEditor(false);
      setNotice("Profile photo updated.");
    } catch (err) {
      setSaveError(err.message || "Could not upload profile photo.");
    } finally {
      setSaving(false);
    }
  }

  const visibleGroups = groups.filter((group) =>
    `${group.title} ${group.description}`.toLowerCase().includes(search.trim().toLowerCase()));
  return <>
    {loading ? <div className="aw-panel aw-empty" role="status">Loading profile…</div>
      : error ? <div className="aw-panel pp-error" role="alert">Could not load profiles. {error} Check that the API is running.</div>
      : !profile ? <div className="aw-panel aw-empty">No profiles found in MongoDB.</div>
      : <>
        {profiles.length > 1 && <label className="aw-field pp-selector"><span>Active profile</span>
          <select value={selected} onChange={(event) => { setSelected(event.target.value); setNotice(""); }}>
            {profiles.map((item) => <option key={item._id} value={item._id}>{item.title} · {item.email}</option>)}
          </select></label>}
        {notice && <div className="aw-notice" role="status">{notice}
          <button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={16} /></button></div>}
        <ProfileBanner profile={profile} onEdit={() => { setSaveError(""); setEditing(groups[0]); }}
          onImage={() => { setSaveError(""); setImageEditor(true); }} />
        <div className="pp-settings-heading"><div><span className="pp-breadcrumb">Portfolio / Profile</span>
          <h1>Profile settings</h1></div>
          <button className="aw-button pp-refresh" onClick={() => {
            setNotice(""); setError(""); setLoading(true); load();
          }}><RefreshCw size={15} /> Refresh</button>
        </div>
        <nav className="pp-tabs" aria-label="Profile sections">
          {visibleGroups.map((group) => <a href={`#profile-${group.key}`} key={group.key}>{group.title}</a>)}
        </nav>
        <div className="pp-settings-list">
          {visibleGroups.map((group) => {
            const Icon = group.icon;
            const items = group.key === "personal" ? [profile] : group.list ? profile[group.key] ?? [] : profile[group.key] ? [profile[group.key]] : [];
            return <section className="pp-setting-row" id={`profile-${group.key}`} key={group.key}>
              <div className="pp-card-head"><span className="pp-row-icon"><Icon size={18} /></span>
                <div><h2>{group.title}</h2><p>{group.description}</p></div>
              </div>
              <div className="pp-row-body">
                <div className="pp-row-actions">
                <button className="pp-edit-button" aria-label={`Edit ${group.title}`} onClick={() => { setSaveError(""); setEditing(group); }}><Pencil size={14} /> Edit</button>
                </div>
                {items.length ? items.map((item, index) => <div className="pp-detail-item" key={item._id ?? index}>
                  <DetailFields group={group} item={item} index={index} />
                </div>) : <p className="pp-muted">No entries yet. Use Edit to add content.</p>}
              </div>
            </section>;
          })}
          {!visibleGroups.length && <p className="pp-muted pp-no-results">No matching profile sections.</p>}
        </div>
      </>}
    {editing && profile && <SectionEditor key={editing.key} group={editing} profile={profile} onClose={() => setEditing(null)}
      onSave={save} saving={saving} error={saveError} />}
    {imageEditor && <ImageEditor onClose={() => setImageEditor(false)} onUpload={uploadImage} saving={saving} error={saveError} />}
  </>;
}
