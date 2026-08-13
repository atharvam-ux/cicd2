import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.js";

const statusBadge = (status) => {
  const map = {
    success: "bg-green-100 text-green-700",
    failed: "bg-red-100 text-red-700",
    in_progress: "bg-amber-100 text-amber-700",
    not_deployed: "bg-slate-100 text-slate-600",
  };
  return map[status] || "bg-slate-100 text-slate-600";
};

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", repoUrl: "", environment: "development" });
  const [submitting, setSubmitting] = useState(false);
  const [triggeringId, setTriggeringId] = useState(null);

  const fetchApplications = async () => {
    try {
      const response = await api.get("/applications");
      setApplications(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load applications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/applications", form);
      setForm({ name: "", description: "", repoUrl: "", environment: "development" });
      setShowForm(false);
      fetchApplications();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create application");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this application and all its deployment history?")) return;
    try {
      await api.delete(`/applications/${id}`);
      setApplications((prev) => prev.filter((app) => app._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete application");
    }
  };

  const handleTrigger = async (id) => {
    setTriggeringId(id);
    try {
      await api.post(`/deployments/${id}/trigger`);
      fetchApplications();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to trigger deployment");
    } finally {
      setTriggeringId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Applications</h1>
        <button
          onClick={() => setShowForm((prev) => !prev)}
          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md text-sm font-medium transition"
        >
          {showForm ? "Cancel" : "+ New Application"}
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-200">{error}</div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 mb-6 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Application name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <input
              type="text"
              placeholder="Repository URL"
              value={form.repoUrl}
              onChange={(e) => setForm({ ...form, repoUrl: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            rows={2}
          />
          <select
            value={form.environment}
            onChange={(e) => setForm({ ...form, environment: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value="development">Development</option>
            <option value="staging">Staging</option>
            <option value="production">Production</option>
          </select>
          <button
            type="submit"
            disabled={submitting}
            className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-md text-sm font-medium transition disabled:opacity-60"
          >
            {submitting ? "Creating..." : "Create Application"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-slate-500">Loading applications...</p>
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center text-slate-500">
          No applications yet. Create one to get started.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {applications.map((app) => (
            <div key={app._id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
              <div className="flex items-start justify-between mb-2">
                <Link to={`/applications/${app._id}`} className="font-semibold text-slate-900 hover:text-primary-600">
                  {app.name}
                </Link>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusBadge(app.deploymentStatus)}`}>
                  {app.deploymentStatus.replace("_", " ")}
                </span>
              </div>
              <p className="text-sm text-slate-500 mb-3">{app.description || "No description provided"}</p>
              <div className="flex items-center justify-between text-xs text-slate-400 mb-4">
                <span>Environment: {app.environment}</span>
                <span>Dept: {app.department}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleTrigger(app._id)}
                  disabled={triggeringId === app._id}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium py-2 rounded-md transition disabled:opacity-60"
                >
                  {triggeringId === app._id ? "Running pipeline..." : "Trigger Deployment"}
                </button>
                <Link
                  to={`/applications/${app._id}`}
                  className="flex-1 text-center bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium py-2 rounded-md transition"
                >
                  View Logs
                </Link>
                <button
                  onClick={() => handleDelete(app._id)}
                  className="bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium px-3 py-2 rounded-md transition"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Applications;
