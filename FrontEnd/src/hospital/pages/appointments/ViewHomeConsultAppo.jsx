import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import {
  Box,
  Paper,
  Stack,
  Typography,
  Button,
  IconButton,
  ThemeProvider,
  createTheme,
  Container,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import {
  Refresh as RefreshIcon,
  Event as EventIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
  Paid as PaidIcon,
  Email as EmailIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';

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

const ViewHomeConsultAppo = () => {
  const hid = sessionStorage.getItem('hid');
  const navigate = useNavigate();
  const [homeconsultDatas, setHomeconsultDatas] = useState([]);
  const [replayedhomeconsultDatas, setReplayedHomeconsultDatas] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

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

  const baseColumns = [
    {
      field: 'id',
      headerName: 'ID',
      flex: 1,
      headerClassName: 'header-theme',
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2" fontWeight="600">
            #{params.value}
          </Typography>
        </Box>
      ),
      ariaLabel: 'appointment ID',
    },
    {
      field: 'userName',
      headerName: 'User Name',
      flex: 1.5,
      headerClassName: 'header-theme',
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PersonIcon color="primary" fontSize="small" />
          <Typography variant="body2">{params.value || 'N/A'}</Typography>
        </Box>
      ),
      ariaLabel: 'user name',
    },
    {
      field: 'homeconsultDate',
      headerName: 'Request Date',
      flex: 1.5,
      headerClassName: 'header-theme',
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <EventIcon color="primary" fontSize="small" />
          <Typography variant="body2">
            {params.value ? format(parseISO(params.value), 'MMM dd, yyyy') : 'N/A'}
          </Typography>
        </Box>
      ),
      ariaLabel: 'request date',
    },
    {
      field: 'homeconsultAmount',
      headerName: 'Amount',
      flex: 1,
      headerClassName: 'header-theme',
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PaidIcon color="warning" fontSize="small" />
          <Typography variant="body2" fontWeight="600">
            ${params.value || 'N/A'}
          </Typography>
        </Box>
      ),
      ariaLabel: 'amount',
    },
  ];

  const columns = [
    ...baseColumns,
    {
      field: 'action',
      headerName: 'Action',
      flex: 1,
      headerClassName: 'header-theme',
      renderCell: (params) => (
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Button
            onClick={() => setReplay(params.row._id)}
            variant="contained"
            color="primary"
            startIcon={<EmailIcon />}
            sx={{
              fontWeight: 'bold',
              '&:hover': { bgcolor: 'primary.dark' },
            }}
            aria-label="reply to appointment"
          >
            Reply
          </Button>
        </motion.div>
      ),
      ariaLabel: 'action',
    },
  ];

  const columnsr = [
    ...baseColumns,
    {
      field: 'homeconsultForDate',
      headerName: 'Scheduled Date',
      flex: 1.5,
      headerClassName: 'header-theme',
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <EventIcon color="success" fontSize="small" />
          <Typography variant="body2">
            {params.value ? format(parseISO(params.value), 'MMM dd, yyyy') : 'N/A'}
          </Typography>
        </Box>
      ),
      ariaLabel: 'scheduled date',
    },
    {
      field: 'homeconsultTime',
      headerName: 'Time Slot',
      flex: 1,
      headerClassName: 'header-theme',
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ScheduleIcon color="info" fontSize="small" />
          <Typography variant="body2">{formatTime(params.value)}</Typography>
        </Box>
      ),
      ariaLabel: 'time slot',
    },
  ];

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

  const homeconsultDatasWithId = homeconsultDatas.map((row, index) => ({
    ...row,
    id: index + 1,
    userName: row.userId?.userName || 'N/A',
  }));

  const replayedhomeconsultDatasWithId = replayedhomeconsultDatas.map((row, index) => ({
    ...row,
    id: index + 1,
    userName: row.userId?.userName || 'N/A',
  }));
  const fetchData = async () => {
    if (!hid) {
      notify('Hospital ID is missing. Please log in again.');
      navigate('/login');
      return;
    }
    setIsLoading(true);
    try {
      const [pendingRes, repliedRes] = await Promise.all([
        axios.get(`http://localhost:5000/HospitalHomeconsult/${hid}`),
        axios.get(`http://localhost:5000/ReplayHospitalHomeconsult/${hid}`),
      ]);
      console.log('Pending Response:', pendingRes.data);
      console.log('Replied Response:', repliedRes.data);
      // Filter pending appointments to show only homeconsultStatus === "1"
      const filteredPending = (pendingRes.data.homeconsult || []).filter(
        (appointment) => appointment.homeconsultStatus === "1"
      );
      // Filter replied appointments to show only homeconsultStatus === "2"
      const filteredReplied = (repliedRes.data.homeconsult || []).filter(
        (appointment) => appointment.homeconsultStatus === "2"
      );
      setHomeconsultDatas(filteredPending);
      setReplayedHomeconsultDatas(filteredReplied);
    } catch (error) {
      console.error('Error fetching home consultation data:', error);
      notify(
        error.response?.status === 404
          ? 'No home consultation appointments found'
          : 'Failed to load home consultation appointments'
      );
    } finally {
      setIsLoading(false);
    }
  };
  const setReplay = (id) => {
    navigate(`/Hospital/replay/${id}`);
  };

  useEffect(() => {
    fetchData();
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
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 2,
                mb: 4,
              }}
            >
              <Typography
                variant="h4"
                fontWeight="bold"
                color="primary.dark"
                textAlign={{ xs: 'center', sm: 'left' }}
              >
                ClearSight Home Consultation Appointments
              </Typography>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  onClick={fetchData}
                  variant="outlined"
                  color="primary"
                  startIcon={<RefreshIcon />}
                  disabled={isLoading}
                  sx={{
                    fontWeight: 'bold',
                    '&:hover': { bgcolor: 'primary.light' },
                  }}
                  aria-label="refresh home consultation appointments"
                >
                  Refresh Data
                </Button>
              </motion.div>
            </Box>
          </motion.div>

          {/* Pending Appointments */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Stack spacing={4}>
              <Paper sx={{ p: 3, bgcolor: 'background.paper' }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 2,
                  }}
                >
                  <Typography variant="h6" fontWeight="600">
                    Pending Appointments
                  </Typography>
                  <Typography
                    variant="subtitle1"
                    sx={{
                      color: 'primary.main',
                      fontWeight: '600',
                      bgcolor: 'primary.light',
                      px: 2,
                      py: 0.5,
                      borderRadius: 1,
                    }}
                  >
                    {homeconsultDatas.length} requests
                  </Typography>
                </Box>
                <Box sx={{ height: 350, width: '100%' }}>
                  {homeconsultDatas.length === 0 && !isLoading ? (
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '100%',
                        textAlign: 'center',
                      }}
                      aria-describedby="no-pending-appointments"
                    >
                      <EventIcon sx={{ fontSize: 60, color: 'grey.400', mb: 2 }} />
                      <Typography
                        id="no-pending-appointments"
                        variant="h6"
                        color="text.secondary"
                        mb={1}
                      >
                        No Pending Appointments
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        No home consultation requests are pending.
                      </Typography>
                    </Box>
                  ) : (
                    <DataGrid
                      rows={homeconsultDatasWithId}
                      columns={columns}
                      pageSizeOptions={[5]}
                      disableRowSelectionOnClick
                      loading={isLoading}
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
                        '& .MuiDataGrid-row': {
                          '&:hover': {
                            bgcolor: 'grey.100',
                          },
                        },
                      }}
                      aria-describedby="pending-appointments-list"
                    />
                  )}
                </Box>
              </Paper>

              {/* Replied Appointments */}
              <Paper sx={{ p: 3, bgcolor: 'background.paper' }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 2,
                  }}
                >
                  <Typography variant="h6" fontWeight="600">
                    Replied Appointments
                  </Typography>
                  <Typography
                    variant="subtitle1"
                    sx={{
                      color: 'success.main',
                      fontWeight: '600',
                      bgcolor: 'success.light',
                      px: 2,
                      py: 0.5,
                      borderRadius: 1,
                    }}
                  >
                    {replayedhomeconsultDatas.length} confirmed
                  </Typography>
                </Box>
                <Box sx={{ height: 350, width: '100%' }}>
                  {replayedhomeconsultDatas.length === 0 && !isLoading ? (
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '100%',
                        textAlign: 'center',
                      }}
                      aria-describedby="no-replied-appointments"
                    >
                      <EventIcon sx={{ fontSize: 60, color: 'grey.400', mb: 2 }} />
                      <Typography
                        id="no-replied-appointments"
                        variant="h6"
                        color="text.secondary"
                        mb={1}
                      >
                        No Replied Appointments
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        No home consultation appointments have been confirmed.
                      </Typography>
                    </Box>
                  ) : (
                    <DataGrid
                      rows={replayedhomeconsultDatasWithId}
                      columns={columnsr}
                      pageSizeOptions={[5]}
                      disableRowSelectionOnClick
                      loading={isLoading}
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
                        '& .MuiDataGrid-row': {
                          '&:hover': {
                            bgcolor: 'grey.100',
                          },
                        },
                      }}
                      aria-describedby="replied-appointments-list"
                    />
                  )}
                </Box>
              </Paper>
            </Stack>
          </motion.div>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default ViewHomeConsultAppo;