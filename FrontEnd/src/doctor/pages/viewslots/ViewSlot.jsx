import React, { useEffect, useState } from 'react';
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
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { AccessTime as TimeIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import { format } from 'date-fns';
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

const ViewSlot = () => {
  const did = sessionStorage.getItem('did');
  const [doctorslotDatas, setDoctorslotDatas] = useState([]);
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

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    try {
      const [hours, minutes] = timeString.split(':');
      const date = new Date();
      date.setHours(parseInt(hours, 10), parseInt(minutes, 10));
      return format(date, 'hh:mm a');
    } catch {
      return 'N/A';
    }
  };

  const columns = [
    {
      field: 'id',
      headerName: 'ID',
      width: 100,
      headerClassName: 'header-theme',
      ariaLabel: 'slot ID',
    },
    {
      field: 'slotNumber',
      headerName: 'Slot Number',
      flex: 1,
      headerClassName: 'header-theme',
      renderCell: (params) => (
        <Typography variant="body1">{params.value || 'N/A'}</Typography>
      ),
      ariaLabel: 'slot number',
    },
    {
      field: 'slotTime',
      headerName: 'Time Slot',
      flex: 1,
      headerClassName: 'header-theme',
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', py: 2 }}>
          <TimeIcon fontSize="small" sx={{ mr: 1.5, color: 'text.secondary' }} />
          <Typography variant="body1" fontWeight={500}>
            {formatTime(params.row.slotStime)} - {formatTime(params.row.slotEtime)}
          </Typography>
        </Box>
      ),
      ariaLabel: 'time slot',
    },
  ];

  const doctorslotDatasWithId = doctorslotDatas.map((row, index) => ({
    ...row,
    id: index + 1,
    slotNumber: row.slotId?.slotNumber || 'N/A',
  }));

  const handleFetchAll = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/DoctorslotFilter/${did}`);
      setDoctorslotDatas(response.data.doctorslot || []);
    } catch (error) {
      console.error('Error fetching slots:', error);
      notify('Failed to load time slots');
      setDoctorslotDatas([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetchAll();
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
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 2,
                }}
              >
                <Typography variant="h4" fontWeight="bold" color="primary.dark">
                  ClearSight Available Time Slots
                </Typography>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<RefreshIcon />}
                    onClick={handleFetchAll}
                    disabled={loading}
                    sx={{ fontWeight: 'bold' }}
                    aria-label="refresh time slots"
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
            <Paper sx={{ p: 3, bgcolor: 'background.paper' }}>
              <Box sx={{ height: 500, width: '100%' }}>
                {doctorslotDatas.length === 0 && !loading ? (
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '100%',
                      textAlign: 'center',
                    }}
                    aria-describedby="no-slots"
                  >
                    <TimeIcon sx={{ fontSize: 60, color: 'grey.400', mb: 2 }} />
                    <Typography id="no-slots" variant="h6" color="text.secondary" mb={1}>
                      No Available Slots
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      No time slots are currently available.
                    </Typography>
                  </Box>
                ) : (
                  <DataGrid
                    rows={doctorslotDatasWithId}
                    columns={columns}
                    loading={loading}
                    initialState={{
                      pagination: {
                        paginationModel: { pageSize: 10 },
                      },
                    }}
                    pageSizeOptions={[5, 10, 25]}
                    disableRowSelectionOnClick
                    sx={{
                      '& .header-theme': {
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        fontSize: '0.875rem',
                        fontWeight: '600',
                      },
                      '& .MuiDataGrid-cell': {
                        borderBottom: `1px solid`,
                        borderColor: 'grey.200',
                        py: 1,
                      },
                      '& .MuiDataGrid-cell:focus': {
                        outline: 'none',
                      },
                      '& .MuiDataGrid-row:hover': {
                        bgcolor: 'grey.100',
                      },
                    }}
                    aria-describedby="slots-list"
                  />
                )}
              </Box>
            </Paper>
          </motion.div>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default ViewSlot;