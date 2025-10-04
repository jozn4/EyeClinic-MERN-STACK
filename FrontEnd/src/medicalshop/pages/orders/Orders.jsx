import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Grid,
  Card,
  IconButton,
  Modal,
  Stack,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import { ShoppingCart as ShoppingCartIcon, Close as CloseIcon } from '@mui/icons-material';
import { format } from 'date-fns';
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
    MuiModal: {
      styleOverrides: {
        root: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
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

const Orders = () => {
  const id = sessionStorage.getItem('mid');
  const navigate = useNavigate();
  const [medicalshops, setMedicalshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrescription, setSelectedPrescription] = useState(null);

  const notify = (message, type = 'error') => {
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

  const handleFetchOrders = async () => {
    if (!id) {
      notify('Please log in to view orders');
      navigate('/login');
      return;
    }
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5000/Medicalshoporders/${id}`);
      setMedicalshops(
        (res.data.medicinebooking || []).map((row, index) => ({
          ...row,
          id: index + 1,
          userName: row.userId?.userName || 'N/A',
          prescription: row.prescription || '',
        }))
      );
    } catch (error) {
      console.error('Error fetching orders:', error);
      notify('Failed to load orders');
      setMedicalshops([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetchOrders();
  }, [id]);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return format(new Date(dateString), 'MMM dd, yyyy');
    } catch {
      return 'N/A';
    }
  };

  const setViewMedicine = (orderId) => {
    navigate(`/medicalshop/medicine/${orderId}`);
  };

  const handleOpenPrescription = (prescription) => {
    setSelectedPrescription(prescription);
  };

  const handleClosePrescription = () => {
    setSelectedPrescription(null);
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
            <Paper sx={{ p: 3, mb: 4 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h4" fontWeight="bold" color="primary.dark">
                  <ShoppingCartIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                  ClearSight Medicine Orders
                </Typography>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outlined"
                    color="primary"
                    onClick={handleFetchOrders}
                    disabled={loading}
                    sx={{ fontWeight: 'bold' }}
                    aria-label="refresh orders"
                  >
                    Refresh
                  </Button>
                </motion.div>
              </Box>
            </Paper>
          </motion.div>

          {/* Orders Grid */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {loading ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="text.secondary">
                  Loading orders...
                </Typography>
              </Box>
            ) : medicalshops.length === 0 ? (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  py: 4,
                }}
                aria-describedby="no-orders"
              >
                <ShoppingCartIcon sx={{ fontSize: 60, color: 'grey.400', mb: 2 }} />
                <Typography id="no-orders" variant="h6" color="text.secondary" mb={1}>
                  No Orders Found
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  There are currently no medicine orders.
                </Typography>
              </Box>
            ) : (
              <Grid container spacing={3}>
                {medicalshops.map((item) => (
                  <Grid item key={item.id} xs={12} sm={6} md={4} lg={3}>
                    <motion.div variants={fadeInUp}>
                      <Card
                        sx={{
                          p: 3,
                          textAlign: 'center',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          transition: 'transform 0.3s, box-shadow 0.3s',
                          '&:hover': {
                            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.1)',
                            transform: 'scale(1.05)',
                          },
                        }}
                      >
                        <Box
                          component="img"
                          src={item.prescription || 'https://via.placeholder.com/100'}
                          alt={`Prescription for order ${item.id}`}
                          sx={{
                            width: 100,
                            height: 100,
                            borderRadius: 2,
                            border: `2px solid`,
                            borderColor: 'primary.main',
                            cursor: 'pointer',
                            mb: 2,
                            objectFit: 'cover',
                          }}
                          onClick={() => handleOpenPrescription(item.prescription)}
                          aria-label={`view prescription for order ${item.id}`}
                        />
                        <Typography
                          variant="h6"
                          fontWeight="bold"
                          color="text.primary"
                          sx={{ mb: 1 }}
                        >
                          {formatDate(item.medicinebookingDate)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {item.userName}
                        </Typography>
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={() => setViewMedicine(item._id)}
                          sx={{ fontWeight: 'bold' }}
                          aria-label={`view medicines for order ${item.id}`}
                        >
                          View Medicines
                        </Button>
                      </Card>
                    </motion.div>
                  </Grid>
                ))}
              </Grid>
            )}
          </motion.div>

          {/* Prescription Modal */}
          <Modal
            open={!!selectedPrescription}
            onClose={handleClosePrescription}
            aria-labelledby="prescription-modal"
          >
            <Paper
              sx={{
                p: 2,
                maxWidth: 600,
                width: '90%',
                mx: 'auto',
                bgcolor: 'background.paper',
                position: 'relative',
              }}
            >
              <IconButton
                sx={{ position: 'absolute', top: 10, right: 10 }}
                onClick={handleClosePrescription}
                aria-label="close prescription modal"
              >
                <CloseIcon />
              </IconButton>
              <Box
                component="img"
                src={selectedPrescription || 'https://via.placeholder.com/400'}
                alt="Prescription"
                sx={{
                  width: '100%',
                  maxHeight: '80vh',
                  objectFit: 'contain',
                  borderRadius: 2,
                }}
              />
            </Paper>
          </Modal>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default Orders;