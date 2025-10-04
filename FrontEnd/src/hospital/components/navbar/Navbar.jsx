import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Stack,
  Button,
  Menu,
  MenuItem,
  IconButton,
  useMediaQuery,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Avatar,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import LogoutIcon from '@mui/icons-material/Logout';
import { ToastContainer, toast, Bounce } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Create theme to match Login, LandingPage, and other components
const theme = createTheme({
  palette: {
    primary: {
      main: '#4a6fa5',
      light: '#7a9cc6',
      dark: '#2c4a7a',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#50c9ba',
      light: '#82f7e9',
      dark: '#00978a',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f5f8fa',
      paper: '#ffffff',
    },
    text: {
      primary: '#2d3748',
      secondary: '#718096',
    },
    grey: {
      100: '#f7fafc',
      200: '#edf2f7',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h6: {
      fontWeight: 700,
      letterSpacing: '-0.5px',
    },
    button: {
      fontWeight: 600,
      textTransform: 'none',
      letterSpacing: '0.5px',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(to right, #4a6fa5, #2c4a7a)',
          boxShadow: '0 4px 6px rgba(74, 111, 165, 0.1)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '6px 16px',
          '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
          },
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 8,
          border: '1px solid #e2e8f0',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.05)',
          backgroundColor: 'background.paper',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          color: 'text.primary',
          '&:hover': {
            backgroundColor: 'grey.100',
            color: 'primary.main',
          },
        },
      },
    },
  },
});

