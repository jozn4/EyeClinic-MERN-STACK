import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import {
  Box,
  Container,
  Paper,
  Typography,
  Button,
  Stack,
  Avatar,
  Chip,
  ThemeProvider,
  createTheme,
  Modal,
  IconButton,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
  MedicalServices as MedicalServicesIcon,
  LocalPharmacy as LocalPharmacyIcon,
  Add as AddIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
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
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: 'none',
          backgroundColor: 'background.paper',
        },
        columnHeaders: {
          backgroundColor: 'grey.100',
          borderBottom: `1px solid`,
          borderColor: 'grey.200',
        },
        row: {
          '&:hover': {
            backgroundColor: 'grey.100',
          },
        },
        cell: {
          borderBottom: `1px solid`,
          borderColor: 'grey.200',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 500,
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

// DataGrid columns
const getColumns = (theme, handleOpenPhoto) => [
  {
    field: 'id',
    headerName: 'ID',
    flex: 0.5,
    headerAlign: 'center',
    align: 'center',
    renderHeader: () => (
      <Typography fontWeight="bold" color="primary.main">
        ID
      </Typography>
    ),
  },
  {
    field: 'medicineName',
    headerName: 'Medicine Name',
    flex: 1,
    editable: true,
    renderHeader: () => (
      <Typography fontWeight="bold" color="primary.main">
        Medicine Name
      </Typography>
    ),
    renderCell: (params) => (
      <Typography fontWeight="medium" color="text.primary">
        {params.value || 'N/A'}
      </Typography>
    ),
  },
  {
    field: 'medicineDetails',
    headerName: 'Details',
    flex: 1.5,
    editable: true,
    renderHeader: () => (
      <Typography fontWeight="bold" color="primary.main">
        Details
      </Typography>
    ),
    renderCell: (params) => (
      <Typography variant="body2" color="text.secondary">
        {params.value || 'N/A'}
      </Typography>
    ),
  },
  {
    field: 'medicinePhoto',
    headerName: 'Photo',
    flex: 0.5,
    editable: true,
    headerAlign: 'center',
    align: 'center',
    renderHeader: () => (
      <Typography fontWeight="bold" color="primary.main">
        Photo
      </Typography>
    ),
    renderCell: (params) => (
      <Avatar
        src={params.value || 'https://via.placeholder.com/40'}
        alt={`Photo of ${params.row.medicineName || 'medicine'}`}
        sx={{
          width: 40,
          height: 40,
          border: `2px solid`,
          borderColor: 'primary.main',
          cursor: params.value ? 'pointer' : 'default',
        }}
        onClick={() => params.value && handleOpenPhoto(params.value)}
        aria-label={`view photo of ${params.row.medicineName || 'medicine'}`}
      />
    ),
  },
  {
    field: 'medicinePrice',
    headerName: 'Price',
    flex: 0.7,
    editable: true,
    headerAlign: 'center',
    align: 'center',
    renderHeader: () => (
      <Typography fontWeight="bold" color="primary.main">
        Price
      </Typography>
    ),
    renderCell: (params) => (
      <Chip
        label={`₹${params.value || '0'}`}
        color="primary"
        variant="outlined"
        sx={{ fontWeight: 500 }}
      />
    ),
  },
  {
    field: 'action',
    headerName: 'Action',
    flex: 0.8,
    headerAlign: 'center',
    align: 'center',
    renderHeader: () => (
      <Typography fontWeight="bold" color="primary.main">
        Action
      </Typography>
    ),
    renderCell: (params) => (
      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
        <Button
          variant="contained"
          color="primary"
          startIcon={<LocalPharmacyIcon />}
          onClick={() => params.row._id && params.api.getRow(params.id).setStock(params.row._id)}
          sx={{ fontWeight: 'bold' }}
          aria-label={`manage stock for ${params.row.medicineName || 'medicine'}`}
        >
          Stock
        </Button>
      </motion.div>
    ),
  },
];

const ViewMedicine = () => {
  const navigate = useNavigate();
  const mid = sessionStorage.getItem('mid');
  const [medicineDatas, setMedicineDatas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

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

  const handleFetchAll = async () => {
    if (!mid) {
      notify('Please log in to view medicines');
      navigate('/login');
      return;
    }
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5000/MedicineFilter/${mid}`);
      setMedicineDatas(res.data.medicine || []);
    } catch (error) {
      console.error('Error fetching medicines:', error);
      notify('Failed to load medicines');
      setMedicineDatas([]);
    } finally {
      setLoading(false);
    }
  };

  const setStock = (id) => {
    navigate(`/medicalshop/stock/${id}`);
  };

  const handleAddNew = () => {
    navigate('/medicalshop/addmedicine');
  };

  const handleOpenPhoto = (photo) => {
    setSelectedPhoto(photo);
  };

  const handleClosePhoto = () => {
    setSelectedPhoto(null);
  };

  useEffect(() => {
    handleFetchAll();
  }, [mid]);

  const columns = useMemo(() => getColumns(theme, handleOpenPhoto), []);

  const medicineDatasWithId = useMemo(
    () =>
      medicineDatas.map((row, index) => ({
        ...row,
        id: index + 1,
        medicineName: row.medicineName || 'N/A',
        medicineDetails: row.medicineDetails || 'N/A',
        medicinePhoto: row.medicinePhoto || '',
        medicinePrice: row.medicinePrice || 0,
        setStock,
      })),
    [medicineDatas]
  );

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
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <MedicalServicesIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                  <Typography variant="h4" fontWeight="bold" color="primary.dark">
                    ClearSight Medicine Inventory
                  </Typography>
                </Box>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outlined"
                    color="primary"
                    onClick={handleFetchAll}
                    disabled={loading}
                    sx={{ fontWeight: 'bold' }}
                    aria-label="refresh medicines"
                  >
                    Refresh
                  </Button>
                </motion.div>
              </Box>
            </Paper>
          </motion.div>

          {/* DataGrid and Add Button */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Stack spacing={3}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<AddIcon />}
                    onClick={handleAddNew}
                    sx={{ fontWeight: 'bold' }}
                    aria-label="add new medicine"
                  >
                    Add New Medicine
                  </Button>
                </motion.div>
              </Box>
              <Paper sx={{ width: '100%' }}>
                {loading ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="body1" color="text.secondary">
                      Loading medicines...
                    </Typography>
                  </Box>
                ) : medicineDatasWithId.length === 0 ? (
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      py: 4,
                    }}
                    aria-describedby="no-medicines"
                  >
                    <MedicalServicesIcon sx={{ fontSize: 60, color: 'grey.400', mb: 2 }} />
                    <Typography id="no-medicines" variant="h6" color="text.secondary" mb={1}>
                      No Medicines Found
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Add medicines to your inventory to get started.
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ width: '100%', height: 600 }}>
                    <DataGrid
                      rows={medicineDatasWithId}
                      columns={columns}
                      loading={loading}
                      initialState={{
                        pagination: {
                          paginationModel: { pageSize: 8 },
                        },
                      }}
                      pageSizeOptions={[5, 8, 10]}
                      disableRowSelectionOnClick
                      aria-describedby="medicine-inventory-grid"
                    />
                  </Box>
                )}
              </Paper>

              {/* Stats Section */}
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                <motion.div variants={fadeInUp} style={{ flex: 1, minWidth: 200 }}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h6" color="text.secondary">
                      Total Medicines
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" color="primary.main">
                      {medicineDatas.length}
                    </Typography>
                  </Paper>
                </motion.div>
                {/* Uncomment to enable Average Price stat */}
                {/* <motion.div variants={fadeInUp} style={{ flex: 1, minWidth: 200 }}>
                  <Paper sx={{ p: 2, textAlign: 'center' }}>
                    <Typography variant="h6" color="text.secondary">
                      Average Price
                    </Typography>
                    <Typography variant="h4" fontWeight="bold" color="primary.main">
                      {medicineDatas.length > 0
                        ? `₹${(
                            medicineDatas.reduce(
                              (sum, item) => sum + (parseFloat(item.medicinePrice) || 0),
                              0
                            ) / medicineDatas.length
                          ).toFixed(2)}`
                        : '₹0.00'}
                    </Typography>
                  </Paper>
                </motion.div> */}
              </Box>
            </Stack>
          </motion.div>

          {/* Photo Modal */}
          <Modal
            open={!!selectedPhoto}
            onClose={handleClosePhoto}
            aria-labelledby="medicine-photo-modal"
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
                onClick={handleClosePhoto}
                aria-label="close photo modal"
              >
                <CloseIcon />
              </IconButton>
              <Box
                component="img"
                src={selectedPhoto || 'https://via.placeholder.com/400'}
                alt="Medicine photo"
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

export default ViewMedicine;