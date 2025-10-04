import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Styles from './Navbar.module.css';
import { Button, Card } from '@mui/material';
import {
  Home,
  Person,
  LocalHospital,
  Description,
  Folder,
  Feedback,
  Event,
  ExitToApp,
  ArrowDropDown,
  ArrowDropUp,
  Lock,
  MedicalServices,
  Home as HomeIcon
} from '@mui/icons-material';

const Navbar = ({ pathname }) => {
  const [activeDropdown, setActiveDropdown] = useState(null);
  const navigate = useNavigate();

  const toggleDropdown = (menu) => {
    setActiveDropdown(activeDropdown === menu ? null : menu);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('uid'); // Remove user session
    navigate('/', { replace: true }); // Redirect to root
  };

  return (
    <Card className={Styles.card} elevation={3}>
      <div className={Styles.container}>
        <div className={Styles.logo}>
          <MedicalServices className={Styles.logoIcon} />
          ClearSight
        </div>
        <ul className={Styles.navLinks}>
          <li>
            <Link to={'/User'} className={`${Styles.link} ${pathname === "/User" ? Styles.active : ''}`}>
              <Home className={Styles.icon} />
              <span>Home</span>
            </Link>
          </li>
          
          {/* Profile Dropdown */}
          <li 
            className={`${Styles.dropdown} ${activeDropdown === 'profile' ? Styles.open : ''}`}
            onMouseEnter={() => toggleDropdown('profile')}
            onMouseLeave={() => toggleDropdown('profile')}
          >
            <span className={Styles.link}>
              <Person className={Styles.icon} />
              <span>Profile</span>
              {activeDropdown === 'profile' ? <ArrowDropUp /> : <ArrowDropDown />}
            </span>
            <div className={Styles.dropdownMenu}>
              <ul>
                <li>
                  <Link to={'/User/myprofile'} className={Styles.dropdownLink}>
                    <Person className={Styles.dropdownIcon} />
                    <span>My Profile</span>
                  </Link>
                </li>
                <li>
                  <Link to={'/User/changepassword'} className={Styles.dropdownLink}>
                    <Lock className={Styles.dropdownIcon} />
                    <span>Change Password</span>
                  </Link>
                </li>
                <li>
                  <span 
                    className={Styles.dropdownLink} 
                    onClick={handleLogout}
                    style={{ cursor: 'pointer' }}
                  >
                    <ExitToApp className={Styles.dropdownIcon} />
                    <span>Logout</span>
                  </span>
                </li>
              </ul>
            </div>
          </li>

          <li>
            <Link to={'/User/hospital'} className={`${Styles.link} ${pathname === "/User/hospital" ? Styles.active : ''}`}>
              <LocalHospital className={Styles.icon} />
              <span>Hospitals</span>
            </Link>
          </li>

          <li>
            <Link to={'/User/prescription'} className={`${Styles.link} ${pathname === "/User/prescription" ? Styles.active : ''}`}>
              <Description className={Styles.icon} />
              <span>Prescription</span>
            </Link>
          </li>

          {/* Reports Dropdown */}
          <li 
            className={`${Styles.dropdown} ${activeDropdown === 'reports' ? Styles.open : ''}`}
            onMouseEnter={() => toggleDropdown('reports')}
            onMouseLeave={() => toggleDropdown('reports')}
          >
            <span className={Styles.link}>
              <Folder className={Styles.icon} />
              <span>Reports</span>
              {activeDropdown === 'reports' ? <ArrowDropUp /> : <ArrowDropDown />}
            </span>
            <div className={Styles.dropdownMenu}>
              <ul>
                <li>
                  <Link to={'/User/addreports'} className={Styles.dropdownLink}>
                    <Description className={Styles.dropdownIcon} />
                    <span>Add reports</span>
                  </Link>
                </li>
                <li>
                  <Link to={'/User/viewreports'} className={Styles.dropdownLink}>
                    <Folder className={Styles.dropdownIcon} />
                    <span>View reports</span>
                  </Link>
                </li>
              </ul>
            </div>
          </li>

          <li>
            <Link to={'/User/complaint'} className={`${Styles.link} ${pathname === "/User/complaint" ? Styles.active : ''}`}>
              <Feedback className={Styles.icon} />
              <span>Complaint</span>
            </Link>
          </li>

          <li>
            <Link to={'/User/booking'} className={`${Styles.link} ${pathname === "/User/booking" ? Styles.active : ''}`}>
              <Event className={Styles.icon} />
              <span>View Booking</span>
            </Link>
          </li>

          {/* Appointments Dropdown */}
          <li 
            className={`${Styles.dropdown} ${activeDropdown === 'appointments' ? Styles.open : ''}`}
            onMouseEnter={() => toggleDropdown('appointments')}
            onMouseLeave={() => toggleDropdown('appointments')}
          >
            <span className={Styles.link}>
              <Event className={Styles.icon} />
              <span>Appointments</span>
              {activeDropdown === 'appointments' ? <ArrowDropUp /> : <ArrowDropDown />}
            </span>
            <div className={Styles.dropdownMenu}>
              <ul>
                <li>
                  <Link to={'/User/Viewdoctorappointment/'} className={Styles.dropdownLink}>
                    <Person className={Styles.dropdownIcon} />
                    <span>Doctor</span>
                  </Link>
                </li>
                <li>
                  <Link to={'/user/ViewhomeconsultAppo'} className={Styles.dropdownLink}>
                    <HomeIcon className={Styles.dropdownIcon} />
                    <span>Home Visit</span>
                  </Link>
                </li>
              </ul>
            </div>
          </li>
        </ul>
      </div>
    </Card>
  );
};

export default Navbar;