import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AdminRoutes from '../routes/AdminRoutes';
import Styles from './App.module.css';
import Sidebar from './components/sidebar/Sidebar';
import Navbar from './components/navbar/Navbar';

// Session validation function using sessionStorage
const isAuthenticated = () => {
  // Check if a session identifier exists in sessionStorage
  return !!sessionStorage.getItem('aid');
};

const Admin = () => {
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
    <div className={Styles.home}>
      <Sidebar />
      <div className={Styles.homecontainer}>
        <Navbar />
        <div>
          <AdminRoutes />
        </div>
      </div>
    </div>
  );
};

export default Admin;