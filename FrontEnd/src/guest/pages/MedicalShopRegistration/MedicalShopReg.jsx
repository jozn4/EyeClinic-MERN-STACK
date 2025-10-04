import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Box,
  Button,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
  ThemeProvider,
  createTheme,
  Avatar,
  Stack,
  Divider
} from '@mui/material';
import {
  Store as StoreIcon,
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

// Theme configuration matching UserRegistration
const theme = createTheme({
  palette: {
    primary: {
      main: '#3f51b5',
      light: '#757de8',
      dark: '#002984',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#f50057',
      light: '#ff5983',
      dark: '#bb002f',
    },
    background: {
      default: '#f8f9fa',
      paper: '#ffffff',
    },
    text: {
      primary: '#212529',
      secondary: '#6c757d',
    },
    grey: {
      100: '#f8f9fa',
      200: '#e9ecef',
    },
  },
  typography: {
    fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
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
      fontWeight: 500,
      textTransform: 'none',
      letterSpacing: '0.5px',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '10px 20px',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '& fieldset': {
              borderColor: '#e9ecef',
              borderWidth: 1,
            },
            '&:hover fieldset': {
              borderColor: '#adb5bd',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#3f51b5',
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
              borderColor: '#e9ecef',
              borderWidth: 1,
            },
            '&:hover fieldset': {
              borderColor: '#adb5bd',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#3f51b5',
              borderWidth: 1,
            },
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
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

const MedicalshopRegistration = () => {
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

  const handleClickShowPassword = () => setShowPassword(!showPassword);
  const handleMouseDownPassword = (event) => event.preventDefault();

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
      notify('Please fill in all required fields', 'error');
      return;
    }

    const data = new FormData();
    data.append('medicalshopName', name);
    data.append('medicalshopAddress', address);
    data.append('medicalshopContact', contact);
    data.append('medicalshopEmail', email);
    data.append('medicalshopPassword', password);
    data.append('placeId', placeid);
    data.append('medicalshopPhoto', photo);
    data.append('medicalshopProof', proof);

    axios
      .post('http://localhost:5000/Medicalshop/', data)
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
                <StoreIcon fontSize="large" />
              </Avatar>
              <div>
                <Typography variant="h5" fontWeight="600">
                  Medical Shop Registration
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Register your medical shop with the required details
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
                  {/* <Avatar
                    src={proofPreview}
                    sx={{
                      width: 100,
                      height: 100,
                      mb: 2,
                      border: '1px dashed',
                      borderColor: 'grey.300',
                    }}
                  /> */}
                  <Button
                    variant="outlined"
                    component="label"
                    startIcon={<CloudUploadIcon />}
                    size="small"
                  >
                    Upload Proof
                    <VisuallyHiddenInput
                      type="file"
                      accept="image/*,application/pdf"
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
                      label="Medical Shop Name"
                      variant="outlined"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <StoreIcon color="primary" />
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
                    <TextField
                      fullWidth
                      label="Password"
                      type={showPassword ? 'text' : 'password'}
                      variant="outlined"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LockIcon color="primary" />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={handleClickShowPassword}
                              onMouseDown={handleMouseDownPassword}
                              edge="end"
                            >
                              {showPassword ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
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

export default MedicalshopRegistration;