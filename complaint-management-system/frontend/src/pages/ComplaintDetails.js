import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useComplaints } from '../context/ComplaintContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const statusOptions = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REOPENED'];

const ComplaintDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { getComplaintById, sendMessage, updateStatus } = useComplaints();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [resolutionNote, setResolutionNote] = useState('');
  const chatEndRef = useRef(null);

  const loadComplaint = useCallback(async () => {
    try {
      const data = await getComplaintById(id);
      setComplaint(data);
      setNewStatus(data.status);
    } catch (error) {
      toast.error('Failed to load complaint');
      navigate(-1);
    }
  }, [id, getComplaintById, navigate]);

  useEffect(() => {
    loadComplaint();
    // Poll every 8s for near real-time updates to messages/status
    const interval = setInterval(loadComplaint, 8000);
    return () => clearInterval(interval);
  }, [loadComplaint]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [complaint?.messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    try {
      await sendMessage(id, messageText);
      setMessageText('');
      loadComplaint();
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    try {
      const updated = await updateStatus(id, newStatus, resolutionNote);
      setComplaint((prev) => ({ ...prev, ...updated }));
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  if (!complaint) {
    return (
      <div className="page-container text-center">
        <div className="spinner-border text-primary" role="status" />
      </div>
    );
  }

  const canManageStatus = user.role === 'AGENT' || user.role === 'ADMIN';

  return (
    <div className="page-container">
      <button className="btn btn-link mb-3 ps-0" onClick={() => navigate(-1)}>
        &larr; Back
      </button>

      <div className="card card-shadow p-4 mb-4">
        <div className="d-flex justify-content-between align-items-start flex-wrap">
          <div>
            <h4>{complaint.title}</h4>
            <p className="text-muted mb-1">
              Category: {complaint.category.replace('_', ' ')} | Priority: {complaint.priority}
            </p>
            <span className="badge bg-info status-badge">{complaint.status.replace('_', ' ')}</span>
          </div>
        </div>
        <hr />
        <p>{complaint.description}</p>
        <p className="text-muted small mb-0">
          Submitted by {complaint.user?.name} on {new Date(complaint.createdAt).toLocaleString()}
        </p>
        {complaint.agent && (
          <p className="text-muted small">Assigned Agent: {complaint.agent.name}</p>
        )}
      </div>

      {canManageStatus && (
        <div className="card card-shadow p-4 mb-4">
          <h6>Update Status</h6>
          <form onSubmit={handleStatusUpdate} className="row g-2 align-items-end">
            <div className="col-md-4">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
              >
                {statusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label">Resolution Note</label>
              <input
                type="text"
                className="form-control"
                value={resolutionNote}
                onChange={(e) => setResolutionNote(e.target.value)}
                placeholder="Optional note"
              />
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-primary w-100">
                Update
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card card-shadow p-4">
        <h6 className="mb-3">Conversation</h6>
        <div className="chat-window mb-3">
          {complaint.messages.length === 0 && (
            <p className="text-muted text-center">No messages yet. Start the conversation.</p>
          )}
          {complaint.messages.map((m) => (
            <div key={m._id} className="mb-2">
              <div className={`chat-bubble ${m.sender?._id === user.id ? 'mine' : 'theirs'}`}>
                {m.text}
              </div>
              <div className="small text-muted">
                {m.senderRole} • {new Date(m.createdAt).toLocaleTimeString()}
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
        <form onSubmit={handleSendMessage} className="d-flex gap-2">
          <input
            type="text"
            className="form-control"
            placeholder="Type a message..."
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Send
          </button>
        </form>
      </div>

      {user.role === 'USER' && ['RESOLVED', 'CLOSED'].includes(complaint.status) && (
        <div className="text-center mt-4">
          <button className="btn btn-outline-success" onClick={() => navigate(`/feedback/${complaint._id}`)}>
            Leave Feedback
          </button>
        </div>
      )}
    </div>
  );
};

export default ComplaintDetails;
