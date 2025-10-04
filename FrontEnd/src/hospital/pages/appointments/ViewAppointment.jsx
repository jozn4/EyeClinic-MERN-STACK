import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  Tooltip,
  Stack,
  Chip,
  TextField,
  InputAdornment,
  ThemeProvider,
  createTheme,
  Container,
} from '@mui/material';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import {
  AccessTime as TimeIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { format, parseISO } from 'date-fns';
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
          borderRadius: 8,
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

const ViewAppointment = () => {
  const hid = sessionStorage.getItem('hid');
  const [appointmentDatas, setAppointmentDatas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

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

  const columns = [
    {
      field: 'id',
      headerName: 'ID',
      width: 80,
      headerClassName: 'header-theme',
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          sx={{
            fontWeight: 'bold',
            bgcolor: 'primary.light',
            color: 'primary.dark',
          }}
        />
      ),
      ariaLabel: 'appointment ID',
    },
    {
      field: 'doctorName',
      headerName: 'Doctor',
      flex: 1.5,
      headerClassName: 'header-theme',
      renderCell: (params) => (
        <Typography variant="body1" fontWeight="500">
          {params.value || 'N/A'}
        </Typography>
      ),
      ariaLabel: 'doctor name',
    },
    {
      field: 'userName',
      headerName: 'Patient',
      flex: 1.5,
      headerClassName: 'header-theme',
      renderCell: (params) => (
        <Typography variant="body1" fontWeight="500">
          {params.value || 'N/A'}
        </Typography>
      ),
      ariaLabel: 'patient name',
    },
    {
      field: 'appointmentDate',
      headerName: 'Date',
      flex: 1,
      headerClassName: 'header-theme',
      renderCell: (params) => (
        <Typography variant="body1">
          {params.value ? format(parseISO(params.value), 'MMM dd, yyyy') : 'N/A'}
        </Typography>
      ),
      ariaLabel: 'appointment date',
    },
    {
      field: 'slotNumber',
      headerName: 'Slot',
      width: 100,
      headerClassName: 'header-theme',
      align: 'center',
      headerAlign: 'center',
      renderCell: (params) => (
        <Chip label={params.value || 'N/A'} size="small" color="primary" variant="outlined" />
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
          <Typography variant="body1" fontWeight="500">
            {formatTime(params.row.slotStime)} - {formatTime(params.row.slotEtime)}
          </Typography>
        </Box>
      ),
      ariaLabel: 'time slot',
    },
    {
      field: 'status',
      headerName: 'Status',
      flex: 1,
      headerClassName: 'header-theme',
      renderCell: (params) => {
        const status = params.value?.toLowerCase() || 'unknown';
        const color = {
          completed: 'success',
          cancelled: 'error',
          upcoming: 'warning',
          unknown: 'default',
        }[status];

        return (
          <Chip
            label={params.value || 'Unknown'}
            color={color}
            variant="outlined"
            size="small"
            sx={{ fontWeight: 600, textTransform: 'capitalize' }}
          />
        );
      },
      ariaLabel: 'appointment status',
    },
  ];

  // Format time for display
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

  const appointmentDatasWithId = appointmentDatas.map((row, index) => ({
    ...row,
    id: index + 1,
    userName: row.userId?.userName || 'N/A',
    doctorName: row.doctorId?.doctorName || 'N/A',
    status:
      row.appointmentStatus === '1'
        ? 'Upcoming'
        : row.appointmentStatus === '0'
        ? 'Completed'
        : row.appointmentStatus === '-1'
        ? 'Cancelled'
        : 'Unknown',
  }));

  const filteredAppointments = appointmentDatasWithId.filter((appt) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      (appt.doctorName || '').toLowerCase().includes(query) ||
      (appt.userName || '').toLowerCase().includes(query) ||
      (appt.appointmentDate
        ? format(parseISO(appt.appointmentDate), 'MMM dd, yyyy').toLowerCase()
        : '').includes(query) ||
      (appt.slotNumber || '').toString().toLowerCase().includes(query) ||
      (appt.slotTime || '').toLowerCase().includes(query) ||
      (appt.status || '').toLowerCase().includes(query)
    );
  });

  const handleFetchAll = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:5000/AppointmentsByHospital/${hid}`);
      setAppointmentDatas(res.data.appointment || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      notify('Failed to load appointments');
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
            <Typography
              variant="h4"
              fontWeight="bold"
              color="primary.dark"
              mb={4}
              textAlign="center"
            >
              ClearSight Hospital Appointments
            </Typography>
          </motion.div>

          {/* Appointment Table */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Paper sx={{ p: 3, bgcolor: 'background.paper' }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'stretch', sm: 'center' }}
                mb={3}
                spacing={2}
              >
                <Typography variant="h6" fontWeight="600">
                  Appointment List
                </Typography>
                <Stack direction="row" spacing={2} alignItems="center">
                  <TextField
                    placeholder="Search appointments..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    size="small"
                    sx={{ width: { xs: '100%', sm: 300 } }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon />
                        </InputAdornment>
                      ),
                    }}
                    aria-label="search appointments"
                  />
                  <Tooltip title="Refresh data">
                    <IconButton
                      onClick={handleFetchAll}
                      sx={{
                        bgcolor: 'primary.light',
                        '&:hover': { bgcolor: 'primary.main', color: 'primary.contrastText' },
                      }}
                      aria-label="refresh appointments"
                    >
                      <RefreshIcon />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Stack>

              <Box sx={{ height: 600, width: '100%' }}>
                <DataGrid
                  rows={filteredAppointments}
                  columns={columns}
                  loading={loading}
                  initialState={{
                    pagination: {
                      paginationModel: { pageSize: 10 },
                    },
                    sorting: {
                      sortModel: [{ field: 'appointmentDate', sort: 'asc' }],
                    },
                  }}
                  pageSizeOptions={[5, 10, 25]}
                  disableRowSelectionOnClick
                  slots={{
                    toolbar: GridToolbar,
                  }}
                  slotProps={{
                    toolbar: {
                      showQuickFilter: false,
                      printOptions: { disableToolbarButton: true },
                      csvOptions: { disableToolbarButton: true },
                    },
                  }}
                  sx={{
                    '& .header-theme': {
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      fontSize: '1rem',
                      fontWeight: 'bold',
                    },
                    '& .MuiDataGrid-cell': {
                      borderBottom: `1px solid`,
                      borderColor: 'grey.200',
                      py: 1.5,
                      display: 'flex',
                      alignItems: 'center',
                    },
                    '& .MuiDataGrid-cell:focus': {
                      outline: 'none',
                    },
                    '& .MuiDataGrid-row': {
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        bgcolor: 'grey.100',
                      },
                      '&.Mui-selected': {
                        bgcolor: 'primary.light',
                        '&:hover': {
                          bgcolor: 'primary.light',
                        },
                      },
                    },
                    '& .MuiDataGrid-footerContainer': {
                      borderTop: `1px solid`,
                      borderColor: 'grey.200',
                      bgcolor: 'background.paper',
                    },
                  }}
                  getRowHeight={() => 'auto'}
                  aria-describedby="appointment-list"
                />
              </Box>
            </Paper>
          </motion.div>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default ViewAppointment;
