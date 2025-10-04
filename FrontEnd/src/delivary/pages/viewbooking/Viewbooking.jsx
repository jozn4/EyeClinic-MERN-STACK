import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import {
  Box,
  Container,
  Typography,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  LinearProgress,
  Paper,
  Stack,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import {
  LocalShipping,
  LocationOn,
  Person,
  Store,
  CalendarToday,
  AttachMoney,
  Description,
  Phone,
  Email,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import 'react-toastify/dist/ReactToastify.css';

// Define the theme (unchanged)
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
    body2: {
      fontSize: '0.85rem',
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
          borderRadius: 8,
          border: '1px solid #e2e8f0',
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
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 3,
          height: 6,
        },
      },
    },
  },
});

// Animation variants (unchanged)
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

const ViewBooking = () => {
  const navigate = useNavigate();
  const dbid = sessionStorage.getItem('dbid');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acceptLoading, setAcceptLoading] = useState({});
  const [filterUnaccepted, setFilterUnaccepted] = useState(true);

  const notify = (message, type = 'error', options = {}) => {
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
      ...options,
    });
  };

  const handleFetchAll = async () => {
    if (!dbid) {
      notify('Please log in to view bookings');
      navigate('/login');
      return;
    }
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/ViewDelivarybooking');
      console.log('Fetched bookings:', response.data.bookings);
      setBookings(response.data.bookings || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      const message =
        error.response?.status === 400
          ? 'Invalid request'
          : error.response?.status === 500
          ? 'Server error, please try again later'
          : 'Error loading bookings';
      notify(message);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFetchAccept = async (id) => {
    if (!dbid) {
      notify('Please log in to accept bookings');
      navigate('/login');
      return;
    }
    console.log('Attempting to accept booking:', { bookingId: id, deliveryboyId: dbid });

    // Option 1: With confirmation toast (customized message)
    notify('Confirm acceptance of this delivery?', {
      type: 'warning',
      autoClose: false,
      closeOnClick: false,
      onClick: async () => {
        try {
          setAcceptLoading((prev) => ({ ...prev, [id]: true }));
          const data = { deliveryboyId: dbid };
          await axios.put(`http://localhost:5000/MedicineBookingdelivarystatus/${id}`, data);
          notify('Delivery accepted successfully!', 'success');
          handleFetchAll();
        } catch (error) {
          console.error('Error accepting delivery:', error);
          const message =
            error.response?.status === 400
              ? 'Invalid request'
              : error.response?.status === 500
              ? 'Server error, please try again later'
              : 'Error accepting delivery';
          notify(message);
        } finally {
          setAcceptLoading((prev) => ({ ...prev, [id]: false }));
        }
      },
      closeButton: true,
      onClose: () => {
        console.log('Acceptance cancelled for booking:', id);
      },
    });

    // Option 2: Without confirmation (uncomment to use)
    /*
    try {
      setAcceptLoading((prev) => ({ ...prev, [id]: true }));
      const data = { deliveryboyId: dbid };
      await axios.put(`http://localhost:5000/MedicineBookingdelivarystatus/${id}`, data);
      notify('Delivery accepted successfully!', 'success');
      handleFetchAll();
    } catch (error) {
      console.error('Error accepting delivery:', error);
      const message =
        error.response?.status === 400
          ? 'Invalid request'
          : error.response?.status === 500
          ? 'Server error, please try again later'
          : 'Error accepting delivery';
      notify(message);
    } finally {
      setAcceptLoading((prev) => ({ ...prev, [id]: false }));
    }
    */
  };

  const handleViewPrescription = (url) => {
    if (!url) {
      notify('No prescription available');
      return;
    }
    try {
      window.open(url, '_blank');
    } catch (error) {
      console.error('Error opening prescription:', error);
      notify('Error opening prescription');
    }
  };

  const filteredBookings = filterUnaccepted
    ? bookings.filter((booking) => !booking.deliveryboyId)
    : bookings;

  useEffect(() => {
    handleFetchAll();
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
        <ToastContainer />
        <Container sx={{ py: 4 }}>
          {/* Header */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={{ duration: 0.6 }}
          >
            <Paper sx={{ p: 3, mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h4" fontWeight="bold" color="primary.dark">
                ClearSight: Available Delivery Bookings
              </Typography>
              <Stack direction="row" spacing={2}>
                <Chip
                  label={filterUnaccepted ? 'Show All Bookings' : 'Show Unaccepted Bookings'}
                  onClick={() => setFilterUnaccepted(!filterUnaccepted)}
                  color={filterUnaccepted ? 'primary' : 'default'}
                  clickable
                  aria-label="toggle booking filter"
                />
                <Button
                  variant="outlined"
                  onClick={handleFetchAll}
                  disabled={loading}
                  aria-label="refresh bookings"
                >
                  Refresh
                </Button>
              </Stack>
            </Paper>
          </motion.div>

          {/* Booking List */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            transition={{ duration: 0.6 }}
          >
            {loading ? (
              <Box sx={{ textAlign: 'center', mt: 4 }} aria-live="polite">
                <LinearProgress sx={{ mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  Loading available bookings...
                </Typography>
              </Box>
            ) : filteredBookings.length === 0 ? (
              <Paper
                sx={{
                  p: 4,
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                }}
                aria-live="polite"
              >
                <LocalShipping sx={{ fontSize: '4rem', color: 'action.disabled' }} />
                <Typography variant="h6" color="text.secondary">
                  No {filterUnaccepted ? 'unaccepted' : ''} bookings available
                </Typography>
                <Button
                  variant="outlined"
                  onClick={handleFetchAll}
                  disabled={loading}
                  aria-label="refresh bookings"
                >
                  Refresh
                </Button>
              </Paper>
            ) : (
              <Grid container spacing={3}>
                {filteredBookings.map((booking, index) => (
                  <Grid item xs={12} key={booking._id || index}>
                    <motion.div variants={fadeInUp}>
                      <Paper sx={{ overflow: 'hidden' }} aria-describedby={`booking-${index}`}>
                        {/* Booking Header */}
                        <Box
                          sx={{
                            bgcolor: 'primary.light',
                            p: 2,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <Typography variant="h6" fontWeight="bold">
                            Booking #{index + 1}
                          </Typography>
                          <Stack direction="row" spacing={2}>
                            <Chip
                              icon={<CalendarToday fontSize="small" />}
                              label={
                                booking.medicinebookingDate
                                  ? new Date(booking.medicinebookingDate).toLocaleDateString()
                                  : 'N/A'
                              }
                              variant="outlined"
                              color="primary"
                            />
                            <Chip
                              icon={<AttachMoney fontSize="small" />}
                              label={`₹${booking.medicinebookingAmount || 'N/A'}`}
                              color="secondary"
                              variant="outlined"
                            />
                          </Stack>
                        </Box>

                        <Box sx={{ p: 3 }}>
                          <Grid container spacing={3}>
                            {/* Customer Details */}
                            <Grid item xs={12} md={6}>
                              <Card variant="outlined" sx={{ height: '100%' }}>
                                <CardContent>
                                  <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                                    <Person color="primary" />
                                    <Typography variant="h6" fontWeight="bold">
                                      Customer Details
                                    </Typography>
                                  </Stack>
                                  <Divider sx={{ mb: 2 }} />
                                  <Stack spacing={2}>
                                    <DetailItem
                                      icon={<Person fontSize="small" />}
                                      label="Name"
                                      value={booking.userName || 'N/A'}
                                    />
                                    <DetailItem
                                      icon={<Email fontSize="small" />}
                                      label="Email"
                                      value={booking.userEmail || 'N/A'}
                                    />
                                    <DetailItem
                                      icon={<Phone fontSize="small" />}
                                      label="Phone"
                                      value={booking.userContact || 'N/A'}
                                    />
                                    <DetailItem
                                      icon={<LocationOn fontSize="small" />}
                                      label="Address"
                                      value={booking.userAddress || 'N/A'}
                                    />
                                    <DetailItem
                                      label="District"
                                      value={booking.userDistrictName || 'N/A'}
                                    />
                                    <DetailItem
                                      label="Place"
                                      value={booking.userPlaceName || 'N/A'}
                                    />
                                  </Stack>
                                </CardContent>
                              </Card>
                            </Grid>

                            {/* Medical Shop Details */}
                            <Grid item xs={12} md={6}>
                              <Card variant="outlined" sx={{ height: '100%' }}>
                                <CardContent>
                                  <Stack direction="row" alignItems="center" spacing={1} mb={2}>
                                    <Store color="secondary" />
                                    <Typography variant="h6" fontWeight="bold">
                                      Medical Shop Details
                                    </Typography>
                                  </Stack>
                                  <Divider sx={{ mb: 2 }} />
                                  <Stack spacing={2}>
                                    <DetailItem
                                      icon={<Store fontSize="small" />}
                                      label="Shop Name"
                                      value={booking.medicalshopName || 'N/A'}
                                    />
                                    <DetailItem
                                      label="License Number"
                                      value={booking.medicalshopLicenseNumber || 'N/A'}
                                    />
                                    <DetailItem
                                      icon={<Phone fontSize="small" />}
                                      label="Phone"
                                      value={booking.medicalshopContact || 'N/A'}
                                    />
                                    <DetailItem
                                      icon={<LocationOn fontSize="small" />}
                                      label="Address"
                                      value={booking.medicalshopAddress || 'N/A'}
                                    />
                                    <DetailItem
                                      label="District"
                                      value={booking.medicalshopDistrictName || 'N/A'}
                                    />
                                    <DetailItem
                                      label="Place"
                                      value={booking.medicalshopPlaceName || 'N/A'}
                                    />
                                  </Stack>
                                </CardContent>
                              </Card>
                            </Grid>
                          </Grid>

                          {/* Actions */}
                          <Box
                            sx={{
                              mt: 3,
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: 2,
                            }}
                          >
                            <Button
                              variant="outlined"
                              color="primary"
                              startIcon={<Description />}
                              onClick={() => handleViewPrescription(booking.prescription)}
                              disabled={!booking.prescription}
                              aria-label="view prescription"
                            >
                              View Prescription
                            </Button>
                            <Button
                              variant="contained"
                              color="secondary"
                              startIcon={<LocalShipping />}
                              onClick={() => handleFetchAccept(booking._id)}
                              disabled={acceptLoading[booking._id] || booking.deliveryboyId}
                              sx={{ minWidth: 200 }}
                              aria-label="accept delivery"
                            >
                              {acceptLoading[booking._id] ? 'Accepting...' : 'Accept Delivery'}
                            </Button>
                          </Box>
                        </Box>
                      </Paper>
                    </motion.div>
                  </Grid>
                ))}
              </Grid>
            )}
          </motion.div>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

// Reusable component for detail items
const DetailItem = ({ icon, label, value }) => (
  <Stack direction="row" spacing={2}>
    <Box sx={{ minWidth: 120, display: 'flex', alignItems: 'center', gap: 1 }}>
      {icon && React.cloneElement(icon, { fontSize: 'small', color: 'action' })}
      <Typography variant="body2" fontWeight="bold">
        {label}:
      </Typography>
    </Box>
    <Typography variant="body2">{value}</Typography>
  </Stack>
);

export default ViewBooking;