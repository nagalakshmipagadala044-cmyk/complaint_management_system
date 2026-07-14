import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import ComplaintList from '../components/ComplaintList';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [users, setUsers] = useState([]);
  const [agentForm, setAgentForm] = useState({
    name: '',
    email: '',
    password: '',
    specialization: 'TECHNICAL',
  });
  const [tab, setTab] = useState('overview');

  const loadAll = async () => {
    try {
      const [analyticsRes, complaintsRes, usersRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/complaints'),
        api.get('/admin/users'),
      ]);
      setAnalytics(analyticsRes.data.analytics);
      setComplaints(complaintsRes.data.complaints);
      setUsers(usersRes.data.users);
    } catch (error) {
      toast.error('Failed to load admin data');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateAgent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/agents', agentForm);
      toast.success('Agent created successfully');
      setAgentForm({ name: '', email: '', password: '', specialization: 'TECHNICAL' });
      loadAll();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create agent');
    }
  };

  const toggleUserStatus = async (userItem) => {
    try {
      await api.put(`/admin/users/${userItem._id}/status`, { isActive: !userItem.isActive });
      toast.success('User status updated');
      loadAll();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  if (!analytics) {
    return (
      <div className="page-container text-center">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  return (
    <div className="page-container">
      <h3 className="mb-4">Admin Dashboard</h3>

      <ul className="nav nav-tabs mb-4">
        {['overview', 'complaints', 'users', 'agents'].map((t) => (
          <li className="nav-item" key={t}>
            <button
              className={`nav-link ${tab === t ? 'active' : ''}`}
              onClick={() => setTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          </li>
        ))}
      </ul>

      {tab === 'overview' && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-md-3">
              <div className="card card-shadow p-3 text-center">
                <h6 className="text-muted">Total Users</h6>
                <h3>{analytics.totalUsers}</h3>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card card-shadow p-3 text-center">
                <h6 className="text-muted">Total Agents</h6>
                <h3>{analytics.totalAgents}</h3>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card card-shadow p-3 text-center">
                <h6 className="text-muted">Total Complaints</h6>
                <h3>{analytics.totalComplaints}</h3>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card card-shadow p-3 text-center">
                <h6 className="text-muted">Avg Rating</h6>
                <h3>{analytics.avgRating} ★</h3>
              </div>
            </div>
          </div>

          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <div className="card card-shadow p-3">
                <h6>Status Breakdown</h6>
                <ul className="list-group list-group-flush">
                  {analytics.statusBreakdown.map((s) => (
                    <li key={s._id} className="list-group-item d-flex justify-content-between">
                      <span>{s._id}</span>
                      <strong>{s.count}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="col-md-6">
              <div className="card card-shadow p-3">
                <h6>Category Breakdown</h6>
                <ul className="list-group list-group-flush">
                  {analytics.categoryBreakdown.map((c) => (
                    <li key={c._id} className="list-group-item d-flex justify-content-between">
                      <span>{c._id}</span>
                      <strong>{c.count}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="card card-shadow p-3 mb-4">
            <h6>Avg Resolution Time: {analytics.avgResolutionTimeHours} hours</h6>
            <h6 className="mt-3">Top Agents</h6>
            <ul className="list-group list-group-flush">
              {analytics.topAgents.map((a) => (
                <li key={a._id} className="list-group-item d-flex justify-content-between">
                  <span>{a.user?.name}</span>
                  <strong>{a.resolvedCount} resolved</strong>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {tab === 'complaints' && (
        <ComplaintList complaints={complaints} emptyMessage="No complaints in the system yet." />
      )}

      {tab === 'users' && (
        <div className="table-responsive">
          <table className="table table-hover bg-white card-shadow">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>
                    <span className={`badge bg-${u.isActive ? 'success' : 'danger'}`}>
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      onClick={() => toggleUserStatus(u)}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'agents' && (
        <div className="card card-shadow p-4" style={{ maxWidth: '500px' }}>
          <h5 className="mb-3">Create New Agent</h5>
          <form onSubmit={handleCreateAgent}>
            <div className="mb-3">
              <label className="form-label">Name</label>
              <input
                type="text"
                className="form-control"
                value={agentForm.name}
                onChange={(e) => setAgentForm({ ...agentForm, name: e.target.value })}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                value={agentForm.email}
                onChange={(e) => setAgentForm({ ...agentForm, email: e.target.value })}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Temporary Password</label>
              <input
                type="password"
                className="form-control"
                value={agentForm.password}
                onChange={(e) => setAgentForm({ ...agentForm, password: e.target.value })}
                minLength={6}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Specialization (for routing)</label>
              <select
                className="form-select"
                value={agentForm.specialization}
                onChange={(e) => setAgentForm({ ...agentForm, specialization: e.target.value })}
              >
                {['BILLING', 'TECHNICAL', 'SERVICE', 'PRODUCT', 'STAFF_BEHAVIOR', 'OTHER'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c.replace('_', ' ')}
                    </option>
                  )
                )}
              </select>
            </div>
            <button type="submit" className="btn btn-primary w-100">
              Create Agent
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
