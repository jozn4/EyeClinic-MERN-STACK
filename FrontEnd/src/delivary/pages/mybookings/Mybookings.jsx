import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import {
  Box,
  Container,
  Typography,
  Button,
  Paper,
  Stack,
  Chip,
  LinearProgress,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
  LocalShipping as LocalShippingIcon,
  DoneAll as DoneAllIcon,
  HourglassEmpty as ProcessingIcon,
  Inventory as PackedIcon,
  CheckCircle as ReadyIcon,
  ShoppingBasket as PickedIcon,
  DeliveryDining as OutForDeliveryIcon,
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
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadialus: 3,
          height: 6,
        },
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: 'none',
          '& .MuiDataGrid-cell': {
            padding: '8px',
            display: 'flex',
            alignItems: 'center',
          },
          '& .MuiDataGrid-columnHeader': {
            backgroundColor: '#f7fafc',
            fontWeight: 'bold',
            fontSize: '0.875rem',
          },
          '& .MuiDataGrid-row': {
            '&:hover': {
              backgroundColor: '#f1f5f9',
            },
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
      staggerChildren: 0.2,
    },
  },
};

const statusConfig = {
  0: { text: 'Processing', color: 'info', icon: <ProcessingIcon /> },
  1: { text: 'Packed', color: 'warning', icon: <PackedIcon /> },
  2: { text: 'Ready for delivery', color: 'secondary', icon: <ReadyIcon /> },
  3: { text: 'Item picked', color: 'primary', icon: <PickedIcon /> },
  4: { text: 'Out for delivery', color: 'success', icon: <OutForDeliveryIcon /> },
  5: { text: 'Delivered', color: 'default', icon: <DoneAllIcon /> },
};

