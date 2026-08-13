import React, { useEffect, useState } from "react";
import api from "../api/axios.js";

const StatCard = ({ label, value, accent }) => (
  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
    <p className="text-sm text-slate-500 font-medium">{label}</p>
    <p className={`text-3xl font-bold mt-2 ${accent}`}>{value}</p>
  </div>
);

const statusBadge = (status) => {
  const map = {
    success: "bg-green-100 text-green-700",
    failed: "bg-red-100 text-red-700",
    in_progress: "bg-amber-100 text-amber-700",
  };
  return map[status] || "bg-slate-100 text-slate-600";
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get("/deployments/stats/dashboard");
        setStats(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard stats");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="p-8 text-slate-500">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="p-8 text-red-600">{error}</div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Deployment Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Applications" value={stats.totalApplications} accent="text-slate-900" />
        <StatCard label="Total Deployments" value={stats.totalDeployments} accent="text-primary-600" />
        <StatCard label="Successful" value={stats.successfulDeployments} accent="text-green-600" />
        <StatCard label="Failed" value={stats.failedDeployments} accent="text-red-600" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 mb-8">
        <p className="text-sm text-slate-500 font-medium mb-2">Success Rate</p>
        <div className="w-full bg-slate-100 rounded-full h-3">
          <div
            className="bg-green-500 h-3 rounded-full transition-all"
            style={{ width: `${stats.successRate}%` }}
          />
        </div>
        <p className="text-sm text-slate-600 mt-2">{stats.successRate}% of deployments succeeded</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-900">Recent Deployment History</h2>
        </div>

        {stats.recentDeployments.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">No deployments yet. Trigger one from the Applications page.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-slate-500 border-b border-slate-200">
                <th className="px-5 py-3 font-medium">Application</th>
                <th className="px-5 py-3 font-medium">Environment</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentDeployments.map((d) => (
                <tr key={d._id} className="border-b border-slate-100 last:border-0">
                  <td className="px-5 py-3 font-medium text-slate-800">{d.application?.name || "Unknown"}</td>
                  <td className="px-5 py-3 text-slate-600">{d.application?.environment || "-"}</td>
                  <td className="px-5 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusBadge(d.status)}`}>
                      {d.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-slate-500">{new Date(d.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
