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
  ThemeProvider,
  createTheme,
  Chip,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { Refresh as RefreshIcon } from '@mui/icons-material';
import { format, isValid } from 'date-fns';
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
    status: {
      processing: '#1976d2',
      packed: '#388e3c',
      ready: '#ffa000',
      delivered: '#7b1fa2',
      pending: '#9e9e9e',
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

// Helper function to validate date
const isValidDate = (date) => {
  const parsedDate = new Date(date);
  return isValid(parsedDate) && !isNaN(parsedDate);
};

// DataGrid columns
const getColumns = (theme) => [
  {
    field: 'id',
    headerName: 'ID',
    width: 80,
    renderHeader: () => (
      <Typography fontWeight="bold" color="primary.main">
        ID
      </Typography>
    ),
  },
  {
    field: 'userName',
    headerName: 'Patient Name',
    flex: 1,
    renderHeader: () => (
      <Typography fontWeight="bold" color="primary.main">
        Patient Name
      </Typography>
    ),
    renderCell: (params) => (
      <Typography variant="body2" fontWeight="500" color="text.primary">
        {params.value || 'N/A'}
      </Typography>
    ),
  },
  {
    field: 'medicinebookingDate',
    headerName: 'Date',
    flex: 1,
    renderHeader: () => (
      <Typography fontWeight="bold" color="primary.main">
        Date
      </Typography>
    ),
    renderCell: (params) => {
      const dateValue = params.value;
      if (!dateValue || !isValidDate(dateValue)) {
        console.warn('Invalid medicinebookingDate:', {
          bookingId: params.row._id,
          dateValue,
          type: typeof dateValue,
        });
        return (
          <Typography variant="body2" color="text.secondary">
            N/A
          </Typography>
        );
      }
      return (
        <Typography variant="body2" color="text.secondary">
          {format(new Date(dateValue), 'MMM dd, yyyy')}
        </Typography>
      );
    },
  },
  {
    field: 'medicinebookingAmount',
    headerName: 'Amount',
    width: 120,
    renderHeader: () => (
      <Typography fontWeight="bold" color="primary.main">
        Amount
      </Typography>
    ),
    renderCell: (params) => (
      <Typography fontWeight="600" color="secondary.main">
        ₹{params.value || '0'}
      </Typography>
    ),
  },
  {
    field: 'prescription',
    headerName: 'Prescription',
    width: 140,
    renderHeader: () => (
      <Typography fontWeight="bold" color="primary.main">
        Prescription
      </Typography>
    ),
    renderCell: (params) => (
      <Chip
        label={params.value ? 'Available' : 'Not Available'}
        size="small"
        sx={{
          backgroundColor: params.value ? 'primary.light' : 'error.light',
          color: params.value ? 'primary.dark' : 'error.dark',
          width: '100%',
        }}
      />
    ),
  },
  {
    field: 'medicinebookingStatus',
    headerName: 'Status',
    width: 160,
    renderHeader: () => (
      <Typography fontWeight="bold" color="primary.main">
        Status
      </Typography>
    ),
    renderCell: (params) => {
      const status = Number(params.value);
      const statusConfig = {
        0: { label: 'Processing', color: theme.palette.status.processing },
        1: { label: 'Packed', color: theme.palette.status.packed },
        2: { label: 'Ready', color: theme.palette.status.ready },
        3: { label: 'Delivered', color: theme.palette.status.delivered },
      };
      const { label, color } = statusConfig[status] || {
        label: 'Pending',
        color: theme.palette.status.pending,
      };
      return (
        <Chip
          label={label}
          size="small"
          sx={{
            backgroundColor: `${color}20`,
            color,
            border: `1px solid ${color}`,
            width: '100%',
          }}
        />
      );
    },
  },
];

const ViewBooking = () => {
  const mid = sessionStorage.getItem('mid');
  const navigate = useNavigate();
  const [medicinebookingDatas, setBookingDatas] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = useMemo(() => getColumns(theme), []);

  const bookingDatasWithId = useMemo(
    () =>
      medicinebookingDatas.map((row, index) => ({
        ...row,
        id: index + 1,
        userName: row.userId?.userName || row.userName || 'N/A',
        medicinebookingDate: row.medicinebookingDate || null,
        medicinebookingAmount: row.medicinebookingAmount || 0,
        prescription: row.prescription || '',
        medicinebookingStatus: row.medicinebookingStatus ?? null,
      })),
    [medicinebookingDatas]
  );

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
      notify('Please log in to view bookings');
      navigate('/login');
      return;
    }
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5000/GetMedicalshopbooking/${mid}`);
      console.log('Medicine Booking Response:', res.data);
      setBookingDatas(res.data.medicinebooking || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      notify('Failed to load bookings');
      setBookingDatas([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetchAll();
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
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h4" fontWeight="bold" color="primary.dark">
                  ClearSight Medicine Bookings
                </Typography>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<RefreshIcon />}
                    onClick={handleFetchAll}
                    disabled={loading}
                    sx={{ fontWeight: 'bold' }}
                    aria-label="refresh bookings"
                  >
                    Refresh
                  </Button>
                </motion.div>
              </Box>
            </Paper>
          </motion.div>

          {/* DataGrid */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Paper sx={{ p: 2, maxWidth: '1200px', mx: 'auto' }}>
              {loading ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant="body1" color="text.secondary">
                    Loading bookings...
                  </Typography>
                </Box>
              ) : bookingDatasWithId.length === 0 ? (
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    py: 4,
                  }}
                  aria-describedby="no-bookings"
                >
                  <Typography id="no-bookings" variant="h6" color="text.secondary" mb={1}>
                    No Bookings Found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    There are currently no medicine bookings.
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ height: 600, width: '100%' }}>
                  <DataGrid
                    rows={bookingDatasWithId}
                    columns={columns}
                    loading={loading}
                    initialState={{
                      pagination: {
                        paginationModel: { pageSize: 10 },
                      },
                    }}
                    pageSizeOptions={[5, 10, 25]}
                    disableRowSelectionOnClick
                    aria-describedby="medicine-bookings-grid"
                    sx={{
                      '& .MuiDataGrid-columnHeaders': {
                        backgroundColor: 'grey.100',
                      },
                      '& .MuiDataGrid-virtualScroller': {
                        backgroundColor: 'background.paper',
                      },
                    }}
                  />
                </Box>
              )}
            </Paper>
          </motion.div>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default ViewBooking;