const MyBooking = () => {
  const navigate = useNavigate();
  const dbid = sessionStorage.getItem('dbid');
  const [medicinebookingDatas, setBookingDatas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});
  const [statusFilter, setStatusFilter] = useState('all');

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

  const handleFetchAll = async () => {
    if (!dbid) {
      notify('Please log in to view your orders');
      navigate('/login');
      return;
    }
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/Delivaryboyitem/${dbid}`);
      setBookingDatas(response.data.medicinebooking || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      const message =
        error.response?.status === 400
          ? 'Invalid request'
          : error.response?.status === 500
          ? 'Server error, please try again later'
          : 'Error loading orders';
      notify(message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelivered = async (id) => {
    if (!dbid) {
      notify('Please log in to update orders');
      navigate('/login');
      return;
    }
    notify('Are you sure you want to mark this order as delivered?', {
      type: 'warning',
      autoClose: false,
      closeOnClick: false,
      onClick: async () => {
        try {
          setActionLoading((prev) => ({ ...prev, [id]: 'delivered' }));
          await axios.put(`http://localhost:5000/MedicineDelivered/${id}`);
          notify('Order marked as delivered!', 'success');
          handleFetchAll();
        } catch (error) {
          console.error('Error updating status:', error);
          const message =
            error.response?.status === 400
              ? 'Invalid request'
              : error.response?.status === 500
              ? 'Server error, please try again later'
              : 'Error updating status';
          notify(message);
        } finally {
          setActionLoading((prev) => ({ ...prev, [id]: false }));
        }
      },
      closeButton: true,
      onClose: () => {},
    });
  };

  const handleComplete = async (id) => {
    if (!dbid) {
      notify('Please log in to complete orders');
      navigate('/login');
      return;
    }
    notify('Are you sure you want to complete this order?', {
      type: 'warning',
      autoClose: false,
      closeOnClick: false,
      onClick: async () => {
        try {
          setActionLoading((prev) => ({ ...prev, [id]: 'completed' }));
          await axios.put(`http://localhost:5000/MedicineCompleted/${id}`);
          notify('Order completed successfully!', 'success');
          handleFetchAll();
        } catch (error) {
          console.error('Error completing order:', error);
          const message =
            error.response?.status === 400
              ? 'Invalid request'
              : error.response?.status === 500
              ? 'Server error, please try again later'
              : 'Error completing order';
          notify(message);
        } finally {
          setActionLoading((prev) => ({ ...prev, [id]: false }));
        }
      },
      closeButton: true,
      onClose: () => {},
    });
  };

  const columns = [
    {
      field: '_id',
      headerName: 'ID',
      width: 80,
      headerAlign: 'center',
      align: 'center',
      valueGetter: (params) => params.row._id.slice(-6), // Shortened ID
    },
    {
      field: 'userName',
      headerName: 'Customer',
      flex: 1,
      renderCell: (params) => (
        <Typography fontWeight="medium">
          {params.row.userId?.userName || 'N/A'}
        </Typography>
      ),
    },
    {
      field: 'userAddress',
      headerName: 'Address',
      flex: 1.5,
      renderCell: (params) => (
        <Typography variant="body2" color="text.secondary">
          {params.row.userId?.userAddress || 'N/A'}
        </Typography>
      ),
    },
    {
      field: 'userPlaceName',
      headerName: 'Place',
      flex: 1,
      renderCell: (params) => (
        <Typography variant="body2" color="text.secondary">
          {params.row.userId?.userPlaceName || 'N/A'}
        </Typography>
      ),
    },
    {
      field: 'medicinebookingDate',
      headerName: 'Date',
      flex: 1,
      valueFormatter: (params) =>
        params.value ? new Date(params.value).toLocaleDateString() : 'N/A',
    },
    {
      field: 'medicinebookingAmount',
      headerName: 'Amount',
      flex: 1,
      renderCell: (params) => (
        <Typography fontWeight="bold">
          ₹{params.value || 'N/A'}
        </Typography>
      ),
    },
    {
      field: 'medicinebookingStatus',
      headerName: 'Status',
      flex: 1,
      renderCell: (params) => {
        const status = Number(params.value);
        const config = statusConfig[status] || statusConfig[5];
        return (
          <Chip
            icon={config.icon}
            label={config.text}
            color={config.color}
            variant="outlined"
            sx={{ fontWeight: 'bold', borderWidth: 2 }}
            aria-label={`status ${config.text}`}
          />
        );
      },
    },
    {
      field: 'action',
      headerName: 'Action',
      flex: 1,
      renderCell: (params) => {
        const status = Number(params.row.medicinebookingStatus);
        return (
          <Stack direction="row" spacing={1}>
            {status === 3 && (
              <Button
                variant="contained"
                color="primary"
                startIcon={<LocalShippingIcon />}
                onClick={() => handleDelivered(params.row._id)}
                disabled={actionLoading[params.row._id] === 'delivered'}
                sx={{ textTransform: 'none' }}
                aria-label="mark order as delivered"
              >
                {actionLoading[params.row._id] === 'delivered' ? 'Marking...' : 'Mark Delivered'}
              </Button>
            )}
            {status === 4 && (
              <Button
                variant="contained"
                color="secondary"
                startIcon={<DoneAllIcon />}
                onClick={() => handleComplete(params.row._id)}
                disabled={actionLoading[params.row._id] === 'completed'}
                sx={{ textTransform: 'none' }}
                aria-label="complete order"
              >
                {actionLoading[params.row._id] === 'completed' ? 'Completing...' : 'Complete'}
              </Button>
            )}
          </Stack>
        );
      },
    },
  ];

  const filteredBookings =
    statusFilter === 'all'
      ? medicinebookingDatas
      : medicinebookingDatas.filter(
          (booking) => Number(booking.medicinebookingStatus) === Number(statusFilter)
        );

  useEffect(() => {
    handleFetchAll();
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
        <ToastContainer />
        <Container sx={{ py: 4 }}>
          {/* Header */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={{ duration: 0.6 }}
          >
            <Paper sx={{ p: 3, mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Stack direction="row" alignItems="center" spacing={2}>
                <LocalShippingIcon sx={{ fontSize: '2.5rem', color: 'primary.main' }} />
                <Typography variant="h4" fontWeight="bold" color="primary.dark">
                  ClearSight: My Delivery Orders
                </Typography>
              </Stack>
              <Stack direction="row" spacing={2}>
                <Chip
                  label={statusFilter === 'all' ? 'All Statuses' : statusConfig[statusFilter]?.text}
                  onClick={() =>
                    setStatusFilter(statusFilter === 'all' ? '0' : 'all')
                  }
                  color={statusFilter === 'all' ? 'primary' : 'default'}
                  clickable
                  aria-label="toggle status filter"
                />
                <Button
                  variant="outlined"
                  onClick={handleFetchAll}
                  disabled={loading}
                  aria-label="refresh orders"
                >
                  Refresh
                </Button>
              </Stack>
            </Paper>
          </motion.div>

          {/* DataGrid */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            transition={{ duration: 0.6 }}
          >
            {loading ? (
              <Box
                sx={{ textAlign: 'center', mt: 4, py: 4 }}
                aria-live="polite"
              >
                <LinearProgress sx={{ mb: 2 }} />
                <Typography variant="h6" color="text.secondary">
                  Loading your orders...
                </Typography>
              </Box>
            ) : filteredBookings.length === 0 ? (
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
                <LocalShippingIcon sx={{ fontSize: '4rem', color: 'action.disabled' }} />
                <Typography variant="h6" color="text.secondary">
                  No orders {statusFilter === 'all' ? 'assigned' : `with status "${statusConfig[statusFilter]?.text}"`}
                </Typography>
                <Button
                  variant="outlined"
                  onClick={handleFetchAll}
                  disabled={loading}
                  aria-label="refresh orders"
                >
                  Refresh
                </Button>
              </Paper>
            ) : (
              <Paper sx={{ p: 2 }} aria-describedby="delivery-orders-grid">
                <DataGrid
                  rows={filteredBookings}
                  columns={columns}
                  getRowId={(row) => row._id}
                  initialState={{
                    pagination: {
                      paginationModel: {
                        pageSize: 5,
                      },
                    },
                  }}
                  pageSizeOptions={[5, 10]}
                  disableRowSelectionOnClick
                  autoHeight
                  loading={loading}
                  slots={{
                    loadingOverlay: LinearProgress,
                  }}
                />
              </Paper>
            )}
          </motion.div>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default MyBooking;