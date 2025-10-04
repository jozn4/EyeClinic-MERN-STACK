import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import HospitalRoutes from '../routes/HospitalRoutes';
import Navbar from './components/navbar/Navbar';

// Session validation function using sessionStorage
const isAuthenticated = () => {
  // Check if a session identifier exists in sessionStorage
  return !!sessionStorage.getItem('hid'); // Adjust 'sessionId' based on your session key
};

const Hospital = () => {
  let { pathname } = useLocation();
  const navigate = useNavigate();

  // Check session on component mount
  useEffect(() => {
    if (!isAuthenticated()) {
      // Redirect to login page if not authenticated
      navigate('/', { replace: true });
    }
  }, [navigate]);

  // Render only if authenticated
  if (!isAuthenticated()) {
    return null; // Prevent rendering until redirect
  }

  return (
    <div>
      <div>
        <Navbar pathname={pathname} />
      </div>
      <div>
        <HospitalRoutes />
      </div>
    </div>
  );
};

export default Hospital;