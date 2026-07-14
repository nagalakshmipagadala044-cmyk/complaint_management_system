import React, { useEffect, useState } from 'react';
import { useComplaints } from '../context/ComplaintContext';
import { useAuth } from '../context/AuthContext';
import ComplaintForm from '../components/ComplaintForm';
import ComplaintList from '../components/ComplaintList';

const Dashboard = () => {
  const { user } = useAuth();
  const { complaints, fetchComplaints, loading } = useComplaints();
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const stats = {
    total: complaints.length,
    open: complaints.filter((c) => ['OPEN', 'ASSIGNED', 'IN_PROGRESS'].includes(c.status)).length,
    resolved: complaints.filter((c) => ['RESOLVED', 'CLOSED'].includes(c.status)).length,
  };

  return (
    <div className="page-container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3>Welcome, {user?.name}</h3>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Close Form' : '+ New Complaint'}
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card card-shadow p-3 text-center">
            <h6 className="text-muted">Total Complaints</h6>
            <h3>{stats.total}</h3>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card card-shadow p-3 text-center">
            <h6 className="text-muted">Open / In Progress</h6>
            <h3 className="text-warning">{stats.open}</h3>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card card-shadow p-3 text-center">
            <h6 className="text-muted">Resolved</h6>
            <h3 className="text-success">{stats.resolved}</h3>
          </div>
        </div>
      </div>

      {showForm && <ComplaintForm onCreated={() => setShowForm(false)} />}

      <h5 className="mb-3">My Complaints</h5>
      {loading ? (
        <div className="spinner-border text-primary" role="status" />
      ) : (
        <ComplaintList complaints={complaints} emptyMessage="You haven't submitted any complaints yet." />
      )}
    </div>
  );
};

export default Dashboard;
