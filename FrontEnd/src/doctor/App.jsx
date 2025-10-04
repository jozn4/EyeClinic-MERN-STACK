import React, { useEffect } from 'react'
import DoctorRoutes from '../routes/DoctorRoutes'
import Navbar from './components/navbar/Navbar'
import { useLocation, useNavigate } from 'react-router'

// Session validation function using sessionStorage
const isAuthenticated = () => {
  // Check if a session identifier exists in sessionStorage
  return !!sessionStorage.getItem('did');
};

const Doctor = () => {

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
      <div><Navbar pathname={pathname}/></div>
        <div><DoctorRoutes/></div>
        

        </div>
  )
}

export default Doctor