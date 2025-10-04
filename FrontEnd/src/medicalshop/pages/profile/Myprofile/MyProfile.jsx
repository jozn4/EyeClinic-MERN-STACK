import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import {
  Avatar,
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Modal,
  TextField,
  Stack,
  IconButton,
  styled,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import { Close as CloseIcon, CloudUpload as CloudUploadIcon } from '@mui/icons-material';
import { motion } from 'framer-motion';
import 'react-toastify/dist/ReactToastify.css';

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
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
          },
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

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

const MyProfile = () => {
  const navigate = useNavigate();
  const mid = sessionStorage.getItem('mid');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [photo, setPhoto] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [contact, setContact] = useState('');
  const [originalData, setOriginalData] = useState({});
  const [openEdit, setOpenEdit] = useState(false);
  const [openPhoto, setOpenPhoto] = useState(false);
  const [loading, setLoading] = useState(true);

  const notify = (message, type = 'success') => {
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

  const handleFetchOne = async () => {
    if (!mid) {
      notify('Please log in to view your profile', 'error');
      navigate('/login');
      return;
    }
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5000/Medicalshop/${mid}`);
      const { medicalshopName, medicalshopAddress, medicalshopPhoto, medicalshopContact } =
        res.data.medicalshop || {};

      const fetchedData = {
        medicalshopName: medicalshopName || '',
        medicalshopAddress: medicalshopAddress || '',
        medicalshopPhoto: medicalshopPhoto || '',
        medicalshopContact: medicalshopContact || '',
      };

      setName(fetchedData.medicalshopName);
      setAddress(fetchedData.medicalshopAddress);
      setPhoto(fetchedData.medicalshopPhoto);
      setPhotoPreview(fetchedData.medicalshopPhoto);
      setContact(fetchedData.medicalshopContact);
      setOriginalData(fetchedData);
    } catch (error) {
      console.error('Error fetching medicalshop data:', error);
      notify('Failed to load profile data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    if (!name.trim() || !address.trim() || !contact.trim()) {
      notify('Please fill all fields with valid data', 'error');
      return;
    }
    if (!/^\d{10}$/.test(contact)) {
      notify('Please enter a valid 10-digit contact number', 'error');
      return;
    }
    setLoading(true);
    const data = new FormData();
    data.append('medicalshopName', name);
    data.append('medicalshopAddress', address);
    if (photoFile) {
      data.append('medicalshopPhoto', photoFile);
    } else {
      data.append('medicalshopPhoto', photo);
    }
    data.append('medicalshopContact', contact);

    try {
      await axios.put(`http://localhost:5000/MedicalshopEdit/${mid}`, data);
      notify('Profile updated successfully!');
      handleFetchOne();
      setOpenEdit(false);
      setPhotoFile(null);
      setPhotoPreview(photo);
    } catch (error) {
      console.error('Error updating profile:', error);
      const message =
        error.response?.status === 400
          ? 'Invalid data provided'
          : error.response?.status === 500
          ? 'Server error, please try again later'
          : 'Error updating profile';
      notify(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        notify('Please upload an image file', 'error');
        return;
      }
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const isChanged =
    name !== originalData.medicalshopName ||
    address !== originalData.medicalshopAddress ||
    contact !== originalData.medicalshopContact ||
    photoFile !== null;

  useEffect(() => {
    handleFetchOne();
    return () => {
      if (photoPreview && photoPreview.startsWith('blob:')) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [mid]);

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
                ClearSight: My Medical Shop Profile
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
            <Paper
              sx={{ p: 4, maxWidth: 600, mx: 'auto' }}
              aria-describedby="medicalshop-profile"
            >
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
                      src={photoPreview || 'https://via.placeholder.com/100'}
                      alt={`${name || 'Medical Shop'} profile photo`}
                      sx={{
                        width: 100,
                        height: 100,
                        border: `2px solid`,
                        borderColor: 'primary.main',
                        cursor: photoPreview ? 'pointer' : 'default',
                      }}
                      onClick={() => photoPreview && setOpenPhoto(true)}
                      aria-label="view profile photo"
                    />
                  </motion.div>
                  <motion.div variants={fadeInUp}>
                    <Typography variant="h5" fontWeight="bold" color="text.primary" textAlign="center">
                      {name || 'N/A'}
                    </Typography>
                  </motion.div>
                  <motion.div variants={fadeInUp}>
                    <Typography variant="body1" color="text.secondary" textAlign="center">
                      {address || 'N/A'}
                    </Typography>
                  </motion.div>
                  <motion.div variants={fadeInUp}>
                    <Typography variant="body1" color="text.secondary" textAlign="center">
                      {contact || 'N/A'}
                    </Typography>
                  </motion.div>
                  <motion.div variants={fadeInUp} whileHover={{ scale: 1.05 }}>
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
            </Paper>
          </motion.div>

          {/* Edit Profile Modal */}
          <Modal
            open={openEdit}
            onClose={() => setOpenEdit(false)}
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
              <Typography id="edit-profile-modal" variant="h6" fontWeight="bold" mb={3}>
                Edit Profile
              </Typography>
              <Stack spacing={2}>
                <TextField
                  fullWidth
                  label="Medical Shop Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                  aria-label="medical shop name"
                />
                <TextField
                  fullWidth
                  label="Address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  disabled={loading}
                  aria-label="medical shop address"
                />
                <TextField
                  fullWidth
                  label="Contact Number"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  disabled={loading}
                  aria-label="medical shop contact"
                />
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <Button
                    component="label"
                    variant="outlined"
                    color="primary"
                    startIcon={<CloudUploadIcon />}
                    disabled={loading}
                    aria-label="upload profile photo"
                  >
                    Upload Photo
                    <VisuallyHiddenInput
                      type="file"
                      onChange={handleFileChange}
                      accept="image/*"
                    />
                  </Button>
                  {photoPreview && (
                    <Box
                      component="img"
                      src={photoPreview}
                      alt="Profile photo preview"
                      sx={{
                        width: '100%',
                        maxWidth: 200,
                        height: 'auto',
                        borderRadius: 2,
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                      }}
                    />
                  )}
                </Box>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleUpdate}
                    disabled={!isChanged || loading}
                    sx={{ fontWeight: 'bold' }}
                    aria-label="save profile changes"
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button
                    variant="outlined"
                    color="primary"
                    onClick={() => setOpenEdit(false)}
                    disabled={loading}
                    sx={{ fontWeight: 'bold' }}
                    aria-label="cancel edit profile"
                  >
                    Cancel
                  </Button>
                </Box>
              </Stack>
            </Paper>
          </Modal>

          {/* Photo Preview Modal */}
          <Modal
            open={openPhoto}
            onClose={() => setOpenPhoto(false)}
            aria-labelledby="profile-photo-modal"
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
                src={photoPreview || 'https://via.placeholder.com/400'}
                alt={`${name || 'Medical Shop'} profile photo`}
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