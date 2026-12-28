import { useOutletContext } from "react-router-dom";
import DashboardPage from "./DashboardPage";
import ProjectsPage from "./ProjectsPage";
import BlogsPage from "./BlogsPage";
import ProfilePage from "./ProfilePage";
import ContactInbox from "./ContactInbox";
import CertificatesPage from "./CertificatesPage";

export function DashboardRoute() {
  const { profile, navigate, exportWorkspace } = useOutletContext();
  return <DashboardPage profile={profile} navigate={navigate} onExport={exportWorkspace} />;
}
export function ProjectsRoute() {
  const { search } = useOutletContext();
  return <ProjectsPage search={search} />;
}
export function BlogsRoute() {
  const { search } = useOutletContext();
  return <BlogsPage search={search} />;
}
export function ProfileRoute() {
  const { search, setProfile } = useOutletContext();
  return <ProfilePage search={search} onProfileUpdated={setProfile} />;
}
export function InboxRoute() {
  const { search } = useOutletContext();
  return <ContactInbox search={search} />;
}
export function CertificatesRoute() {
  const { search } = useOutletContext();
  return <CertificatesPage search={search} />;
}
