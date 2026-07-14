import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import ComplaintList from '../components/ComplaintList';
import { toast } from 'react-toastify';

const AgentDashboard = () => {
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [available, setAvailable] = useState(true);

  const loadDashboard = async () => {
    try {
      const { data } = await api.get('/agents/dashboard');
      setStats(data.stats);
      setComplaints(data.complaints);
    } catch (error) {
      toast.error('Failed to load agent dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const toggleAvailability = async () => {
    try {
      const { data } = await api.put('/agents/availability', { isAvailable: !available });
      setAvailable(data.agent.isAvailable);
      toast.success(`You are now ${data.agent.isAvailable ? 'available' : 'unavailable'} for new complaints`);
    } catch (error) {
      toast.error('Failed to update availability');
    }
  };

  if (loading) {
    return (
      <div className="page-container text-center">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>Agent Dashboard</h3>
        <button
          className={`btn btn-${available ? 'success' : 'secondary'}`}
          onClick={toggleAvailability}
        >
          {available ? 'Available' : 'Unavailable'} (toggle)
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card card-shadow p-3 text-center">
            <h6 className="text-muted">Total Assigned</h6>
            <h3>{stats.totalAssigned}</h3>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card card-shadow p-3 text-center">
            <h6 className="text-muted">Open</h6>
            <h3 className="text-secondary">{stats.open}</h3>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card card-shadow p-3 text-center">
            <h6 className="text-muted">In Progress</h6>
            <h3 className="text-warning">{stats.inProgress}</h3>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card card-shadow p-3 text-center">
            <h6 className="text-muted">Avg Rating</h6>
            <h3 className="text-success">{stats.averageRating} ★</h3>
          </div>
        </div>
      </div>

      <h5 className="mb-3">Assigned Complaints</h5>
      <ComplaintList complaints={complaints} emptyMessage="No complaints assigned to you yet." />
    </div>
  );
};

export default AgentDashboard;
