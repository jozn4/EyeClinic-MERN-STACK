import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import { motion } from 'framer-motion';
import medicineImage from '../../../assets/medicine1.png';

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
    h4: {
      fontWeight: 700,
      letterSpacing: '-0.5px',
    },
    h6: {
      fontWeight: 600,
    },
    body1: {
      fontSize: '0.95rem',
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
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: '1px solid #e2e8f0',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.05)',
        },
      },
    },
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
      staggerChildren: 0.1,
    },
  },
};

const MedicalShopHome = () => {
  const navigate = useNavigate();

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
        <Container sx={{ py: 4 }}>
          {/* Header */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={{ duration: 0.6 }}
          >
            <Paper sx={{ p: 3, mb: 4 }}>
              <Typography variant="h4" fontWeight="bold" color="primary.dark">
                ClearSight Medical Shop Dashboard
              </Typography>
              <Typography variant="body1" color="text.secondary" mt={1}>
                Manage your pharmacy operations, orders, and inventory
              </Typography>
            </Paper>
          </motion.div>

          {/* Hero Section */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Paper
              sx={{
                p: { xs: 2, md: 4 },
                display: 'flex',
                flexDirection: { xs: 'column', md: 'row' },
                alignItems: 'center',
                gap: 4,
                bgcolor: 'background.paper',
              }}
              aria-describedby="medical-shop-hero"
            >
              <motion.div variants={fadeInUp}>
                <Box
                  component="img"
                  src={medicineImage}
                  alt="Medical shop inventory"
                  sx={{
                    width: { xs: '100%', md: '50%' },
                    maxWidth: 400,
                    height: 'auto',
                    borderRadius: 2,
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                    objectFit: 'contain',
                  }}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400';
                  }}
                />
              </motion.div>
              <motion.div variants={fadeInUp}>
                <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
                  <Typography
                    id="medical-shop-hero"
                    variant="h6"
                    fontWeight="bold"
                    color="text.primary"
                    mb={2}
                  >
                    Welcome to Your Medical Shop Dashboard
                  </Typography>
                  <Typography variant="body1" color="text.secondary" mb={3}>
                    Efficiently manage your inventory, track orders, and handle bookings with
                    ClearSight’s intuitive tools.
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, justifyContent: { xs: 'center', md: 'flex-start' } }}>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => navigate('/medicalshop/addmedicine')}
                      sx={{ fontWeight: 'bold' }}
                      aria-label="navigate to add medicine"
                    >
                      Add Medicine
                    </Button>
                    <Button
                      variant="outlined"
                      color="primary"
                      onClick={() => navigate('/medicalshop/orders')}
                      sx={{ fontWeight: 'bold' }}
                      aria-label="navigate to orders"
                    >
                      View Orders
                    </Button>
                  </Box>
                </Box>
              </motion.div>
            </Paper>
          </motion.div>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default MedicalShopHome;