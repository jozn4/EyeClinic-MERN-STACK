import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Paper,
  Select,
  TextField,
  Typography,
  ThemeProvider,
  createTheme,
  Grid,
  Avatar,
  Stack,
  Divider,
  InputAdornment,
  IconButton
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Home as HomeIcon,
  Call as CallIcon,
  Visibility,
  VisibilityOff,
  CloudUpload as CloudUploadIcon,
  Lock as LockIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Create theme to match Login, LandingPage, and Navbar
const theme = createTheme({
  palette: {
    primary: {
      main: '#4a6fa5',
      light: '#7a9cc6',
      dark: '#2c4a7a',
      contrastText: '#ffffff'
    },
    secondary: {
      main: '#50c9ba',
      light: '#82f7e9',
      dark: '#00978a',
      contrastText: '#ffffff'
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
    }
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h5: {
      fontWeight: 600,
      fontSize: '1.5rem',
    },
    subtitle1: {
      fontWeight: 500,
      fontSize: '1rem',
    },
    body1: {
      fontSize: '0.875rem',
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
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 6px rgba(74, 111, 165, 0.1)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '& fieldset': {
              borderColor: '#e2e8f0',
              borderWidth: 1,
            },
            '&:hover fieldset': {
              borderColor: '#cbd5e0',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#4a6fa5',
              borderWidth: 1,
            },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '& fieldset': {
              borderColor: '#e2e8f0',
              borderWidth: 1,
            },
            '&:hover fieldset': {
              borderColor: '#cbd5e0',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#4a6fa5',
              borderWidth: 1,
            },
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: '1px solid #e2e8f0',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.05)',
        },
      },
    },
  },
});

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

