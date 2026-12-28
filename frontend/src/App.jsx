import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import Home from "./Pages/Home";
import About from "./Pages/About";
import Projects from "./Pages/Project/Projects";
import ProjectDetails from "./Pages/Project/ProjectDetails";
import Contact from "./Pages/Contact/Contact";
import Blogs from "./Pages/Blogs/Blogs";
import BlogArticle from "./Pages/Blogs/BlogArticle";
import LoginPage from "./Pages/LoginPage";
import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import RouteScroll from "./components/layout/RouteScroll";
import PublicFooter from "./components/layout/PublicFooter";
import InputFocusMode from "./components/layout/InputFocusMode";
import ErrorBoundary from "./components/layout/ErrorBoundary";
import { AuthProvider } from "./admin/AuthContext";
import ProtectedRoute, { AuthLoadingScreen } from "./admin/ProtectedRoute";
import { SpeedInsights } from '@vercel/speed-insights/react';

const AdminWorkspace = lazy(() => import("./admin/AdminWorkspace"));
const adminPage = (name) => lazy(() => import("./admin/AdminPageRoutes").then((module) => ({ default: module[name] })));
const AdminDashboard = adminPage("DashboardRoute");
const AdminProjects = adminPage("ProjectsRoute");
const AdminBlogs = adminPage("BlogsRoute");
const AdminCertificates = adminPage("CertificatesRoute");
const AdminProfile = adminPage("ProfileRoute");
const AdminInbox = adminPage("InboxRoute");
const queryClient = new QueryClient();

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <InputFocusMode />
            <RouteScroll />
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:id" element={<ProjectDetails />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/blogs" element={<Blogs />} />
              <Route path="/blogs/:slug" element={<BlogArticle />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/admin/login" element={<Navigate to="/login" replace />} />

              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <Suspense fallback={<AuthLoadingScreen message="Loading workspace…" />}>
                      <AdminWorkspace />
                    </Suspense>
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="dashboard" element={<Navigate to="/admin" replace />} />
                <Route path="projects" element={<AdminProjects />} />
                <Route path="blogs" element={<AdminBlogs />} />
                <Route path="certificates" element={<AdminCertificates />} />
                <Route path="profile" element={<AdminProfile />} />
                <Route path="inbox" element={<AdminInbox />} />
                <Route path="*" element={<Navigate to="/admin" replace />} />
              </Route>
            </Routes>
            <PublicFooter />
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
      <SpeedInsights />
    </ErrorBoundary>
  );
}
