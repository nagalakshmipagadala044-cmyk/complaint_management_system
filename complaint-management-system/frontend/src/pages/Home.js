import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div>
      <div className="hero-section text-center mb-5">
        <h1 className="display-5 fw-bold">Online Complaint Registration & Management System</h1>
        <p className="lead mt-3">
          Register, track, and resolve complaints efficiently — with real-time updates,
          intelligent routing, and transparent communication between users, agents, and admins.
        </p>
        {!user && (
          <div className="mt-4">
            <Link to="/register" className="btn btn-light btn-lg me-2">
              Get Started
            </Link>
            <Link to="/login" className="btn btn-outline-light btn-lg">
              Login
            </Link>
          </div>
        )}
      </div>

      <div className="page-container">
        <div className="row g-4">
          <div className="col-md-4">
            <div className="card card-shadow h-100 p-4 text-center">
              <h5>📝 Easy Registration</h5>
              <p className="text-muted">
                Submit complaints in seconds with category tagging, priority levels, and
                attachments.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card card-shadow h-100 p-4 text-center">
              <h5>📍 Real-Time Tracking</h5>
              <p className="text-muted">
                Track complaint status live and chat directly with your assigned agent.
              </p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card card-shadow h-100 p-4 text-center">
              <h5>📊 Smart Analytics</h5>
              <p className="text-muted">
                Admins get performance insights, resolution times, and agent ratings at a glance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