const HospitalNavbar = ({ pathname }) => {
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const [profileMenuAnchor, setProfileMenuAnchor] = useState(null);
  const [doctorsMenuAnchor, setDoctorsMenuAnchor] = useState(null);
  const [appointmentsMenuAnchor, setAppointmentsMenuAnchor] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: 'Home', path: '../hospital' },
    { label: 'Department', path: '/hospital/department' },
    { label: 'Slot', path: '/hospital/slot' },
  ];

  const profileItems = [
    { label: 'My Profile', path: '/hospital/myprofile' },
    { label: 'Change Password', path: '/hospital/changepassword' },
    { label: 'Logout', action: 'logout' }, // Added logout option
  ];

  const doctorsItems = [
    { label: 'Doctor Registration', path: '/hospital/doctorregistrtion' },
    { label: 'View Doctors', path: '/hospital/viewdoctors' },
  ];

  const appointmentsItems = [
    { label: 'Consultation', path: '/hospital/Viewappointment' },
    { label: 'Home Doctor Visit', path: '/hospital/ViewHomeConsultAppo' },
  ];

  const handleProfileMenuOpen = (event) => {
    setProfileMenuAnchor(event.currentTarget);
  };

  const handleDoctorsMenuOpen = (event) => {
    setDoctorsMenuAnchor(event.currentTarget);
  };

  const handleAppointmentsMenuOpen = (event) => {
    setAppointmentsMenuAnchor(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setProfileMenuAnchor(null);
  };

  const handleDoctorsMenuClose = () => {
    setDoctorsMenuAnchor(null);
  };

  const handleAppointmentsMenuClose = () => {
    setAppointmentsMenuAnchor(null);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleLogout = () => {
    // Clear session storage
    sessionStorage.removeItem('hid'); // Hospital ID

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

    // Redirect to login page after a short delay
    setTimeout(() => {
      navigate('/'); // Adjust to your login route
    }, 1000);

    // Optional: Backend logout API call (uncomment if needed)
    /*
    axios.post('http://localhost:5000/hospital/logout')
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
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static" elevation={0}>
        <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 2, md: 6 } }}>
          {/* Logo/Brand */}
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Avatar
              sx={{
                bgcolor: 'secondary.main',
                color: 'secondary.contrastText',
                mr: 1,
                width: 40,
                height: 40,
              }}
            >
              <VisibilityIcon />
            </Avatar>
            <Typography
              variant="h6"
              sx={{ color: 'primary.contrastText', fontWeight: 700 }}
            >
              ClearSight
            </Typography>
          </Box>

          {/* Desktop Navigation */}
          {!isMobile ? (
            <Stack direction="row" spacing={2} alignItems="center">
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  component={Link}
                  to={item.path}
                  sx={{
                    color: 'primary.contrastText',
                    fontSize: '1rem',
                    '&:hover': {
                      color: 'secondary.main',
                    },
                  }}
                >
                  {item.label}
                </Button>
              ))}
              {/* Profile Dropdown */}
              <Button
                onClick={handleProfileMenuOpen}
                sx={{
                  color: 'primary.contrastText',
                  fontSize: '1rem',
                  '&:hover': {
                    color: 'secondary.main',
                  },
                }}
                endIcon={<ArrowDropDownIcon />}
              >
                Profile
              </Button>
              <Menu
                anchorEl={profileMenuAnchor}
                open={Boolean(profileMenuAnchor)}
                onClose={handleProfileMenuClose}
                sx={{ mt: 1 }}
              >
                {profileItems.map((item) => (
                  <MenuItem
                    key={item.path || item.label}
                    component={item.path ? Link : 'div'}
                    to={item.path}
                    onClick={() => {
                      if (item.action === 'logout') {
                        handleLogout();
                      }
                      handleProfileMenuClose();
                    }}
                  >
                    {item.label === 'Logout' ? (
                      <Stack direction="row" alignItems="center" spacing={1}>
                        <LogoutIcon fontSize="small" />
                        <Typography>{item.label}</Typography>
                      </Stack>
                    ) : (
                      item.label
                    )}
                  </MenuItem>
                ))}
              </Menu>
              {/* Doctors Dropdown */}
              <Button
                onClick={handleDoctorsMenuOpen}
                sx={{
                  color: 'primary.contrastText',
                  fontSize: '1rem',
                  '&:hover': {
                    color: 'secondary.main',
                  },
                }}
                endIcon={<ArrowDropDownIcon />}
              >
                Doctors
              </Button>
              <Menu
                anchorEl={doctorsMenuAnchor}
                open={Boolean(doctorsMenuAnchor)}
                onClose={handleDoctorsMenuClose}
                sx={{ mt: 1 }}
              >
                {doctorsItems.map((item) => (
                  <MenuItem
                    key={item.path}
                    component={Link}
                    to={item.path}
                    onClick={handleDoctorsMenuClose}
                  >
                    {item.label}
                  </MenuItem>
                ))}
              </Menu>
              {/* Appointments Dropdown */}
              <Button
                onClick={handleAppointmentsMenuOpen}
                sx={{
                  color: 'primary.contrastText',
                  fontSize: '1rem',
                  '&:hover': {
                    color: 'secondary.main',
                  },
                }}
                endIcon={<ArrowDropDownIcon />}
              >
                Appointments
              </Button>
              <Menu
                anchorEl={appointmentsMenuAnchor}
                open={Boolean(appointmentsMenuAnchor)}
                onClose={handleAppointmentsMenuClose}
                sx={{ mt: 1 }}
              >
                {appointmentsItems.map((item) => (
                  <MenuItem
                    key={item.path}
                    component={Link}
                    to={item.path}
                    onClick={handleAppointmentsMenuClose}
                  >
                    {item.label}
                  </MenuItem>
                ))}
              </Menu>
            </Stack>
          ) : (
            /* Mobile Navigation */
            <>
              <IconButton
                edge="end"
                color="inherit"
                aria-label="menu"
                onClick={toggleMobileMenu}
                sx={{ ml: 'auto' }}
              >
                <MenuIcon fontSize="large" />
              </IconButton>
              <Menu
                open={mobileMenuOpen}
                onClose={toggleMobileMenu}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                sx={{
                  '& .MuiPaper-root': {
                    width: '60%',
                    minWidth: 200,
                    mt: 6,
                  },
                }}
              >
                {navItems.map((item) => (
                  <MenuItem
                    key={item.path}
                    component={Link}
                    to={item.path}
                    onClick={toggleMobileMenu}
                  >
                    {item.label}
                  </MenuItem>
                ))}
                <MenuItem onClick={handleProfileMenuOpen}>
                  Profile
                </MenuItem>
                <Menu
                  anchorEl={profileMenuAnchor}
                  open={Boolean(profileMenuAnchor)}
                  onClose={handleProfileMenuClose}
                  sx={{
                    '& .MuiPaper-root': {
                      ml: 2,
                    },
                  }}
                >
                  {profileItems.map((item) => (
                    <MenuItem
                      key={item.path || item.label}
                      component={item.path ? Link : 'div'}
                      to={item.path}
                      onClick={() => {
                        if (item.action === 'logout') {
                          handleLogout();
                        }
                        handleProfileMenuClose();
                        toggleMobileMenu();
                      }}
                    >
                      {item.label === 'Logout' ? (
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <LogoutIcon fontSize="small" />
                          <Typography>{item.label}</Typography>
                        </Stack>
                      ) : (
                        item.label
                      )}
                    </MenuItem>
                  ))}
                </Menu>
                <MenuItem onClick={handleDoctorsMenuOpen}>
                  Doctors
                </MenuItem>
                <Menu
                  anchorEl={doctorsMenuAnchor}
                  open={Boolean(doctorsMenuAnchor)}
                  onClose={handleDoctorsMenuClose}
                  sx={{
                    '& .MuiPaper-root': {
                      ml: 2,
                    },
                  }}
                >
                  {doctorsItems.map((item) => (
                    <MenuItem
                      key={item.path}
                      component={Link}
                      to={item.path}
                      onClick={() => {
                        handleDoctorsMenuClose();
                        toggleMobileMenu();
                      }}
                    >
                      {item.label}
                    </MenuItem>
                  ))}
                </Menu>
                <MenuItem onClick={handleAppointmentsMenuOpen}>
                  Appointments
                </MenuItem>
                <Menu
                  anchorEl={appointmentsMenuAnchor}
                  open={Boolean(appointmentsMenuAnchor)}
                  onClose={handleAppointmentsMenuClose}
                  sx={{
                    '& .MuiPaper-root': {
                      ml: 2,
                    },
                  }}
                >
                  {appointmentsItems.map((item) => (
                    <MenuItem
                      key={item.path}
                      component={Link}
                      to={item.path}
                      onClick={() => {
                        handleAppointmentsMenuClose();
                        toggleMobileMenu();
                      }}
                    >
                      {item.label}
                    </MenuItem>
                  ))}
                </Menu>
              </Menu>
            </>
          )}
        </Toolbar>
      </AppBar>
      <ToastContainer />
    </ThemeProvider>
  );
};

export default HospitalNavbar;