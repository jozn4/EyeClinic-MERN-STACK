import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Button,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import { motion } from 'framer-motion';

// Import the image (ensure the path is correct)
import doctorImage from '../../../assets/doctor1.png';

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
      fontSize: '1rem',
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
          padding: '10px 20px',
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

const Home = () => {
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);

  const handleImageError = () => {
    setImageError(true);
  };

  const handleViewAppointments = () => {
    navigate('/doctor/appointments'); // Adjust the route as needed
  };

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
        <Container maxWidth="lg" sx={{ py: 6 }}>
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {/* Hero Section */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 4,
                textAlign: { xs: 'center', md: 'left' },
                mb: 6,
              }}
              aria-describedby="doctor-home-hero"
            >
              <motion.div variants={fadeInUp} transition={{ duration: 0.6 }}>
                <Typography
                  variant="h3"
                  color="primary.dark"
                  fontWeight="bold"
                  mb={2}
                >
                  Welcome to ClearSight Doctor Dashboard
                </Typography>
                <Typography
                  id="doctor-home-hero"
                  variant="body1"
                  color="text.secondary"
                  mb={3}
                  sx={{ maxWidth: 500 }}
                >
                  Manage your appointments, view patient details, and update your
                  availability seamlessly with ClearSight’s intuitive platform.
                </Typography>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  onClick={handleViewAppointments}
                  sx={{
                    fontWeight: 'bold',
                    '&:hover': { bgcolor: 'primary.dark' },
                  }}
                  aria-label="view appointments"
                >
                  View Appointments
                </Button>
              </motion.div>
              <motion.div variants={fadeInUp} transition={{ duration: 0.6, delay: 0.2 }}>
                <Box
                  component="img"
                  src={imageError ? 'https://via.placeholder.com/400' : doctorImage}
                  alt="Doctor illustration"
                  onError={handleImageError}
                  sx={{
                    maxWidth: { xs: '100%', sm: 400 },
                    width: '100%',
                    height: 'auto',
                    borderRadius: 3,
                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                  }}
                />
              </motion.div>
            </Box>
          </motion.div>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default Home;
