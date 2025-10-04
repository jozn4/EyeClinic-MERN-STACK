import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  styled,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import { CloudUpload as CloudUploadIcon } from '@mui/icons-material';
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

const AddMedicine = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [details, setDetails] = useState('');
  const [photo, setPhoto] = useState(null);
  const [price, setPrice] = useState('');
  const [fileName, setFileName] = useState('No file chosen');
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(false);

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

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        notify('Please upload an image file', 'error');
        return;
      }
      setPhoto(file);
      setFileName(file.name);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleReset = () => {
    setName('');
    setDetails('');
    setPhoto(null);
    setPrice('');
    setFileName('No file chosen');
    setPhotoPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const mid = sessionStorage.getItem('mid');
    if (!mid) {
      notify('Please log in to add a medicine', 'error');
      navigate('/login');
      return;
    }
    if (!name.trim() || !details.trim() || !price || price <= 0) {
      notify('Please fill all fields with valid data', 'error');
      return;
    }
    setLoading(true);
    const data = new FormData();
    data.append('medicineName', name);
    data.append('medicineDetails', details);
    data.append('medicinePhoto', photo);
    data.append('medicinePrice', price);
    data.append('medicalshopId', mid);

    try {
      const res = await axios.post('http://localhost:5000/Medicine/', data);
      notify('Medicine added successfully!');
      handleReset();
    } catch (error) {
      console.error('Error adding medicine:', error);
      const message =
        error.response?.status === 400
          ? 'Invalid data provided'
          : error.response?.status === 500
          ? 'Server error, please try again later'
          : 'Error adding medicine';
      notify(message, 'error');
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
            <Paper sx={{ p: 3, mb: 4 }}>
              <Typography variant="h4" fontWeight="bold" color="primary.dark">
                ClearSight: Add New Medicine
              </Typography>
            </Paper>
          </motion.div>

          {/* Form */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Paper
              sx={{ p: 4, maxWidth: 600, mx: 'auto' }}
              component="form"
              onSubmit={handleSubmit}
              aria-describedby="add-medicine-form"
            >
              <motion.div variants={fadeInUp}>
                <Stack spacing={3}>
                  <TextField
                    fullWidth
                    label="Medicine Name"
                    variant="outlined"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    aria-label="medicine name"
                    disabled={loading}
                  />
                  <TextField
                    fullWidth
                    label="Details"
                    variant="outlined"
                    multiline
                    rows={4}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    required
                    aria-label="medicine details"
                    disabled={loading}
                  />
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <motion.div variants={fadeInUp} whileHover={{ scale: 1.05 }}>
                        <Button
                          component="label"
                          variant="contained"
                          color="primary"
                          startIcon={<CloudUploadIcon />}
                          disabled={loading}
                          aria-label="upload medicine photo"
                        >
                          Upload Photo
                          <VisuallyHiddenInput
                            type="file"
                            onChange={handleFileChange}
                            accept="image/*"
                          />
                        </Button>
                      </motion.div>
                      <Typography variant="body2" color="text.secondary">
                        {fileName}
                      </Typography>
                    </Box>
                    {photoPreview && (
                      <motion.div variants={fadeInUp}>
                        <Box
                          component="img"
                          src={photoPreview}
                          alt="Medicine photo preview"
                          sx={{
                            width: '100%',
                            maxWidth: 200,
                            height: 'auto',
                            borderRadius: 2,
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                          }}
                        />
                      </motion.div>
                    )}
                  </Box>
                  <TextField
                    fullWidth
                    label="Price"
                    variant="outlined"
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                    InputProps={{
                      startAdornment: (
                        <Typography color="text.secondary" sx={{ mr: 1 }}>
                          ₹
                        </Typography>
                      ),
                    }}
                    inputProps={{ min: 0 }}
                    aria-label="medicine price"
                    disabled={loading}
                  />
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <motion.div variants={fadeInUp} whileHover={{ scale: 1.05 }}>
                      <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                        fullWidth
                        size="large"
                        disabled={loading}
                        sx={{ fontWeight: 'bold' }}
                        aria-label="add medicine"
                      >
                        {loading ? 'Adding...' : 'Add Medicine'}
                      </Button>
                    </motion.div>
                    <motion.div variants={fadeInUp} whileHover={{ scale: 1.05 }}>
                      <Button
                        variant="outlined"
                        color="primary"
                        fullWidth
                        size="large"
                        onClick={handleReset}
                        disabled={loading}
                        sx={{ fontWeight: 'bold' }}
                        aria-label="cancel and reset form"
                      >
                        Cancel
                      </Button>
                    </motion.div>
                  </Box>
                </Stack>
              </motion.div>
            </Paper>
          </motion.div>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default AddMedicine;