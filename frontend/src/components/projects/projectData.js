import { Globe, Monitor, Smartphone } from "lucide-react";

const projects = [
  {
    id: 1,
    title: "Seneca Academy LMS",
    category: "Web",
    type: "Education Platform",
    description:
      "A professional school management and learning platform for students, teachers, and administrators, with assignments, attendance, academic records, and learning resources.",
    technologies: ["Next.js", "MongoDB", "Tailwind CSS"],
    icon: Globe,
    visual: "seneca",
    featured: true,
    github: "",
    live: "",
  },
  {
    id: 2,
    title: "PennyPal",
    category: "Mobile",
    type: "Personal Finance",
    description:
      "A pocket-money and expense management application designed to help users track spending, organize expenses, and understand their financial habits.",
    technologies: ["Flutter", "Firebase", "Dart"],
    icon: Smartphone,
    visual: "penny",
    featured: true,
    github: "",
    live: "",
  },
  {
    id: 3,
    title: "Kitchen POS",
    category: "Desktop",
    type: "Point of Sale",
    description:
      "A desktop solution for managing kitchen orders and operational workflows, with a focus on organized order handling and inventory visibility.",
    technologies: ["React.js", "Electron.js", "Supabase"],
    icon: Monitor,
    visual: "kitchen",
    featured: true,
    github: "",
    live: "",
  },
  {
    id: 4,
    title: "Currensee",
    category: "Mobile",
    type: "Currency Utility",
    description:
      "A cross-platform currency conversion application built to make checking and converting currencies straightforward and convenient.",
    technologies: ["Flutter", "Dart", "Firebase"],
    icon: Smartphone,
    visual: "currensee",
    github: "",
    live: "",
  },
  {
    id: 5,
    title: "Hostel Management System",
    category: "Desktop",
    type: "Management Software",
    description:
      "A desktop management system designed for hostel operations, including student records, income and expenses, wardens, and reporting.",
    technologies: ["React.js", "Electron.js", "SQLite"],
    icon: Monitor,
    visual: "hostel",
    github: "",
    live: "",
  },
  {
    id: 6,
    title: "School Management System",
    category: "Web",
    type: "School Administration",
    description:
      "A school administration solution focused on organizing academic information, student records, and day-to-day school workflows.",
    technologies: ["React.js", "Node.js", "MongoDB"],
    icon: Globe,
    visual: "school",
    github: "",
    live: "",
  },
];

export default projects;
