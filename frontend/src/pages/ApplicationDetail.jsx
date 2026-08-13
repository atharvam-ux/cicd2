import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios.js";

const stageBadge = (status) => (status === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700");

const statusBadge = (status) => {
  const map = {
    success: "bg-green-100 text-green-700",
    failed: "bg-red-100 text-red-700",
    in_progress: "bg-amber-100 text-amber-700",
  };
  return map[status] || "bg-slate-100 text-slate-600";
};

const ApplicationDetail = () => {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [triggering, setTriggering] = useState(false);

  const fetchData = async () => {
    try {
      const [appRes, deployRes] = await Promise.all([
        api.get(`/applications/${id}`),
        api.get(`/deployments/${id}`),
      ]);
      setApplication(appRes.data);
      setDeployments(deployRes.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load application details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleTrigger = async () => {
    setTriggering(true);
    try {
      await api.post(`/deployments/${id}/trigger`);
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to trigger deployment");
    } finally {
      setTriggering(false);
    }
  };

  if (loading) return <div className="p-8 text-slate-500">Loading...</div>;
  if (error) return <div className="p-8 text-red-600">{error}</div>;
  if (!application) return null;

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <Link to="/applications" className="text-sm text-primary-600 hover:underline">
        ← Back to Applications
      </Link>

      <div className="flex items-start justify-between mt-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{application.name}</h1>
          <p className="text-slate-500 text-sm mt-1">{application.description || "No description"}</p>
        </div>
        <button
          onClick={handleTrigger}
          disabled={triggering}
          className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2 rounded-md transition disabled:opacity-60"
        >
          {triggering ? "Running pipeline..." : "Trigger New Deployment"}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 mb-8">
        <h2 className="font-semibold text-slate-900 mb-3">Deployment History</h2>

        {deployments.length === 0 ? (
          <p className="text-sm text-slate-500">No deployments yet.</p>
        ) : (
          <div className="space-y-4">
            {deployments.map((d) => (
              <div key={d._id} className="border border-slate-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusBadge(d.status)}`}>
                    {d.status}
                  </span>
                  <span className="text-xs text-slate-400">{new Date(d.createdAt).toLocaleString()}</span>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  {d.stages.map((stage) => (
                    <span
                      key={stage.stage}
                      className={`px-2 py-1 rounded-md text-xs font-medium ${stageBadge(stage.status)}`}
                    >
                      {stage.stage}: {stage.status} ({stage.durationMs}ms)
                    </span>
                  ))}
                </div>

                <div className="bg-slate-900 text-slate-200 text-xs font-mono rounded-md p-3 max-h-40 overflow-y-auto">
                  {d.logs.map((log, idx) => (
                    <div key={idx}>
                      <span className="text-slate-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{" "}
                      {log.message}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicationDetail;
