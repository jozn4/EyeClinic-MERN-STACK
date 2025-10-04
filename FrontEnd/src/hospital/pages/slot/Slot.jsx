import React, { useState } from 'react';
import axios from 'axios';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import {
  Box,
  Button,
  Card,
  TextField,
  Typography,
  Stack,
  ThemeProvider,
  createTheme,
  Container,
  CircularProgress,
} from '@mui/material';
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
    h4: {
      fontWeight: 700,
      letterSpacing: '-0.5px',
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
    MuiCard: {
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
    MuiTextField: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
  },
});

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const Slot = () => {
  const [slotNumber, setSlotNumber] = useState('');
  const [slotTime, setSlotTime] = useState('');
  const [loading, setLoading] = useState(false);

  const notify = (message, type = 'success') => {
    toast(message, {
      type,
      position: 'top-right',
      autoClose: 3000,
      hideProgressBar: false,
      newestOnTop: false,
      closeOnClick: true,
      rtl: false,
      pauseOnFocusLoss: true,
      draggable: true,
      pauseOnHover: true,
      theme: 'light',
      transition: Bounce,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!slotNumber || !slotTime) {
      notify('Please provide both slot number and time', 'error');
      return;
    }

    setLoading(true);

    const data = {
      slotNumber,
      hospitalId: sessionStorage.getItem('hid'),
      slotTime,
    };

    try {
      await axios.post('http://localhost:5000/Slot/', data);
      notify('Slot Added Successfully');
      setSlotNumber('');
      setSlotTime('');
    } catch (error) {
      console.error('Error adding slot:', error);
      notify(error.response?.data?.message || 'Failed to add slot', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
        <Container sx={{ py: 4 }}>
          <ToastContainer />

          {/* Header */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={{ duration: 0.6 }}
          >
            <Typography variant="h4" fontWeight="bold" color="primary.dark" mb={4} textAlign="center">
              ClearSight Slot Management
            </Typography>
          </motion.div>

          {/* Add Slot Form */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card
              component="form"
              onSubmit={handleSubmit}
              sx={{
                maxWidth: 500,
                mx: 'auto',
                p: 4,
                bgcolor: 'background.paper',
                textAlign: 'center',
              }}
            >
              <Typography variant="h6" fontWeight="600" mb={3}>
                Add New Slot
              </Typography>

              <Stack spacing={3}>
                <TextField
                  id="slot-number"
                  label="Slot Number"
                  type="text"
                  autoComplete="off"
                  value={slotNumber}
                  onChange={(e) => setSlotNumber(e.target.value)}
                  fullWidth
                  color="primary"
                  aria-label="slot number"
                  sx={{ borderRadius: 2 }}
                />
                <TextField
                  id="slot-time"
                  label="Slot Time (e.g., 10:00 AM)"
                  type="text"
                  autoComplete="off"
                  value={slotTime}
                  onChange={(e) => setSlotTime(e.target.value)}
                  fullWidth
                  color="primary"
                  aria-label="slot time"
                  sx={{ borderRadius: 2 }}
                />
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={loading || !slotNumber || !slotTime}
                  startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
                  sx={{
                    py: 1.5,
                    fontWeight: 'bold',
                    boxShadow: '0 4px 6px rgba(74, 111, 165, 0.1)',
                    '&:hover': {
                      boxShadow: '0 6px 10px rgba(74, 111, 165, 0.15)',
                      bgcolor: 'primary.dark',
                    },
                  }}
                  aria-label="add slot"
                >
                  {loading ? 'Adding...' : 'Add Slot'}
                </Button>
              </Stack>
            </Card>
          </motion.div>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default Slot;
