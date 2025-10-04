import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Box,
  Tooltip,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import { Menu as MenuIcon, Logout as LogoutIcon } from '@mui/icons-material';
import { motion } from 'framer-motion';
import 'react-toastify/dist/ReactToastify.css';

// Define the theme to match LandingPage and other components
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
          borderRadius: 0,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 16px',
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 8,
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        },
      },
    },
  },
});

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: -10 },
  visible: { opacity: 1, y: 0 },
};

const DeliveryBoyNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [anchorElProfile, setAnchorElProfile] = useState(null);
  const [anchorElMobile, setAnchorElMobile] = useState(null);
  const isAuthenticated = !!sessionStorage.getItem('did'); // Assuming 'did' for delivery boy ID

  const notify = (message, type = 'info') => {
    toast(message, {
      type,
      position: 'top-right',
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: 'light',
      transition: Bounce,
    });
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorElProfile(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorElProfile(null);
  };

  const handleMobileMenuOpen = (event) => {
    setAnchorElMobile(event.currentTarget);
  };

  const handleMobileMenuClose = () => {
    setAnchorElMobile(null);
  };

  const handleLogout = () => {
    notify('Are you sure you want to log out?', {
      type: 'warning',
      autoClose: false,
      closeOnClick: false,
      onClick: () => {
        sessionStorage.removeItem('did');
        notify('Logged out successfully!', 'success');
        navigate('/login');
      },
      closeButton: true,
      onClose: () => {},
    });
  };

  const navLinks = [
    { to: '/delivary', label: 'Home', ariaLabel: 'navigate to delivery home' },
    { to: '/delivary/viewbooking', label: 'View Bookings', ariaLabel: 'navigate to view bookings' },
    { to: '/delivary/mybooking', label: 'My Items', ariaLabel: 'navigate to my items' },
  ];

  const profileLinks = [
    { to: '/delivary/myprofile', label: 'My Profile', ariaLabel: 'navigate to my profile' },
    // { to: '/delivary/editprofile', label: 'Edit Profile', ariaLabel: 'navigate to edit profile' },
    {
      to: '/delivary/changepassword',
      label: 'Change Password',
      ariaLabel: 'navigate to change password',
    },
  ];

  return (
    <ThemeProvider theme={theme}>
      <ToastContainer />
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        transition={{ duration: 0.6 }}
      >
        <AppBar position="static" color="primary">
          <Toolbar sx={{ justifyContent: 'space-between' }}>
            {/* Logo */}
            <Typography
              variant="h6"
              component={Link}
              to="/delivary"
              sx={{
                color: 'primary.contrastText',
                textDecoration: 'none',
                fontWeight: 'bold',
              }}
              aria-label="navigate to ClearSight home"
            >
              ClearSight
            </Typography>

            {/* Desktop Navigation */}
            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 2 }}>
              {navLinks.map((link) => (
                <Tooltip key={link.label} title={link.label}>
                  <Button
                    component={Link}
                    to={link.to}
                    color="inherit"
                    sx={{
                      color:
                        location.pathname === link.to
                          ? 'secondary.main'
                          : 'primary.contrastText',
                      fontWeight: location.pathname === link.to ? 'bold' : 'medium',
                      '&:hover': {
                        color: 'secondary.light',
                      },
                    }}
                    aria-label={link.ariaLabel}
                    aria-current={location.pathname === link.to ? 'page' : undefined}
                  >
                    {link.label}
                  </Button>
                </Tooltip>
              ))}
              <Tooltip title="Profile Options">
                <Button
                  color="inherit"
                  onClick={handleProfileMenuOpen}
                  sx={{
                    color: location.pathname.startsWith('/myprofile')
                      ? 'secondary.main'
                      : 'primary.contrastText',
                    fontWeight: location.pathname.startsWith('/myprofile') ? 'bold' : 'medium',
                    '&:hover': {
                      color: 'secondary.light',
                    },
                  }}
                  aria-controls={anchorElProfile ? 'profile-menu' : undefined}
                  aria-haspopup="true"
                  aria-label="open profile menu"
                >
                  Profile
                </Button>
              </Tooltip>
              <Menu
                id="profile-menu"
                anchorEl={anchorElProfile}
                open={Boolean(anchorElProfile)}
                onClose={handleProfileMenuClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              >
                {profileLinks.map((link) => (
                  <MenuItem
                    key={link.label}
                    component={Link}
                    to={link.to}
                    onClick={handleProfileMenuClose}
                    sx={{
                      color: location.pathname === link.to ? 'secondary.main' : 'text.primary',
                      fontWeight: location.pathname === link.to ? 'bold' : 'medium',
                    }}
                    aria-label={link.ariaLabel}
                  >
                    {link.label}
                  </MenuItem>
                ))}
              </Menu>
              {isAuthenticated ? (
                <Tooltip title="Log Out">
                  <Button
                    color="inherit"
                    onClick={handleLogout}
                    startIcon={<LogoutIcon />}
                    sx={{
                      color: 'primary.contrastText',
                      '&:hover': {
                        color: 'secondary.light',
                      },
                    }}
                    aria-label="log out"
                  >
                    Log Out
                  </Button>
                </Tooltip>
              ) : (
                <Tooltip title="Log In">
                  <Button
                    component={Link}
                    to="/login"
                    color="inherit"
                    sx={{
                      color: 'primary.contrastText',
                      '&:hover': {
                        color: 'secondary.light',
                      },
                    }}
                    aria-label="navigate to login"
                  >
                    Log In
                  </Button>
                </Tooltip>
              )}
            </Box>

            {/* Mobile Navigation */}
            <Box sx={{ display: { xs: 'flex', md: 'none' } }}>
              <Tooltip title="Open Menu">
                <IconButton
                  color="inherit"
                  onClick={handleMobileMenuOpen}
                  aria-label="open mobile menu"
                  aria-controls={anchorElMobile ? 'mobile-menu' : undefined}
                  aria-haspopup="true"
                >
                  <MenuIcon />
                </IconButton>
              </Tooltip>
              <Menu
                id="mobile-menu"
                anchorEl={anchorElMobile}
                open={Boolean(anchorElMobile)}
                onClose={handleMobileMenuClose}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              >
                {navLinks.map((link) => (
                  <MenuItem
                    key={link.label}
                    component={Link}
                    to={link.to}
                    onClick={handleMobileMenuClose}
                    sx={{
                      color: location.pathname === link.to ? 'secondary.main' : 'text.primary',
                      fontWeight: location.pathname === link.to ? 'bold' : 'medium',
                    }}
                    aria-label={link.ariaLabel}
                  >
                    {link.label}
                  </MenuItem>
                ))}
                <MenuItem
                  onClick={handleProfileMenuOpen}
                  sx={{
                    color: location.pathname.startsWith('/myprofile')
                      ? 'secondary.main'
                      : 'text.primary',
                    fontWeight: location.pathname.startsWith('/myprofile') ? 'bold' : 'medium',
                  }}
                  aria-label="open profile submenu"
                >
                  Profile
                </MenuItem>
                {profileLinks.map((link) => (
                  <MenuItem
                    key={link.label}
                    component={Link}
                    to={link.to}
                    onClick={handleMobileMenuClose}
                    sx={{
                      color: location.pathname === link.to ? 'secondary.main' : 'text.primary',
                      fontWeight: location.pathname === link.to ? 'bold' : 'medium',
                      pl: 4, // Indent submenu items
                    }}
                    aria-label={link.ariaLabel}
                  >
                    {link.label}
                  </MenuItem>
                ))}
                {isAuthenticated ? (
                  <MenuItem
                    onClick={() => {
                      handleMobileMenuClose();
                      handleLogout();
                    }}
                    sx={{ color: 'text.primary' }}
                    aria-label="log out"
                  >
                    Log Out
                  </MenuItem>
                ) : (
                  <MenuItem
                    component={Link}
                    to="/login"
                    onClick={handleMobileMenuClose}
                    sx={{ color: 'text.primary' }}
                    aria-label="navigate to login"
                  >
                    Log In
                  </MenuItem>
                )}
              </Menu>
            </Box>
          </Toolbar>
        </AppBar>
      </motion.div>
    </ThemeProvider>
  );
};

export default DeliveryBoyNavbar;