const DeliveryBoyRegistration = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [placeDatas, setPlaceDatas] = useState([]);
  const [distractDatas, setDistrictDatas] = useState([]);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [districtid, setDistrictId] = useState('');
  const [placeid, setPlaceId] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [photo, setPhoto] = useState(null);
  const [proof, setProof] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [proofPreview, setProofPreview] = useState('');

  const notify = (msg, type = 'success') => {
    const options = {
      position: 'top-right',
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: 'colored',
      transition: Bounce,
    };
    toast[type](msg, options);
  };

  const handleClickShowPassword = () => setShowPassword((show) => !show);

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const handleMouseUpPassword = (event) => {
    event.preventDefault();
  };

  const handleFetchPlace = (id) => {
    setDistrictId(id);
    axios.get(`http://localhost:5000/PlaceFilter/${id}`).then((res) => {
      setPlaceDatas(res.data.place);
    });
  };

  const handleFetchDistrict = () => {
    axios.get('http://localhost:5000/District/').then((res) => {
      setDistrictDatas(res.data.district);
    });
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProofChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setProof(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !address || !districtid || !placeid || !contact || !email || !password || !photo || !proof) {
      notify('Please fill in all required fields and upload both photo and proof', 'error');
      return;
    }

    const data = new FormData();
    data.append('delivaryboyName', name);
    data.append('delivaryboyAddress', address);
    data.append('delivaryboyContact', contact);
    data.append('delivaryboyEmail', email);
    data.append('delivaryboyPassword', password);
    data.append('placeId', placeid);
    data.append('delivaryboyPhoto', photo);
    data.append('delivaryboyProof', proof);

    axios
      .post('http://localhost:5000/Delivaryboy/', data)
      .then((res) => {
        notify('Registration completed successfully', 'success');
        handleFetchDistrict();
        setName('');
        setAddress('');
        setDistrictId('');
        setPlaceId('');
        setContact('');
        setEmail('');
        setPassword('');
        setPhoto(null);
        setProof(null);
        setPhotoPreview('');
        setProofPreview('');
      })
      .catch((error) => {
        console.error('Registration error:', error);
        notify(error.response?.data?.message || 'Registration failed', 'error');
      });
  };

  useEffect(() => {
    handleFetchDistrict();
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'background.default',
          py: 4,
          px: 2,
        }}
      >
        <ToastContainer />

        <Paper
          component={motion.div}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          sx={{
            p: { xs: 3, sm: 4, md: 5 },
            borderRadius: 3,
            backgroundColor: 'background.paper',
            width: { xs: '100%', sm: '90%', md: '800px' },
            maxWidth: '100%',
          }}
        >
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack direction="row" spacing={2} alignItems="center" mb={3}>
              <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                <LockIcon fontSize="large" />
              </Avatar>
              <div>
                <Typography variant="h5" fontWeight="600">
                  Delivery Boy Registration
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Fill in your details to register
                </Typography>
              </div>
            </Stack>

            <Divider sx={{ my: 3 }} />

            <Grid container spacing={3}>
              {/* Photo and Proof Upload */}
              <Grid item xs={12} sm={3}>
                <Box display="flex" flexDirection="column" alignItems="center">
                  <Avatar
                    src={photoPreview}
                    sx={{
                      width: 100,
                      height: 100,
                      mb: 2,
                      border: '1px dashed',
                      borderColor: 'grey.300',
                    }}
                  />
                  <Button
                    variant="outlined"
                    component="label"
                    startIcon={<CloudUploadIcon />}
                    size="small"
                    sx={{ mb: 2 }}
                  >
                    Upload Photo
                    <VisuallyHiddenInput
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                    />
                  </Button>
                  <Avatar
                    src={proofPreview}
                    sx={{
                      width: 100,
                      height: 100,
                      mb: 2,
                      border: '1px dashed',
                      borderColor: 'grey.300',
                    }}
                  />
                  <Button
                    variant="outlined"
                    component="label"
                    startIcon={<CloudUploadIcon />}
                    size="small"
                  >
                    Upload Proof
                    <VisuallyHiddenInput
                      type="file"
                      accept="image/*"
                      onChange={handleProofChange}
                    />
                  </Button>
                </Box>
              </Grid>

              {/* Form Fields */}
              <Grid item xs={12} sm={9}>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Full Name"
                      variant="outlined"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonIcon color="primary" />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Email Address"
                      type="email"
                      variant="outlined"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailIcon color="primary" />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth variant="outlined">
                      <InputLabel>Password</InputLabel>
                      <OutlinedInput
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        startAdornment={
                          <InputAdornment position="start">
                            <LockIcon color="primary" />
                          </InputAdornment>
                        }
                        endAdornment={
                          <InputAdornment position="end">
                            <IconButton
                              aria-label={showPassword ? 'hide the password' : 'display the password'}
                              onClick={handleClickShowPassword}
                              onMouseDown={handleMouseDownPassword}
                              onMouseUp={handleMouseUpPassword}
                              edge="end"
                            >
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        }
                        label="Password"
                      />
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Contact Number"
                      type="tel"
                      variant="outlined"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <CallIcon color="primary" />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Address"
                      variant="outlined"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      multiline
                      rows={2}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <HomeIcon color="primary" />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>District</InputLabel>
                      <Select
                        value={districtid}
                        label="District"
                        onChange={(e) => handleFetchPlace(e.target.value)}
                      >
                        {distractDatas.map((row, index) => (
                          <MenuItem key={index} value={row._id}>
                            {row.districtName}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Place</InputLabel>
                      <Select
                        value={placeid}
                        label="Place"
                        onChange={(e) => setPlaceId(e.target.value)}
                        disabled={!districtid}
                      >
                        {placeDatas.map((row, index) => (
                          <MenuItem key={index} value={row._id}>
                            {row.placeName}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12}>
                <Box display="flex" justifyContent="flex-end">
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    size="large"
                    sx={{
                      mt: 2,
                      px: 4,
                      fontWeight: 600,
                    }}
                  >
                    Register
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Paper>
      </Box>
    </ThemeProvider>
  );
};

export default DeliveryBoyRegistration;
