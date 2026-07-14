import React from 'react';
import { Link } from 'react-router-dom';

const statusColors = {
  OPEN: 'secondary',
  ASSIGNED: 'info',
  IN_PROGRESS: 'warning',
  RESOLVED: 'success',
  CLOSED: 'dark',
  REOPENED: 'danger',
};

const ComplaintList = ({ complaints, emptyMessage }) => {
  if (!complaints || complaints.length === 0) {
    return <p className="text-muted">{emptyMessage || 'No complaints found.'}</p>;
  }

  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle bg-white card-shadow">
        <thead className="table-light">
          <tr>
            <th>Title</th>
            <th>Category</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Created</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {complaints.map((c) => (
            <tr key={c._id}>
              <td>{c.title}</td>
              <td>{c.category.replace('_', ' ')}</td>
              <td>{c.priority}</td>
              <td>
                <span className={`badge bg-${statusColors[c.status] || 'secondary'} status-badge`}>
                  {c.status.replace('_', ' ')}
                </span>
              </td>
              <td>{new Date(c.createdAt).toLocaleDateString()}</td>
              <td>
                <Link to={`/complaints/${c._id}`} className="btn btn-sm btn-outline-primary">
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ComplaintList;
