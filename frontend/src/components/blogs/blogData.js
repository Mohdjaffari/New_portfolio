import { Code2, Layers, Sparkles, Terminal } from "lucide-react";

export const posts = [
  {
    id: "react-project-structure",
    title: "How to Structure a React Project for Long-Term Growth",
    excerpt:
      "Learn how to organize components, pages, features, hooks, services, and shared utilities in a maintainable React application.",
    category: "React & Next.js",
    date: "October 08, 2026",
    readingTime: "7 min read",
    featured: true,
    icon: Layers,
    theme: "purple",
    tags: ["React", "Architecture", "Frontend"],
    content: [
      {
        heading: "Why project structure matters",
        paragraphs: [
          "A project can start with only a few components, but as features grow, a poorly organized codebase becomes harder to understand and maintain. A good folder structure helps developers locate code, reuse functionality, and make changes with confidence.",
          "The goal is not to create the maximum number of folders. It is to create a structure that reflects the responsibilities and boundaries of your application.",
        ],
      },
      {
        heading: "Organize code by responsibility",
        paragraphs: [
          "Keep reusable UI components separate from feature-specific components. Put shared hooks in a hooks directory, API communication in services, and common formatting or validation helpers in a utilities directory.",
          "For larger applications, consider organizing features such as authentication, projects, or dashboards into their own modules. Each feature can own its components, hooks, and service functions.",
        ],
      },
      {
        heading: "Keep the architecture practical",
        paragraphs: [
          "Avoid creating abstractions before they are needed. Start with a clear structure, extract repeated patterns when they emerge, and keep component responsibilities focused.",
          "A good architecture makes the next feature easier to build without making today's feature unnecessarily complicated.",
        ],
      },
    ],
  },
  {
    id: "nextjs-fullstack",
    title: "Building Full-Stack Applications with Next.js",
    excerpt:
      "Explore App Router fundamentals, server and client components, route handlers, data fetching, and a practical separation of concerns.",
    category: "React & Next.js",
    date: "October 04, 2026",
    readingTime: "9 min read",
    icon: Terminal,
    theme: "blue",
    tags: ["Next.js", "TypeScript", "Backend"],
    content: [
      {
        heading: "One framework, multiple responsibilities",
        paragraphs: [
          "Next.js provides a framework for building user interfaces and server-side functionality in one project. The App Router organizes routes through folders and supports layouts, loading states, error boundaries, and server components.",
          "This can reduce the need for a separate frontend and backend deployment for many applications, although a dedicated API service may still be appropriate for some architectures.",
        ],
      },
      {
        heading: "Understand server and client components",
        paragraphs: [
          "Server Components are useful for rendering content and accessing server-side resources without sending all component logic to the browser. Client Components are useful when the interface needs state, event handlers, or browser-only APIs.",
          "Use client-side code only where interactivity requires it. This helps keep the application easier to reason about and can reduce unnecessary JavaScript sent to users.",
        ],
      },
      {
        heading: "Build secure data flows",
        paragraphs: [
          "Keep database credentials and secrets on the server. Validate incoming data, verify user permissions for every protected operation, and use a consistent approach to error handling.",
          "A clean separation between UI, validation, business rules, and data access makes a full-stack application easier to test and maintain.",
        ],
      },
    ],
  },
  {
    id: "tanstack-query",
    title: "TanStack Query: Managing Server State in React",
    excerpt:
      "Understand query keys, caching, loading and error states, mutations, and how to keep interfaces synchronized with server data.",
    category: "React & Next.js",
    date: "September 28, 2026",
    readingTime: "6 min read",
    icon: Code2,
    theme: "cyan",
    tags: ["React", "TanStack Query", "API"],
    content: [
      {
        heading: "What is server state?",
        paragraphs: [
          "Server state is data owned by an external system, such as a database exposed through an API. It can become stale, needs fetching, and may be shared between different parts of an application.",
          "TanStack Query helps manage this data with caching, background refetching, request deduplication, and clear loading and error states.",
        ],
      },
      {
        heading: "Queries and mutations",
        paragraphs: [
          "A query retrieves data and uses a query key to identify the cached result. A mutation performs an operation that changes server data, such as creating a record or updating a profile.",
          "After a successful mutation, invalidate or update relevant query data so the interface reflects the latest server state.",
        ],
      },
      {
        heading: "Use it where it adds value",
        paragraphs: [
          "TanStack Query is particularly helpful for dashboards, lists, reports, and applications with frequent API interactions. It does not replace local component state, form state, or backend validation.",
          "Use each state-management tool for the problem it solves best.",
        ],
      },
    ],
  },
  {
    id: "flutter-firebase",
    title: "Building Flutter Apps with Firebase",
    excerpt:
      "A practical overview of authentication, cloud data, offline-friendly experiences, and organizing a cross-platform mobile application.",
    category: "Mobile Development",
    date: "September 20, 2026",
    readingTime: "8 min read",
    icon: Code2,
    theme: "green",
    tags: ["Flutter", "Dart", "Firebase"],
    content: [
      {
        heading: "Start with clear application layers",
        paragraphs: [
          "A Flutter application benefits from separating presentation, application logic, and data access. This keeps widgets focused on the interface and makes core behavior easier to test.",
          "As an application grows, repositories can provide a consistent interface between business logic and services such as Firebase Authentication or Cloud Firestore.",
        ],
      },
      {
        heading: "Authentication is only one part of security",
        paragraphs: [
          "Firebase Authentication helps establish user identity, but identity alone does not determine which records a user can access.",
          "Configure Firestore or Storage security rules to enforce access policies. Never rely only on hiding buttons or restricting navigation in the mobile interface.",
        ],
      },
      {
        heading: "Plan for connectivity and failure",
        paragraphs: [
          "Mobile users may experience slow or intermittent networks. Provide clear loading, empty, and error states and consider local persistence when the use case requires offline access.",
          "Test behavior on real devices as well as emulators, especially around authentication, connectivity changes, and application lifecycle events.",
        ],
      },
    ],
  },
  {
    id: "database-design",
    title: "Database Design Basics for Real-World Applications",
    excerpt:
      "Learn how relationships, validation, indexes, and data ownership influence the reliability of a growing application.",
    category: "Full-Stack",
    date: "September 12, 2026",
    readingTime: "7 min read",
    icon: Layers,
    theme: "orange",
    tags: ["MongoDB", "SQL", "Data Modeling"],
    content: [
      {
        heading: "Model the real-world problem",
        paragraphs: [
          "Good database design begins with the domain. Identify the entities in your application, the relationships between them, and the rules that must always hold true.",
          "A student, class, assignment, and submission may have different ownership and lifecycle rules. Modeling these clearly helps prevent inconsistent data.",
        ],
      },
      {
        heading: "Choose data relationships intentionally",
        paragraphs: [
          "Relational databases are useful when relationships, constraints, and transactional consistency are central to the system. Document databases can be useful for flexible document-oriented records.",
          "Neither choice automatically produces a good design. Consider access patterns, update frequency, data integrity, and expected growth.",
        ],
      },
      {
        heading: "Design for security and performance",
        paragraphs: [
          "Validate data at the application boundary, enforce authorization, and add indexes for common query patterns after examining real usage.",
          "For multi-tenant applications, define how every record is associated with its organization and enforce that boundary in server-side data access.",
        ],
      },
    ],
  },
  {
    id: "building-pennypal",
    title: "Lessons from Building PennyPal: From Mobile App to Admin Dashboard",
    excerpt:
      "What a pocket-money management product can teach us about designing mobile workflows and supporting them with an administrative interface.",
    category: "Project Stories",
    date: "September 05, 2026",
    readingTime: "6 min read",
    icon: Sparkles,
    theme: "pink",
    tags: ["PennyPal", "Flutter", "Dashboard"],
    content: [
      {
        heading: "Design around the user's everyday task",
        paragraphs: [
          "A personal finance application should make common actions easy to understand. Recording an expense, reviewing spending, and finding recent transactions should not require unnecessary navigation.",
          "Clear labels, helpful empty states, and sensible defaults can make a simple workflow feel much more polished.",
        ],
      },
      {
        heading: "Treat the admin dashboard as a separate experience",
        paragraphs: [
          "An administrative interface has different needs from a consumer mobile application. It may need searchable records, filters, summaries, account controls, and clear feedback for administrative actions.",
          "Reuse the underlying domain rules where appropriate, but design each interface for the tasks its users actually perform.",
        ],
      },
      {
        heading: "Make the system dependable",
        paragraphs: [
          "Define how data is stored, validated, synchronized, and protected. If offline support is part of the product, plan how pending changes are reconciled when connectivity returns.",
          "A successful product is not only a polished screen. It is a dependable workflow from the user's action to the stored result.",
        ],
      },
    ],
  },
];
