import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import {
  Avatar,
  Box,
  Button,
  Card,
  IconButton,
  Modal,
  TextField,
  Typography,
  Stack,
  ThemeProvider,
  createTheme,
  Container,
  CircularProgress,
} from '@mui/material';
import { motion } from 'framer-motion';
import CloseIcon from '@mui/icons-material/Close';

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

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const MyProfile = () => {
  const hid = sessionStorage.getItem('hid');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [photo, setPhoto] = useState('');
  const [contact, setContact] = useState('');
  const [openEdit, setOpenEdit] = useState(false);
  const [openPhoto, setOpenPhoto] = useState(false);
  const [originalData, setOriginalData] = useState({});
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

  // Fetch Hospital Data
  const handleFetchOne = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/Hospital/${hid}`);
      const { hospitalName, hospitalAddress, hospitalPhoto, hospitalContact } = res.data.hospital;

      const fetchedData = {
        hospitalName,
        hospitalAddress,
        hospitalPhoto,
        hospitalContact,
      };

      setName(hospitalName || '');
      setAddress(hospitalAddress || '');
      setPhoto(hospitalPhoto || '');
      setContact(hospitalContact || '');
      setOriginalData(fetchedData);
    } catch (error) {
      console.error('Error fetching hospital data:', error);
      notify('Failed to load profile data', 'error');
    }
  };

  // Handle Profile Update
  const handleUpdate = async () => {
    if (!name || !address || !contact) {
      notify('Please fill all required fields', 'error');
      return;
    }

    setLoading(true);

    try {
      await axios.put(`http://localhost:5000/HospitalEdit/${hid}`, {
        hospitalName: name,
        hospitalAddress: address,
        hospitalPhoto: photo,
        hospitalContact: contact,
      });

      notify('Profile updated successfully');
      handleFetchOne();
      setOpenEdit(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      notify(error.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Check if any changes were made
  const isChanged =
    name !== originalData.hospitalName ||
    address !== originalData.hospitalAddress ||
    photo !== originalData.hospitalPhoto ||
    contact !== originalData.hospitalContact;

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
            <Typography variant="h4" fontWeight="bold" color="primary.dark" mb={4} textAlign="center">
              ClearSight Hospital Profile
            </Typography>
          </motion.div>

          {/* Profile Card */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card sx={{ maxWidth: 500, mx: 'auto', p: 4, bgcolor: 'background.paper' }}>
              <Stack spacing={2} alignItems="center">
                <Avatar
                  src={photo}
                  sx={{ width: 100, height: 100, cursor: 'pointer' }}
                  onClick={() => setOpenPhoto(true)}
                  alt="Hospital profile"
                  aria-label="view hospital profile picture"
                />
                <Typography variant="h6" fontWeight="600" color="text.primary">
                  {name || 'N/A'}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {address || 'N/A'}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {contact || 'N/A'}
                </Typography>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => setOpenEdit(true)}
                  sx={{
                    py: 1.5,
                    fontWeight: 'bold',
                    boxShadow: '0 4px 6px rgba(74, 111, 165, 0.1)',
                    '&:hover': {
                      boxShadow: '0 6px 10px rgba(74, 111, 165, 0.15)',
                      bgcolor: 'primary.dark',
                    },
                  }}
                  aria-label="edit profile"
                >
                  Edit Profile
                </Button>
              </Stack>
            </Card>
          </motion.div>

          {/* Edit Profile Modal */}
          <Modal
            open={openEdit}
            onClose={() => setOpenEdit(false)}
            aria-labelledby="edit-profile-modal"
            aria-describedby="edit-hospital-profile"
          >
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              transition={{ duration: 0.6 }}
            >
              <Box
                sx={{
                  bgcolor: 'background.paper',
                  borderRadius: 2,
                  p: 4,
                  maxWidth: 500,
                  width: '90%',
                  mx: 'auto',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                }}
              >
                <Typography id="edit-profile-modal" variant="h6" fontWeight="600" mb={3}>
                  Edit Profile
                </Typography>
                <Stack spacing={2}>
                  <TextField
                    fullWidth
                    label="Hospital Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    aria-label="hospital name"
                    sx={{ borderRadius: 2 }}
                  />
                  <TextField
                    fullWidth
                    label="Address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    aria-label="hospital address"
                    sx={{ borderRadius: 2 }}
                  />
                  <TextField
                    fullWidth
                    label="Contact"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    required
                    aria-label="hospital contact"
                    sx={{ borderRadius: 2 }}
                  />
                  <TextField
                    fullWidth
                    label="Photo URL"
                    value={photo}
                    onChange={(e) => setPhoto(e.target.value)}
                    aria-label="hospital photo URL"
                    sx={{ borderRadius: 2 }}
                  />
                  <Stack direction="row" spacing={2} justifyContent="flex-end">
                    <Button
                      variant="outlined"
                      color="secondary"
                      onClick={() => setOpenEdit(false)}
                      sx={{ borderRadius: 2 }}
                      aria-label="cancel edit"
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={handleUpdate}
                      disabled={!isChanged || loading}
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
                      aria-label="save changes"
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </Stack>
                </Stack>
              </Box>
            </motion.div>
          </Modal>

          {/* Photo View Modal */}
          <Modal
            open={openPhoto}
            onClose={() => setOpenPhoto(false)}
            aria-labelledby="photo-view-modal"
            aria-describedby="view-hospital-profile-picture"
          >
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              transition={{ duration: 0.6 }}
            >
              <Box
                sx={{
                  bgcolor: 'background.paper',
                  borderRadius: 2,
                  p: 2,
                  maxWidth: 600,
                  width: '90%',
                  mx: 'auto',
                  position: 'relative',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                }}
              >
                <IconButton
                  onClick={() => setOpenPhoto(false)}
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    bgcolor: 'grey.200',
                    '&:hover': { bgcolor: 'grey.300' },
                  }}
                  aria-label="close photo modal"
                >
                  <CloseIcon />
                </IconButton>
                <img
                  src={photo || 'https://via.placeholder.com/400'}
                  alt="Hospital profile"
                  style={{
                    width: '100%',
                    height: 'auto',
                    borderRadius: 8,
                    display: 'block',
                  }}
                />
              </Box>
            </motion.div>
          </Modal>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default MyProfile