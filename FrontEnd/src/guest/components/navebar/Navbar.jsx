import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  AppBar,
  Toolbar,
  Typography,
  Button,
  Menu,
  MenuItem,
  Box,
  IconButton,
  useMediaQuery,
  ThemeProvider,
  createTheme,
  CssBaseline,
  Avatar
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import VisibilityIcon from '@mui/icons-material/Visibility';

// Create custom theme to match Login and LandingPage
const theme = createTheme({
  palette: {
    primary: {
      main: '#4a6fa5',
      light: '#7a9cc6',
      dark: '#2c4a7a',
      contrastText: '#ffffff'
    },
    secondary: {
      main: '#50c9ba',
      light: '#82f7e9',
      dark: '#00978a',
      contrastText: '#ffffff'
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
    }
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h6: {
      fontWeight: 700,
      letterSpacing: '-0.5px'
    },
    button: {
      fontWeight: 600,
      textTransform: 'none',
      letterSpacing: '0.5px'
    }
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(to right, #4a6fa5, #2c4a7a)',
          padding: '0.5rem 0',
          boxShadow: '0 4px 6px rgba(74, 111, 165, 0.1)'
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '10px 20px'
        }
      }
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 8,
          border: '1px solid #e2e8f0',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.05)'
        }
      }
    }
  }
});

const Navbar = () => {
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [registerMenuAnchor, setRegisterMenuAnchor] = useState(null);

  // Valid application routes
  const navItems = [
    { path: '../landing', label: 'Home' },
    { path: 'about', label: 'About' },
    { path: '../login', label: 'Login' }
  ];

  // Nested Register links
  const registerItems = [
    { path: '../UserRegistration', label: 'User' },
    { path: '../HospitalRegistration', label: 'Hospital' },
    { path: '../MedicalShopeRegistration', label: 'Medical Shop' }
   
  ];

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const handleRegisterMenuOpen = (event) => {
    setRegisterMenuAnchor(event.currentTarget);
  };

  const handleRegisterMenuClose = () => {
    setRegisterMenuAnchor(null);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static" elevation={0}>
        <Toolbar sx={{ 
          display: 'flex',
          justifyContent: 'space-between',
          maxWidth: 'xl',
          margin: '0 auto',
          width: '100%',
          px: { xs: 2, md: 6 }
        }}>
          {/* Logo/Brand */}
          <Box 
            component={Link} 
            to="../landing" 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              textDecoration: 'none',
              '&:hover': {
                opacity: 0.9
              }
            }}
          >
            <Avatar 
              sx={{ 
                bgcolor: 'secondary.main', 
                color: 'secondary.contrastText',
                mr: 2,
                width: 40,
                height: 40
              }}
            >
              <VisibilityIcon />
            </Avatar>
            <Typography 
              variant="h6" 
              sx={{ 
                color: 'primary.contrastText',
                fontWeight: 700
              }}
            >
              ClearSight
            </Typography>
          </Box>

          {/* Desktop Navigation */}
          {!isMobile ? (
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  component={Link}
                  to={item.path}
                  sx={{ 
                    color: 'primary.contrastText',
                    mx: 1,
                    fontSize: '1rem',
                    '&:hover': {
                      color: 'secondary.main'
                    }
                  }}
                >
                  {item.label}
                </Button>
              ))}
              {/* Register Dropdown for Desktop */}
              <Button
                onClick={handleRegisterMenuOpen}
                sx={{ 
                  color: 'primary.contrastText',
                  mx: 1,
                  fontSize: '1rem',
                  '&:hover': {
                    color: 'secondary.main'
                  }
                }}
              >
                Register
              </Button>
              <Menu
                anchorEl={registerMenuAnchor}
                open={Boolean(registerMenuAnchor)}
                onClose={handleRegisterMenuClose}
                sx={{ 
                  '& .MuiPaper-root': {
                    bgcolor: 'background.paper'
                  }
                }}
              >
                {registerItems.map((item) => (
                  <MenuItem 
                    key={item.path}
                    component={Link}
                    to={item.path}
                    onClick={handleRegisterMenuClose}
                    sx={{ 
                      color: 'text.primary',
                      py: 1.5,
                      '&:hover': {
                        bgcolor: 'grey.100',
                        color: 'primary.main'
                      }
                    }}
                  >
                    {item.label}
                  </MenuItem>
                ))}
              </Menu>
              <Button
                component={Link}
                to="/appointment"
                variant="contained"
                color="secondary"
                sx={{ 
                  ml: 3,
                  px: 3,
                  fontWeight: 600,
                  '&:hover': {
                    bgcolor: 'secondary.dark',
                    boxShadow: '0 4px 6px rgba(80, 201, 186, 0.2)'
                  }
                }}
              >
                Book Appointment
              </Button>
            </Box>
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
                    bgcolor: 'background.paper'
                  }
                }}
              >
                {navItems.map((item) => (
                  <MenuItem 
                    key={item.path}
                    component={Link}
                    to={item.path}
                    onClick={toggleMobileMenu}
                    sx={{ 
                      color: 'text.primary',
                      py: 1.5,
                      '&:hover': {
                        bgcolor: 'grey.100',
                        color: 'primary.main'
                      }
                    }}
                  >
                    {item.label}
                  </MenuItem>
                ))}
                {/* Register Submenu for Mobile */}
                <MenuItem 
                  onClick={handleRegisterMenuOpen}
                  sx={{ 
                    color: 'text.primary',
                    py: 1.5,
                    '&:hover': {
                      bgcolor: 'grey.100',
                      color: 'primary.main'
                    }
                  }}
                >
                  Register
                </MenuItem>
                <Menu
                  anchorEl={registerMenuAnchor}
                  open={Boolean(registerMenuAnchor)}
                  onClose={handleRegisterMenuClose}
                  sx={{ 
                    '& .MuiPaper-root': {
                      bgcolor: 'background.paper',
                      ml: 2
                    }
                  }}
                >
                  {registerItems.map((item) => (
                    <MenuItem 
                      key={item.path}
                      component={Link}
                      to={item.path}
                      onClick={() => {
                        handleRegisterMenuClose();
                        toggleMobileMenu();
                      }}
                      sx={{ 
                        color: 'text.primary',
                        py: 1.5,
                        '&:hover': {
                          bgcolor: 'grey.100',
                          color: 'primary.main'
                        }
                      }}
                    >
                      {item.label}
                    </MenuItem>
                  ))}
                </Menu>
                <MenuItem 
                  component={Link}
                  to="/appointment"
                  onClick={toggleMobileMenu}
                  sx={{ 
                    bgcolor: 'secondary.main',
                    color: 'secondary.contrastText',
                    fontWeight: 600,
                    '&:hover': {
                      bgcolor: 'secondary.dark'
                    }
                  }}
                >
                  Book Appointment
                </MenuItem>
              </Menu>
            </>
          )}
        </Toolbar>
      </AppBar>
    </ThemeProvider>
  );
};

export default Navbar;
