import React from 'react';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer, Bounce } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Styles from './Sidebar.module.css';
import DashboardIcon from '@mui/icons-material/Dashboard';
import BarChartIcon from '@mui/icons-material/BarChart';
import SettingsSystemDaydreamIcon from '@mui/icons-material/SettingsSystemDaydream';
import PsychologyIcon from '@mui/icons-material/Psychology';
import SettingsApplicationsIcon from '@mui/icons-material/SettingsApplications';
import { Link, useLocation } from 'react-router-dom';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import { Card } from '@mui/material';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import PinDropOutlinedIcon from '@mui/icons-material/PinDropOutlined';
import LocalHospitalOutlinedIcon from '@mui/icons-material/LocalHospitalOutlined';
import MedicationLiquidOutlinedIcon from '@mui/icons-material/MedicationLiquidOutlined';
import DeliveryDiningOutlinedIcon from '@mui/icons-material/DeliveryDiningOutlined';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Check if current route matches the link
  const isActive = (path) => {
    return location.pathname === path;
  };

  // Logout handler
  const handleLogout = () => {
    // Clear session storage
    sessionStorage.removeItem('aid'); // Admin ID
    
    // Show toast notification
    toast.success('Logged out successfully', {
      position: 'top-right',
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: 'light',
      transition: Bounce,
    });

    // Redirect to login page after a short delay to show the toast
    setTimeout(() => {
      navigate('/'); // Adjust the path to your login route
    }, 1000);

    // Optional: Make an API call to invalidate the session (uncomment if needed)
    /*
    axios.post('http://localhost:5000/admin/logout')
      .then(() => {
        console.log('Backend session invalidated');
      })
      .catch((error) => {
        console.error('Error during logout:', error);
        toast.error('Error during logout', {
          position: 'top-right',
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          theme: 'light',
          transition: Bounce,
        });
      });
    */
  };

  return (
    <Card className={Styles.sidebar} elevation={3}>
      <ToastContainer />
      <div className={Styles.top}>
        <span className={Styles.logo}>Admin Panel</span>
      </div>
      <hr className={Styles.divider} />
      <div className={Styles.center}>
        <ul>
          <p className={Styles.title}>MAIN</p>
          <li className={`${Styles.lists} ${isActive('/admin/dashboard') ? Styles.active : ''}`}>
            <Link className={Styles.link} to="/admin/dashboard">
              <DashboardIcon className={Styles.icon} />
              <span className={Styles.spans}>Dashboard</span>
              <div className={Styles.highlight}></div>
            </Link>
          </li>

          <p className={Styles.title}>LISTS</p>
          <li className={`${Styles.lists} ${isActive('/admin/district') ? Styles.active : ''}`}>
            <Link className={Styles.link} to="/admin/district">
              <PinDropOutlinedIcon className={Styles.icon} />
              <span className={Styles.spans}>District</span>
              <div className={Styles.highlight}></div>
            </Link>
          </li>
          <li className={`${Styles.lists} ${isActive('/admin/place') ? Styles.active : ''}`}>
            <Link className={Styles.link} to="/admin/place">
              <PlaceOutlinedIcon className={Styles.icon} />
              <span className={Styles.spans}>Place</span>
              <div className={Styles.highlight}></div>
            </Link>
          </li>
          <li className={`${Styles.lists} ${isActive('/admin/department') ? Styles.active : ''}`}>
            <Link className={Styles.link} to="/admin/department">
              <BarChartIcon className={Styles.icon} />
              <span className={Styles.spans}>Department</span>
              <div className={Styles.highlight}></div>
            </Link>
          </li>

          <p className={Styles.title}>VERIFICATIONS</p>
          <li className={`${Styles.lists} ${isActive('/admin/HospitalVerification') ? Styles.active : ''}`}>
            <Link className={Styles.link} to="/admin/HospitalVerification">
              <LocalHospitalOutlinedIcon className={Styles.icon} />
              <span className={Styles.spans}>Hospital</span>
              <div className={Styles.highlight}></div>
            </Link>
          </li>
          <li className={`${Styles.lists} ${isActive('/admin/MedicalShopVerification') ? Styles.active : ''}`}>
            <Link className={Styles.link} to="/admin/MedicalShopVerification">
              <MedicationLiquidOutlinedIcon className={Styles.icon} />
              <span className={Styles.spans}>Medical Shop</span>
              <div className={Styles.highlight}></div>
            </Link>
          </li>
         

          <p className={Styles.title}>SERVICE</p>
          <li className={`${Styles.lists} ${isActive('/admin/viewcomplaints') ? Styles.active : ''}`}>
            <Link className={Styles.link} to="/admin/viewcomplaints">
              <SettingsSystemDaydreamIcon className={Styles.icon} />
              <span className={Styles.spans}>Complaints</span>
              <div className={Styles.highlight}></div>
            </Link>
          </li>
          
          

          <p className={Styles.title}>USER</p>
         
          <li className={Styles.lists} onClick={handleLogout} style={{ cursor: 'pointer' }}>
            <div className={Styles.link}>
              <LogoutIcon className={Styles.icon} />
              <span className={Styles.spans}>Logout</span>
              <div className={Styles.highlight}></div>
            </div>
          </li>
        </ul>
      </div>
      <div className={Styles.bottom}>
        <div className={Styles.themeToggle}>
          <span>Theme</span>
          <div className={Styles.colorOptions}>
            <div className={`${Styles.coloroption} ${Styles.light}`}></div>
            <div className={`${Styles.coloroption} ${Styles.dark}`}></div>
            <div className={`${Styles.coloroption} ${Styles.purple}`}></div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default Sidebar;