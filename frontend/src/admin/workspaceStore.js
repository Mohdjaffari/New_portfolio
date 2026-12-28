import projects from "../components/projects/projectData";
import { posts } from "../components/blogs/blogData";

const STORAGE_KEY = "portfolio-admin-workspace-v1";

function initialWorkspace() {
  return {
    projects: projects.map((project) => ({
      id: String(project.id),
      title: project.title,
      description: project.description,
      category: project.category,
      type: project.type,
      technologies: project.technologies,
      github: project.github,
      live: project.live,
      featured: !!project.featured,
      status: "Ready",
    })),
    blogs: posts.map((post) => ({
      id: post.id,
      title: post.title,
      excerpt: post.excerpt,
      category: post.category,
      body: post.content.map((section) => [section.heading, ...section.paragraphs].join("\n\n")).join("\n\n"),
      status: "Ready",
    })),
    profile: {
      name: "Muhammad Jaffari",
      role: "Full-Stack Developer",
      description: "",
      email: "",
      location: "",
    },
  };
}

export function loadWorkspace() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const data = JSON.parse(saved);
      if (Array.isArray(data.projects) && Array.isArray(data.blogs) && data.profile) {
        return data;
      }
    }
  } catch {
    // The workspace remains usable when storage is unavailable.
  }
  return initialWorkspace();
}

export function saveWorkspace(workspace) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
}

export function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `entry-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}
