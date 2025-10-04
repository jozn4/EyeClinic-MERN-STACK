import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import {
  Avatar,
  Box,
  Button,
  Card,
  Grid,
  Typography,
  Chip,
  CircularProgress,
  Stack,
  ThemeProvider,
  createTheme,
  Container,
} from '@mui/material';
import {
  MedicalServices as MedicalServicesIcon,
  Schedule as ScheduleIcon,
  ToggleOn as ActiveIcon,
  ToggleOff as InactiveIcon,
  LocationOn as LocationIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
} from '@mui/icons-material';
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
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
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

const ViewDoctors = () => {
  const id = sessionStorage.getItem('hid');
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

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
  useEffect(() => {
    fetchDoctors()
  },[])

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5000/HospitalDoctors/${id}`);
      setDoctors(res.data.doctor || []);
    } catch (error) {
      console.error('Error fetching doctors:', error);
      notify('Failed to load doctors', 'error');
    } finally {
      setLoading(false);
    }
  };

  const setAddSlots = (id) => {
    navigate(`/Hospital/doctorslot/${id}`);
  };

  const toggleDoctorStatus = async (doctorId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      await axios.put(`http://localhost:5000/DoctorPut/${doctorId}`, {
        doctorStatus: newStatus,
      });
      notify(`Doctor status updated to ${newStatus}`);
      fetchDoctors();
    } catch (error) {
      console.error('Error updating doctor status:', error);
      notify('Failed to update doctor status', 'error');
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
            <Typography
              variant="h4"
              fontWeight="bold"
              color="primary.dark"
              mb={4}
              textAlign="center"
            >
              ClearSight Medical Team
            </Typography>
          </motion.div>

          {
         doctors.length === 0 ? (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '50vh',
                textAlign: 'center',
              }}
              aria-describedby="no-doctors-message"
            >
              <MedicalServicesIcon sx={{ fontSize: 80, color: 'grey.400', mb: 2 }} />
              <Typography id="no-doctors-message" variant="h6" color="text.secondary" mb={1}>
                No Doctors Found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Add doctors to your hospital to get started
              </Typography>
            </Box>
          ) : (
            <Grid
              container
              spacing={3}
              component={motion.div}
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
            >
              {doctors.map((item) => (
                <Grid
                  item
                  key={item._id}
                  xs={12}
                  sm={6}
                  md={4}
                  lg={3}
                  component={motion.div}
                  variants={fadeInUp}
                >
                  <Card
                    sx={{
                      p: 3,
                      textAlign: 'center',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)',
                      },
                    }}
                  >
                    <Box sx={{ position: 'relative', mb: 2 }}>
                      <Avatar
                        src={item.doctorPhoto || 'https://via.placeholder.com/120'}
                        sx={{
                          width: 120,
                          height: 120,
                          mx: 'auto',
                          border: '3px solid',
                          borderColor: 'primary.main',
                        }}
                        alt={`Dr. ${item.doctorName}`}
                        aria-label="doctor profile picture"
                      />
                      <Chip
                        label={item.doctorStatus === 'active' ? 'Active' : 'Inactive'}
                        size="small"
                        color={item.doctorStatus === 'active' ? 'success' : 'error'}
                        icon={item.doctorStatus === 'active' ? <ActiveIcon /> : <InactiveIcon />}
                        sx={{
                          position: 'absolute',
                          bottom: -10,
                          left: '50%',
                          transform: 'translateX(-50%)',
                          fontWeight: 'bold',
                        }}
                        aria-label={`doctor status: ${item.doctorStatus}`}
                      />
                    </Box>

                    <Typography variant="h6" fontWeight="bold" color="text.primary" mb={1}>
                      Dr. {item.doctorName}
                    </Typography>

                    <Stack direction="row" alignItems="center" justifyContent="center" mb={1}>
                      <MedicalServicesIcon color="primary" sx={{ mr: 1, fontSize: '1rem' }} />
                      <Typography variant="body2" color="text.secondary">
                        {item.departmentId?.departmentName || 'General Practitioner'}
                      </Typography>
                    </Stack>

                    <Stack
                      spacing={1}
                      sx={{
                        mb: 2,
                        p: 1,
                        bgcolor: 'grey.100',
                        borderRadius: 1,
                        alignItems: 'flex-start',
                      }}
                    >
                      <Stack direction="row" alignItems="center">
                        <LocationIcon color="secondary" sx={{ mr: 1, fontSize: '1rem' }} />
                        <Typography variant="caption" color="text.secondary">
                          {item.doctorAddress || 'N/A'}
                        </Typography>
                      </Stack>
                      <Stack direction="row" alignItems="center">
                        <PhoneIcon color="primary" sx={{ mr: 1, fontSize: '1rem' }} />
                        <Typography variant="caption" color="text.secondary">
                          {item.doctorContact || 'N/A'}
                        </Typography>
                      </Stack>
                      <Stack direction="row" alignItems="center">
                        <EmailIcon color="primary" sx={{ mr: 1, fontSize: '1rem' }} />
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            maxWidth: '200px',
                          }}
                        >
                          {item.doctorEmail || 'N/A'}
                        </Typography>
                      </Stack>
                    </Stack>

                    <Stack direction="row" spacing={1} mt="auto" justifyContent="space-between">
                      <Button
                        variant="contained"
                        color="primary"
                        startIcon={<ScheduleIcon />}
                        onClick={() => setAddSlots(item._id)}
                        sx={{
                          flex: 1,
                          fontWeight: 'bold',
                          '&:hover': { bgcolor: 'primary.dark' },
                        }}
                        aria-label="manage doctor slots"
                      >
                        Slots
                      </Button>
                      <Button
                        variant={item.doctorStatus === 'active' ? 'outlined' : 'contained'}
                        color={item.doctorStatus === 'active' ? 'error' : 'success'}
                        startIcon={item.doctorStatus === 'active' ? <InactiveIcon /> : <ActiveIcon />}
                        onClick={() => toggleDoctorStatus(item._id, item.doctorStatus)}
                        sx={{
                          flex: 1,
                          fontWeight: 'bold',
                          '&:hover': { boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)' },
                        }}
                        aria-label={`toggle doctor status to ${
                          item.doctorStatus === 'active' ? 'inactive' : 'active'
                        }`}
                      >
                        {item.doctorStatus === 'active' ? 'Disable' : 'Enable'}
                      </Button>
                    </Stack>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default ViewDoctors;
