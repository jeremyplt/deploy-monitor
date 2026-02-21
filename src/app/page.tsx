"use client";

import { useState, useEffect, useCallback } from "react";
import { Project, Deployment, DeployStatus, Platform, STATUS_COLORS, STATUS_ICONS, PLATFORM_ICONS } from "@/lib/types";
import { getProjects, addProject, deleteProject, getDeployments, addDeployment, getStats } from "@/lib/storage";

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [showAddProject, setShowAddProject] = useState(false);
  const [showAddDeploy, setShowAddDeploy] = useState<string | null>(null);

  // Project form
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState<Platform>("vercel");
  const [repoUrl, setRepoUrl] = useState("");
  const [prodUrl, setProdUrl] = useState("");

  // Deploy form
  const [branch, setBranch] = useState("main");
  const [status, setStatus] = useState<DeployStatus>("ready");
  const [commitMsg, setCommitMsg] = useState("");
  const [duration, setDuration] = useState("");

  const refresh = useCallback(() => {
    setProjects(getProjects());
    setDeployments(getDeployments());
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const stats = getStats();

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addProject({ name: name.trim(), platform, repoUrl: repoUrl || undefined, productionUrl: prodUrl || undefined });
    setName(""); setRepoUrl(""); setProdUrl("");
    setShowAddProject(false);
    refresh();
  };

  const handleAddDeploy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showAddDeploy) return;
    addDeployment({
      projectId: showAddDeploy, status, branch,
      commitMessage: commitMsg || undefined,
      duration: duration ? parseInt(duration) : undefined,
      createdAt: new Date().toISOString(),
      finishedAt: new Date().toISOString(),
    });
    setBranch("main"); setCommitMsg(""); setDuration("");
    setShowAddDeploy(null);
    refresh();
  };

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Deploy Monitor</h1>
            <p className="text-gray-500">Track deployments across all projects</p>
          </div>
          <button onClick={() => setShowAddProject(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            + Add Project
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-5 gap-4">
          {[
            { label: "Total Deploys", value: stats.totalDeploys, color: "text-blue-600" },
            { label: "Last 24h", value: stats.last24h, color: "text-green-600" },
            { label: "Last Week", value: stats.lastWeek, color: "text-purple-600" },
            { label: "Success Rate", value: `${stats.successRate}%`, color: "text-emerald-600" },
            { label: "Avg Duration", value: `${stats.avgDuration}s`, color: "text-orange-600" },
          ].map((s) => (
            <div key={s.label} className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => {
            const projectDeploys = deployments.filter((d) => d.projectId === project.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
            const last = projectDeploys[0];
            return (
              <div key={project.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold flex items-center gap-2">
                        <span>{PLATFORM_ICONS[project.platform]}</span>
                        {project.name}
                      </h3>
                      {project.productionUrl && (
                        <a href={project.productionUrl} target="_blank" className="text-xs text-blue-500 hover:underline">
                          {project.productionUrl}
                        </a>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => setShowAddDeploy(project.id)}
                        className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded hover:bg-gray-200 dark:hover:bg-gray-700">
                        + Deploy
                      </button>
                      <button onClick={() => { deleteProject(project.id); refresh(); }}
                        className="text-xs text-red-500 px-1">✕</button>
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  {last ? (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className={`text-xs px-2 py-1 rounded-full ${STATUS_COLORS[last.status]}`}>
                          {STATUS_ICONS[last.status]} {last.status}
                        </span>
                        <span className="text-xs text-gray-400">{new Date(last.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-xs text-gray-500">{last.branch} - {last.commitMessage || "No message"}</p>
                      {last.duration && <p className="text-xs text-gray-400">{last.duration}s</p>}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400">No deployments yet</p>
                  )}
                  <p className="text-xs text-gray-400 mt-2">{projectDeploys.length} total deploys</p>
                </div>
              </div>
            );
          })}
        </div>

        {projects.length === 0 && (
          <div className="text-center py-20 text-gray-400">
            <p className="text-6xl mb-4">🚀</p>
            <p>No projects yet. Add your first project to start tracking deploys.</p>
          </div>
        )}

        {/* Recent deploys */}
        {deployments.length > 0 && (
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
            <div className="p-4 border-b border-gray-200 dark:border-gray-800">
              <h2 className="font-semibold">Recent Deployments</h2>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {[...deployments].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 10).map((d) => {
                const project = projects.find((p) => p.id === d.projectId);
                return (
                  <div key={d.id} className="px-4 py-3 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[d.status]}`}>
                        {STATUS_ICONS[d.status]}
                      </span>
                      <div>
                        <p className="text-sm font-medium">{project?.name || "Unknown"}</p>
                        <p className="text-xs text-gray-500">{d.branch} - {d.commitMessage || ""}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">{new Date(d.createdAt).toLocaleString()}</p>
                      {d.duration && <p className="text-xs text-gray-500">{d.duration}s</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Add Project Modal */}
        {showAddProject && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowAddProject(false)}>
            <form onSubmit={handleAddProject} onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md shadow-xl space-y-4">
              <h2 className="text-xl font-bold">Add Project</h2>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Project name *"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800" />
              <select value={platform} onChange={(e) => setPlatform(e.target.value as Platform)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800">
                <option value="vercel">▲ Vercel</option>
                <option value="github_actions">🐙 GitHub Actions</option>
                <option value="expo">📱 Expo</option>
                <option value="manual">🔧 Manual</option>
              </select>
              <input type="url" value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} placeholder="Repo URL"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800" />
              <input type="url" value={prodUrl} onChange={(e) => setProdUrl(e.target.value)} placeholder="Production URL"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800" />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddProject(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Add</button>
              </div>
            </form>
          </div>
        )}

        {/* Add Deploy Modal */}
        {showAddDeploy && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowAddDeploy(null)}>
            <form onSubmit={handleAddDeploy} onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-900 rounded-xl p-6 w-full max-w-md shadow-xl space-y-4">
              <h2 className="text-xl font-bold">Log Deployment</h2>
              <select value={status} onChange={(e) => setStatus(e.target.value as DeployStatus)}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800">
                <option value="ready">✅ Ready</option>
                <option value="error">❌ Error</option>
                <option value="building">🔄 Building</option>
                <option value="canceled">⏹️ Canceled</option>
              </select>
              <input type="text" value={branch} onChange={(e) => setBranch(e.target.value)} placeholder="Branch"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800" />
              <input type="text" value={commitMsg} onChange={(e) => setCommitMsg(e.target.value)} placeholder="Commit message"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800" />
              <input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="Duration (seconds)"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-2 dark:bg-gray-800" />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddDeploy(null)} className="px-4 py-2 border rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Log Deploy</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
