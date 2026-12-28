import { Eye, Heart, MessageCircle } from "lucide-react";

export default function EngagementMetrics({ item }) {
  return <div className="admin-engagement" aria-label="Engagement statistics">
    <span><Eye size={14} /> <strong>{item.views || 0}</strong> views</span>
    <span><Heart size={14} /> <strong>{item.likes || 0}</strong> likes</span>
    <span><MessageCircle size={14} /> <strong>{item.comments || 0}</strong> comments</span>
  </div>;
}
