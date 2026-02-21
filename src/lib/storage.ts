import { Project, Deployment } from "./types";

const PROJECTS_KEY = "deploy_projects";
const DEPLOYS_KEY = "deploy_history";

export function getProjects(): Project[] {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(PROJECTS_KEY) || "[]");
}

export function saveProjects(projects: Project[]) {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}

export function addProject(project: Omit<Project, "id">): Project {
  const projects = getProjects();
  const newProject = { ...project, id: crypto.randomUUID() };
  projects.push(newProject);
  saveProjects(projects);
  return newProject;
}

export function deleteProject(id: string) {
  saveProjects(getProjects().filter((p) => p.id !== id));
}

export function getDeployments(projectId?: string): Deployment[] {
  if (typeof window === "undefined") return [];
  const all: Deployment[] = JSON.parse(localStorage.getItem(DEPLOYS_KEY) || "[]");
  return projectId ? all.filter((d) => d.projectId === projectId) : all;
}

export function addDeployment(deploy: Omit<Deployment, "id">): Deployment {
  const deploys = getDeployments();
  const newDeploy = { ...deploy, id: crypto.randomUUID() };
  deploys.push(newDeploy);
  localStorage.setItem(DEPLOYS_KEY, JSON.stringify(deploys));

  // Update project's lastDeploy
  const projects = getProjects();
  const project = projects.find((p) => p.id === deploy.projectId);
  if (project) {
    project.lastDeploy = newDeploy;
    saveProjects(projects);
  }

  return newDeploy;
}

export function getStats() {
  const deploys = getDeployments();
  const now = new Date();
  const dayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();

  return {
    totalDeploys: deploys.length,
    last24h: deploys.filter((d) => d.createdAt >= dayAgo).length,
    lastWeek: deploys.filter((d) => d.createdAt >= weekAgo).length,
    successRate: deploys.length > 0
      ? ((deploys.filter((d) => d.status === "ready").length / deploys.length) * 100).toFixed(1)
      : "N/A",
    avgDuration: deploys.filter((d) => d.duration).length > 0
      ? Math.round(deploys.filter((d) => d.duration).reduce((s, d) => s + (d.duration || 0), 0) / deploys.filter((d) => d.duration).length)
      : 0,
  };
}
