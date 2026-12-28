import { useEffect, useState } from "react";
import { Menu, Search, UserRound, X } from "lucide-react";
import { profileImageUrl } from "./profileApi";
import "./adminTopbar.css";

export default function AdminTopbar({ section, label, search, onSearch, menuOpen, onMenu, onProfile, onNavigate, profile }) {
  const [now, setNow] = useState(() => new Date());
  const [failedImage, setFailedImage] = useState("");
  const image = profileImageUrl(profile?.profileImage || profile?.heroSection?.imageUrl);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);
  const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(now);
  return <header className="ast-topbar">
    <button className="ast-menu" type="button" onClick={onMenu} aria-label="Toggle workspace navigation" aria-expanded={menuOpen}>
      <Menu size={19} />
    </button>
    <div className="ast-search">
      <Search size={16} aria-hidden="true" />
      <input aria-label={section === "profile" ? "Search profile sections" : "Workspace search"}
        placeholder={section === "profile" ? "Search profile sections..." : "Search workspace..."}
        value={search} onChange={(event) => onSearch(event.target.value)} />
      {search && <button type="button" onClick={() => onSearch("")} aria-label="Clear search"><X size={14} /></button>}
      {section === "dashboard" && search.trim() && <div className="ast-results">
        {[["projects", "Projects"], ["blogs", "Blog posts"], ["certificates", "Certificates"], ["profile", "Profile"], ["inbox", "Contact inbox"]]
          .filter(([, name]) => name.toLowerCase().includes(search.trim().toLowerCase()))
          .map(([id, name]) => <button type="button" key={id} onClick={() => onNavigate(id)}>{name}</button>)}
        {!["Projects", "Blog posts", "Certificates", "Profile", "Contact inbox"].some((name) => name.toLowerCase().includes(search.trim().toLowerCase())) &&
          <span>No matching sections</span>}
      </div>}
    </div>
    <div className="ast-clock"><strong>{time}</strong><span>Portfolio workspace</span></div>
    <div className="ast-right">
      <span className="ast-context">{label}</span>
      <button type="button" className="ast-account" onClick={onProfile} aria-label="Open profile settings">
        <span className="ast-avatar">{image && failedImage !== image
          ? <img src={image} alt="" onError={() => setFailedImage(image)} /> : <UserRound size={17} />}</span>
        <span><strong>{profile?.title || "Profile settings"}</strong><small>{profile?.email || "Portfolio profile"}</small></span>
      </button>
    </div>
  </header>;
}
