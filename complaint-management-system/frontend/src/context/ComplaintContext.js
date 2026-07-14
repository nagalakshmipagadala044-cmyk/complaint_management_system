import React, { createContext, useContext, useState, useCallback } from 'react';
import api from '../api/axios';
import { toast } from 'react-toastify';

const ComplaintContext = createContext();

export const useComplaints = () => useContext(ComplaintContext);

export const ComplaintProvider = ({ children }) => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchComplaints = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get('/complaints', { params });
      setComplaints(data.complaints);
      return data.complaints;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load complaints');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const createComplaint = async (payload) => {
    const { data } = await api.post('/complaints', payload);
    toast.success('Complaint submitted successfully');
    setComplaints((prev) => [data.complaint, ...prev]);
    return data.complaint;
  };

  const getComplaintById = async (id) => {
    const { data } = await api.get(`/complaints/${id}`);
    return data.complaint;
  };

  const updateStatus = async (id, status, resolutionNote) => {
    const { data } = await api.put(`/complaints/${id}/status`, { status, resolutionNote });
    toast.success('Complaint status updated');
    return data.complaint;
  };

  const sendMessage = async (id, text) => {
    const { data } = await api.post(`/complaints/${id}/messages`, { text });
    return data.messages;
  };

  return (
    <ComplaintContext.Provider
      value={{
        complaints,
        loading,
        fetchComplaints,
        createComplaint,
        getComplaintById,
        updateStatus,
        sendMessage,
      }}
    >
      {children}
    </ComplaintContext.Provider>
  );
};
