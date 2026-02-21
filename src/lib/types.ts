export type DeployStatus = "building" | "ready" | "error" | "canceled";
export type Platform = "vercel" | "github_actions" | "expo" | "manual";

export interface Project {
  id: string;
  name: string;
  platform: Platform;
  repoUrl?: string;
  productionUrl?: string;
  lastDeploy?: Deployment;
}

export interface Deployment {
  id: string;
  projectId: string;
  status: DeployStatus;
  branch: string;
  commit?: string;
  commitMessage?: string;
  duration?: number; // seconds
  url?: string;
  createdAt: string;
  finishedAt?: string;
  error?: string;
}

export const STATUS_COLORS: Record<DeployStatus, string> = {
  building: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  ready: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  error: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  canceled: "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400",
};

export const STATUS_ICONS: Record<DeployStatus, string> = {
  building: "🔄",
  ready: "✅",
  error: "❌",
  canceled: "⏹️",
};

export const PLATFORM_ICONS: Record<Platform, string> = {
  vercel: "▲",
  github_actions: "🐙",
  expo: "📱",
  manual: "🔧",
};
