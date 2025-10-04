import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import {
  Box,
  Container,
  Typography,
  Button,
  CardMedia,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import { motion } from 'framer-motion';
import 'react-toastify/dist/ReactToastify.css';
import heroImage from '../../../assets/opi5.png'; // Adjust path if needed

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
    h3: {
      fontWeight: 700,
      letterSpacing: '-0.5px',
    },
    h6: {
      fontWeight: 600,
    },
    body1: {
      fontSize: '1.1rem',
      lineHeight: 1.6,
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
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '12px 24px',
        },
      },
    },
    MuiCardMedia: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
  },
});

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const DeliveryBoyHome = () => {
  const navigate = useNavigate();
  const isAuthenticated = !!sessionStorage.getItem('dbid'); // Assuming 'did' for delivery boy ID

  const notify = (message, type = 'error') => {
    toast(message, {
      type,
      position: 'top-center',
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: 'light',
      transition: Bounce,
    });
  };

  useEffect(() => {
    if (!isAuthenticated) {
      notify('Please log in to access the delivery dashboard');
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
        <ToastContainer />
        <Container sx={{ py: 4 }}>
          {/* Hero Section */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            transition={{ duration: 0.6 }}
          >
            <Box
              sx={{
                position: 'relative',
                mb: 4,
                borderRadius: 3,
                overflow: 'hidden',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
              }}
              aria-describedby="delivery-hero-section"
            >
              <CardMedia
                component="img"
                image={heroImage || 'https://via.placeholder.com/1200x400'}
                alt="ClearSight Delivery Dashboard"
                sx={{
                  height: { xs: 200, md: 400 },
                  objectFit: 'cover',
                  filter: 'brightness(0.7)',
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: { xs: 'center', md: 'flex-start' },
                  px: { xs: 2, md: 6 },
                  color: 'primary.contrastText',
                  textAlign: { xs: 'center', md: 'left' },
                }}
              >
                <motion.div variants={fadeInUp}>
                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 'bold',
                      mb: 2,
                      fontSize: { xs: '2rem', md: '3rem' },
                    }}
                  >
                    ClearSight Delivery Dashboard
                  </Typography>
                </motion.div>
                <motion.div variants={fadeInUp}>
                  <Typography
                    variant="body1"
                    sx={{
                      mb: 3,
                      maxWidth: 600,
                      fontSize: { xs: '1rem', md: '1.1rem' },
                    }}
                  >
                    Manage your deliveries efficiently with ClearSight. Track bookings, view your items, and update your profile seamlessly.
                  </Typography>
                </motion.div>
                <motion.div variants={fadeInUp} whileHover={{ scale: 1.05 }}>
                  <Button
                    variant="contained"
                    color="secondary"
                    component={Link}
                    to="/delivary/viewbooking"
                    sx={{
                      fontWeight: 'bold',
                      fontSize: '1rem',
                      px: 4,
                      py: 1.5,
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
                    }}
                    aria-label="navigate to view bookings"
                  >
                    View Bookings
                  </Button>
                </motion.div>
              </Box>
            </Box>

            {/* Placeholder for Additional Content */}
            <motion.div variants={fadeInUp}>
              <Box sx={{ textAlign: 'center', mt: 4 }}>
                <Typography variant="h6" color="text.primary" mb={2}>
                  Your Delivery Hub
                </Typography>
                <Typography variant="body1" color="text.secondary" maxWidth={600} mx="auto">
                  Stay tuned for updates on your bookings and delivery stats. Check back for quick
                  access to your tasks and profile management.
                </Typography>
              </Box>
            </motion.div>
          </motion.div>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default DeliveryBoyHome;