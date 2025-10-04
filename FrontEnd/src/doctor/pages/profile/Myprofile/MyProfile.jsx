import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import {
  Avatar,
  Box,
  Button,
  Card,
  Container,
  IconButton,
  Modal,
  Paper,
  Stack,
  TextField,
  Typography,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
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
    MuiTextField: {
      styleOverrides: {
        root: {
          borderRadius: 8,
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

const MyProfile = () => {
  const did = sessionStorage.getItem('did');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [photo, setPhoto] = useState('');
  const [contact, setContact] = useState('');
  const [contactError, setContactError] = useState('');
  const [openEdit, setOpenEdit] = useState(false);
  const [openPhoto, setOpenPhoto] = useState(false);
  const [originalData, setOriginalData] = useState({});
  const [loading, setLoading] = useState(true);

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

  const handleFetchOne = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5000/Doctor/${did}`);
      const { doctorName, doctorAddress, doctorPhoto, doctorContact } =
        res.data.doctor || {};

      const fetchedData = {
        doctorName: doctorName || 'N/A',
        doctorAddress: doctorAddress || 'N/A',
        doctorPhoto: doctorPhoto || '',
        doctorContact: doctorContact || 'N/A',
      };

      setName(fetchedData.doctorName);
      setAddress(fetchedData.doctorAddress);
      setPhoto(fetchedData.doctorPhoto);
      setContact(fetchedData.doctorContact);
      setOriginalData(fetchedData);
    } catch (error) {
      console.error('Error fetching doctor data:', error);
      notify('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const validateContact = (value) => {
    const phoneRegex = /^[0-9]{10}$/;
    if (!value) return 'Contact number is required';
    if (!phoneRegex.test(value)) return 'Enter a valid 10-digit phone number';
    return '';
  };

  const handleUpdate = async () => {
    const contactValidationError = validateContact(contact);
    if (contactValidationError) {
      setContactError(contactValidationError);
      return;
    }

    try {
      setLoading(true);
      await axios.put(`http://localhost:5000/DoctorEdit/${did}`, {
        doctorName: name,
        doctorAddress: address,
        doctorPhoto: photo,
        doctorContact: contact,
      });
      notify('Profile updated successfully!', 'success');
      await handleFetchOne();
      setOpenEdit(false);
      setContactError('');
    } catch (error) {
      console.error('Error updating profile:', error);
      notify('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const isChanged =
    name !== originalData.doctorName ||
    address !== originalData.doctorAddress ||
    photo !== originalData.doctorPhoto ||
    contact !== originalData.doctorContact;

  useEffect(() => {
    handleFetchOne();
  }, []);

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
              <Typography variant="h4" fontWeight="bold" color="primary.dark">
                ClearSight Doctor Profile
              </Typography>
            </Paper>
          </motion.div>

          {/* Profile Card */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card sx={{ p: 4, maxWidth: 600, mx: 'auto' }}>
              {loading ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="body1" color="text.secondary">
                    Loading profile...
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={3} alignItems="center">
                  <motion.div variants={fadeInUp}>
                    <Avatar
                      src={photo || 'https://via.placeholder.com/100'}
                      alt={name || 'Doctor'}
                      sx={{
                        width: 100,
                        height: 100,
                        cursor: 'pointer',
                        border: `2px solid`,
                        borderColor: 'primary.main',
                      }}
                      onClick={() => setOpenPhoto(true)}
                      aria-label="view profile picture"
                    />
                  </motion.div>
                  <motion.div variants={fadeInUp}>
                    <Typography variant="h6" fontWeight="bold" color="text.primary">
                      {name}
                    </Typography>
                  </motion.div>
                  <motion.div variants={fadeInUp}>
                    <Typography variant="body1" color="text.secondary">
                      {address}
                    </Typography>
                  </motion.div>
                  <motion.div variants={fadeInUp}>
                    <Typography variant="body1" color="text.secondary">
                      {contact}
                    </Typography>
                  </motion.div>
                  <motion.div variants={fadeInUp}>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => setOpenEdit(true)}
                      sx={{ fontWeight: 'bold' }}
                      aria-label="edit profile"
                    >
                      Edit Profile
                    </Button>
                  </motion.div>
                </Stack>
              )}
            </Card>
          </motion.div>

          {/* Edit Profile Modal */}
          <Modal
            open={openEdit}
            onClose={() => {
              setOpenEdit(false);
              setContactError('');
              setName(originalData.doctorName);
              setAddress(originalData.doctorAddress);
              setPhoto(originalData.doctorPhoto);
              setContact(originalData.doctorContact);
            }}
            aria-labelledby="edit-profile-modal"
          >
            <Paper
              sx={{
                p: 4,
                maxWidth: 500,
                width: '90%',
                mx: 'auto',
                bgcolor: 'background.paper',
              }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography id="edit-profile-modal" variant="h6" fontWeight="bold">
                  Edit Profile
                </Typography>
                <IconButton
                  onClick={() => setOpenEdit(false)}
                  aria-label="close edit profile modal"
                >
                  <CloseIcon />
                </IconButton>
              </Stack>
              <Stack spacing={2}>
                <TextField
                  fullWidth
                  label="Doctor Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  aria-label="doctor name"
                />
                <TextField
                  fullWidth
                  label="Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  disabled={loading}
                  aria-label="address"
                />
                <TextField
                  fullWidth
                  label="Contact"
                  value={contact}
                  onChange={(e) => {
                    setContact(e.target.value);
                    setContactError(validateContact(e.target.value));
                  }}
                  error={!!contactError}
                  helperText={contactError}
                  disabled={loading}
                  aria-label="contact number"
                />
                <TextField
                  fullWidth
                  label="Photo URL"
                  value={photo}
                  onChange={(e) => setPhoto(e.target.value)}
                  disabled={loading}
                  aria-label="photo URL"
                />
                <Stack direction="row" spacing={2} justifyContent="flex-end">
                  <Button
                    variant="outlined"
                    color="primary"
                    onClick={() => {
                      setOpenEdit(false);
                      setContactError('');
                      setName(originalData.doctorName);
                      setAddress(originalData.doctorAddress);
                      setPhoto(originalData.doctorPhoto);
                      setContact(originalData.doctorContact);
                    }}
                    disabled={loading}
                    aria-label="cancel edit"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleUpdate}
                    disabled={!isChanged || loading || !!contactError}
                    sx={{ fontWeight: 'bold' }}
                    aria-label="save changes"
                  >
                    Save Changes
                  </Button>
                </Stack>
              </Stack>
            </Paper>
          </Modal>

          {/* Photo Modal */}
          <Modal
            open={openPhoto}
            onClose={() => setOpenPhoto(false)}
            aria-labelledby="view-photo-modal"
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
                onClick={() => setOpenPhoto(false)}
                aria-label="close photo modal"
              >
                <CloseIcon />
              </IconButton>
              <Box
                component="img"
                src={photo || 'https://via.placeholder.com/400'}
                alt={name || 'Doctor Profile'}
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

export default MyProfile;