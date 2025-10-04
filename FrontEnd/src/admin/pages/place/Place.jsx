import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import {
  Box,
  Container,
  Button,
  Card,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
  IconButton,
  LinearProgress,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Delete as DeleteIcon, Edit as EditIcon } from '@mui/icons-material';
import { motion } from 'framer-motion';
import 'react-toastify/dist/ReactToastify.css';

// Define the theme to match LandingPage, District, and other components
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
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '&:hover fieldset': {
              borderColor: '#4a6fa5',
            },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#e2e8f0',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#4a6fa5',
          },
        },
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: 'none',
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: '#4a6fa5',
            color: 'black',
            fontWeight: 'bold',
          },
          '& .MuiDataGrid-cell': {
            borderBottom: '1px solid #e2e8f0',
          },
          '& .MuiDataGrid-row': {
            '&:hover': {
              backgroundColor: '#f1f5f9',
            },
            '&.Mui-selected': {
              backgroundColor: '#e6f0fa',
              '&:hover': {
                backgroundColor: '#d9e8f8',
              },
            },
          },
          '& .MuiDataGrid-footerContainer': {
            backgroundColor: '#f7fafc',
          },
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
      staggerChildren: 0.2,
    },
  },
};

const Place = () => {
  const navigate = useNavigate();
  const [place, setPlace] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [placeId, setPlaceId] = useState(null);
  const [placeDatas, setPlaceDatas] = useState([]);
  const [districtDatas, setDistrictDatas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState({});
  const [showForm, setShowForm] = useState(false);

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

  const columns = [
    {
      field: 'id',
      headerName: 'ID',
      flex: 0.5,
      headerAlign: 'center',
      align: 'center',
      ariaLabel: 'row number',
    },
    {
      field: 'placeName',
      headerName: 'Place Name',
      flex: 1,
      editable: false,
    },
    {
      field: 'districtName',
      headerName: 'District Name',
      flex: 1,
      editable: false,
    },
    {
      field: 'action',
      headerName: 'Actions',
      flex: 0.5,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <IconButton
              color="error"
              onClick={() => handleDelete(params.row._id)}
              disabled={deleteLoading[params.row._id]}
              aria-label="delete place"
            >
              <DeleteIcon />
            </IconButton>
          </motion.div>
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <IconButton
              color="primary"
              onClick={() => handleFetchOne(params.row._id)}
              aria-label="edit place"
            >
              <EditIcon />
            </IconButton>
          </motion.div>
        </Box>
      ),
    },
  ];

  // Map placeDatas to include an incrementing id for display
  const placeDatasWithId = placeDatas.map((row, index) => ({
    ...row,
    id: index + 1,
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!place.trim()) {
      notify('Place name is required');
      return;
    }
    if (!districtId) {
      notify('Please select a district');
      return;
    }

    const data = { placeName: place, districtId };

    try {
      setFormLoading(true);
      if (placeId) {
        await axios.put(`http://localhost:5000/PlacePut/${placeId}`, data);
        notify('Place updated successfully!', 'success');
      } else {
        await axios.post('http://localhost:5000/Place/', data);
        notify('Place added successfully!', 'success');
      }
      handleFetchAll();
      setPlace('');
      setDistrictId('');
      setPlaceId(null);
      setShowForm(false);
    } catch (error) {
      console.error('Error saving place:', error);
      const message =
        error.response?.status === 400
          ? 'Invalid request'
          : error.response?.status === 500
          ? 'Server error, please try again later'
          : 'Error saving place';
      notify(message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleFetchAll = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get('http://localhost:5000/Place/');
      setPlaceDatas(
        (response.data.place || []).map((row) => ({
          ...row,
          districtName: row.districtId?.districtName || 'Unknown',
        }))
      );
    } catch (error) {
      console.error('Error fetching places:', error);
      const message =
        error.response?.status === 400
          ? 'Invalid request'
          : error.response?.status === 500
          ? 'Server error, please try again later'
          : 'Error loading places';
      notify(message);
      setPlaceDatas([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFetchOne = async (id) => {
    try {
      const response = await axios.get(`http://localhost:5000/Place/${id}`);
      const { _id, placeName, districtId } = response.data.place || {};
      if (!_id || !placeName) throw new Error('Invalid place data');
      setPlaceId(_id);
      setPlace(placeName);
      setDistrictId(districtId?._id || districtId || '');
      setShowForm(true);
    } catch (error) {
      console.error('Error fetching place:', error);
      notify('Error loading place');
    }
  };

  const handleDelete = (id) => {
    notify('Are you sure you want to delete this place?', {
      type: 'warning',
      autoClose: false,
      closeOnClick: false,
      onClick: async () => {
        try {
          setDeleteLoading((prev) => ({ ...prev, [id]: true }));
          await axios.delete(`http://localhost:5000/Place/${id}`);
          notify('Place deleted successfully!', 'success');
          handleFetchAll();
        } catch (error) {
          console.error('Error deleting place:', error);
          const message =
            error.response?.status === 400
              ? 'Invalid request'
              : error.response?.status === 500
              ? 'Server error, please try again later'
              : 'Error deleting place';
          notify(message);
        } finally {
          setDeleteLoading((prev) => ({ ...prev, [id]: false }));
        }
      },
      closeButton: true,
      onClose: () => {},
    });
  };

  const handleFetchDistrictAll = async () => {
    try {
      const response = await axios.get('http://localhost:5000/District/');
      setDistrictDatas(response.data.district || []);
    } catch (error) {
      console.error('Error fetching districts:', error);
      notify('Error loading districts');
    }
  };

  const handleShow = () => {
    setShowForm(!showForm);
    if (showForm) {
      setPlace('');
      setDistrictId('');
      setPlaceId(null);
    }
  };

  useEffect(() => {
   
    handleFetchAll();
    handleFetchDistrictAll();
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{  minHeight: '100vh', py: 4 }}>
        <ToastContainer />
        <Container maxWidth="md">
          {/* Header */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={{ duration: 0.6 }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
              <Typography variant="h4" fontWeight="bold" color="primary.dark">
                ClearSight: Place Management
              </Typography>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  onClick={handleShow}
                  variant="contained"
                  color={showForm ? 'error' : 'primary'}
                  sx={{ fontWeight: 'bold', px: 3 }}
                  aria-label={showForm ? 'cancel form' : 'add place'}
                >
                  {showForm ? 'Cancel' : 'Add Place'}
                </Button>
              </motion.div>
            </Box>
          </motion.div>

          {/* Form */}
          {showForm && (
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              transition={{ duration: 0.5 }}
            >
              <Card sx={{ p: 3, mb: 4 }} component="form" onSubmit={handleSubmit}>
                <Typography variant="h6" fontWeight="bold" mb={2}>
                  {placeId ? 'Update Place' : 'Add New Place'}
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: 'center' }}>
                  <FormControl fullWidth>
                    <InputLabel id="district-select-label">District</InputLabel>
                    <Select
                      labelId="district-select-label"
                      label="District"
                      value={districtId}
                      onChange={(e) => setDistrictId(e.target.value)}
                      disabled={formLoading}
                      aria-describedby="district-select"
                    >
                      <MenuItem value="" disabled>
                        Select a district
                      </MenuItem>
                      {districtDatas.map((row) => (
                        <MenuItem key={row._id} value={row._id}>
                          {row.districtName}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <TextField
                    fullWidth
                    size="medium"
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                    label="Place Name"
                    variant="outlined"
                    required
                    disabled={formLoading}
                    aria-describedby="place-name-input"
                  />
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      disabled={formLoading}
                      sx={{ fontWeight: 'bold', px: 3, minWidth: 120, height: 56 }}
                      aria-label={placeId ? 'update place' : 'submit place'}
                    >
                      {formLoading ? 'Saving...' : placeId ? 'Update' : 'Submit'}
                    </Button>
                  </motion.div>
                </Stack>
              </Card>
            </motion.div>
          )}

          {/* DataGrid */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            transition={{ duration: 0.6 }}
          >
            {isLoading ? (
              <Box sx={{ textAlign: 'center', mt: 4, py: 4 }} aria-live="polite">
                <LinearProgress sx={{ mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  Loading places...
                </Typography>
              </Box>
            ) : placeDatas.length === 0 ? (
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
                <Typography variant="h6" color="text.secondary">
                  No places available
                </Typography>
                <Button
                  variant="outlined"
                  onClick={handleFetchAll}
                  disabled={isLoading}
                  aria-label="refresh places"
                >
                  Refresh
                </Button>
              </Paper>
            ) : (
              <Paper sx={{ width: '100%' }} aria-describedby="places-grid">
                <DataGrid
                  rows={placeDatasWithId}
                  columns={columns}
                  getRowId={(row) => row._id}
                  autoHeight
                  loading={isLoading}
                  initialState={{ pagination: { paginationModel: { pageSize: 5 } } }}
                  pageSizeOptions={[5, 10, 25]}
                  disableRowSelectionOnClick
                />
              </Paper>
            )}
          </motion.div>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default Place;