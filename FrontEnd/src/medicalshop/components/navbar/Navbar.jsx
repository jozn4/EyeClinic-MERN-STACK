import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Box,
  ThemeProvider,
  createTheme,
  Tooltip,
} from '@mui/material';
import { Menu as MenuIcon, Close as CloseIcon } from '@mui/icons-material';
import { motion } from 'framer-motion';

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
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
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
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          width: 250,
          padding: '16px',
        },
      },
    },
  },
});

// Animation variants
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6 } },
};

const hoverScale = {
  hover: { scale: 1.05, transition: { duration: 0.2 } },
};

const MedicalShopNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = () => {
    sessionStorage.clear();
    navigate('/');
  };

  const navLinks = [
    { label: 'Home', path: '/medicalshop', ariaLabel: 'navigate to medical shop home' },
    { label: 'Orders', path: '/medicalshop/orders', ariaLabel: 'navigate to orders' },
    { label: 'My Bookings', path: '/medicalshop/viewbooking', ariaLabel: 'navigate to my bookings' },
    { label: 'Medicine', path: '/medicalshop/addmedicine', ariaLabel: 'navigate to add medicine' },
    { label: 'View Medicine', path: '/medicalshop/viewmedicine', ariaLabel: 'navigate to view medicine' },
  ];

  const profileLinks = [
    { label: 'My Profile', path: '/medicalshop/myprofile', ariaLabel: 'navigate to my profile' },
    { label: 'Change Password', path: '/medicalshop/changepassword', ariaLabel: 'navigate to change password' },
  ];

  const drawerContent = (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" color="primary.main">
          ClearSight
        </Typography>
        <IconButton onClick={handleDrawerToggle} aria-label="close mobile menu">
          <CloseIcon />
        </IconButton>
      </Box>
      <List>
        {navLinks.map((link) => (
          <ListItem
            key={link.label}
            component={Link}
            to={link.path}
            onClick={handleDrawerToggle}
            sx={{
              bgcolor: location.pathname === link.path ? 'grey.100' : 'transparent',
              borderRadius: 1,
              mb: 1,
              '&:hover': { bgcolor: 'grey.100' },
            }}
            aria-label={link.ariaLabel}
          >
            <ListItemText primary={link.label} />
          </ListItem>
        ))}
        <ListItem
          onClick={handleMenuOpen}
          sx={{
            bgcolor: profileLinks.some((link) => location.pathname === link.path)
              ? 'grey.100'
              : 'transparent',
            borderRadius: 1,
            mb: 1,
            '&:hover': { bgcolor: 'grey.100' },
          }}
          aria-label="open profile menu"
        >
          <ListItemText primary="Profile" />
        </ListItem>
        <ListItem
          onClick={handleLogout}
          sx={{
            borderRadius: 1,
            mb: 1,
            '&:hover': { bgcolor: 'grey.100' },
          }}
          aria-label="logout"
        >
          <ListItemText primary="Logout" />
        </ListItem>
      </List>
    </Box>
  );

  return (
    <ThemeProvider theme={theme}>
      <motion.div initial="hidden" animate="visible" variants={fadeIn}>
        <AppBar position="static" color="primary">
          <Toolbar sx={{ justifyContent: 'space-between' }}>
            {/* Logo */}
            <motion.div variants={hoverScale} whileHover="hover">
              <Typography
                variant="h6"
                component={Link}
                to="/medicalshop"
                sx={{ color: 'primary.contrastText', textDecoration: 'none', fontWeight: 'bold' }}
                aria-label="navigate to medical shop home"
              >
                ClearSight
              </Typography>
            </motion.div>

            {/* Desktop Navigation */}
            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 2 }}>
              {navLinks.map((link) => (
                <motion.div key={link.label} variants={hoverScale} whileHover="hover">
                  <Tooltip title={link.label}>
                    <Button
                      component={Link}
                      to={link.path}
                      color="inherit"
                      sx={{
                        color:
                          location.pathname === link.path
                            ? 'secondary.main'
                            : 'primary.contrastText',
                        fontWeight: location.pathname === link.path ? 'bold' : 'medium',
                        '&:hover': {
                          bgcolor: 'primary.dark',
                        },
                      }}
                      aria-label={link.ariaLabel}
                    >
                      {link.label}
                    </Button>
                  </Tooltip>
                </motion.div>
              ))}
              <motion.div variants={hoverScale} whileHover="hover">
                <Tooltip title="Profile Options">
                  <Button
                    color="inherit"
                    onClick={handleMenuOpen}
                    sx={{
                      color: profileLinks.some((link) => location.pathname === link.path)
                        ? 'secondary.main'
                        : 'primary.contrastText',
                      fontWeight: profileLinks.some((link) => location.pathname === link.path)
                        ? 'bold'
                        : 'medium',
                      '&:hover': {
                        bgcolor: 'primary.dark',
                      },
                    }}
                    aria-controls="profile-menu"
                    aria-haspopup="true"
                    aria-label="open profile menu"
                  >
                    Profile
                  </Button>
                </Tooltip>
              </motion.div>
              <motion.div variants={hoverScale} whileHover="hover">
                <Tooltip title="Logout">
                  <Button
                    color="inherit"
                    onClick={handleLogout}
                    sx={{
                      color: 'primary.contrastText',
                      '&:hover': {
                        bgcolor: 'primary.dark',
                      },
                    }}
                    aria-label="logout"
                  >
                    Logout
                  </Button>
                </Tooltip>
              </motion.div>
            </Box>

            {/* Mobile Menu Button */}
            <IconButton
              color="inherit"
              edge="end"
              onClick={handleDrawerToggle}
              sx={{ display: { xs: 'flex', md: 'none' } }}
              aria-label="open mobile menu"
            >
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </AppBar>

        {/* Profile Dropdown Menu */}
        <Menu
          id="profile-menu"
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          {profileLinks.map((link) => (
            <MenuItem
              key={link.label}
              component={Link}
              to={link.path}
              onClick={handleMenuClose}
              sx={{
                bgcolor: location.pathname === link.path ? 'grey.100' : 'transparent',
                '&:hover': { bgcolor: 'grey.100' },
              }}
              aria-label={link.ariaLabel}
            >
              {link.label}
            </MenuItem>
          ))}
        </Menu>

        {/* Mobile Drawer */}
        <Drawer
          anchor="right"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          sx={{ display: { xs: 'block', md: 'none' } }}
        >
          {drawerContent}
        </Drawer>
      </motion.div>
    </ThemeProvider>
  );
};

export default MedicalShopNavbar;