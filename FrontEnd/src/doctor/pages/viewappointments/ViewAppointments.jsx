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
  Chip,
  Avatar,
  Tooltip,
  IconButton,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
  ThemeProvider,
  createTheme,
  Container,
} from '@mui/material';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import {
  Chat as ChatIcon,
  MedicalInformation as PrescriptionIcon,
  Description as ViewReportIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  Person as PersonIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Today as TodayIcon,
  EventAvailable as UpcomingIcon,
  CheckCircle as CompletedIcon,
  Cancel as CancelledIcon,
  CheckCircle,
} from '@mui/icons-material';
import FilterIcon from '@mui/icons-material/Filter';
import { format, isToday, parseISO } from 'date-fns';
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
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 4,
          borderRadius: 2,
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
  const navigate = useNavigate();
  const doctorId = sessionStorage.getItem('did');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [stats, setStats] = useState({
    total: 0,
    upcoming: 0,
    completed: 0,
    cancelled: 0,
    confirmed: 0,
    today: 0,
  });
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
      width: 80,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          sx={{
            bgcolor:
              params.row.status.toLowerCase() === 'completed'
                ? 'success.light'
                : params.row.status.toLowerCase() === 'cancelled'
                ? 'error.light'
                : params.row.status.toLowerCase() === 'confirmed'
                ? 'info.light'
                : 'warning.light',
            color:
              params.row.status.toLowerCase() === 'completed'
                ? 'success.dark'
                : params.row.status.toLowerCase() === 'cancelled'
                ? 'error.dark'
                : params.row.status.toLowerCase() === 'confirmed'
                ? 'info.dark'
                : 'warning.dark',
            fontWeight: 'bold',
          }}
        />
      ),
      ariaLabel: 'appointment ID',
    },
    {
      field: 'userName',
      headerName: 'Patient',
      flex: 1,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', py: 2 }}>
          <Avatar
            src={params.row.userAvatar || ''}
            alt={params.row.userName || 'Patient'}
            sx={{ width: 42, height: 42, mr: 2, bgcolor: 'primary.main' }}
          >
            {params.row.userName ? params.row.userName[0] : <PersonIcon fontSize="small" />}
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight="600">
              {params.row.userName || 'N/A'}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
              <Chip
                label={params.row.userAge ? `${params.row.userAge} yrs` : 'N/A'}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.65rem', height: 20 }}
              />
              <Chip
                label={params.row.userGender || 'N/A'}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.65rem', height: 20 }}
              />
            </Stack>
          </Box>
        </Box>
      ),
      ariaLabel: 'patient name',
    },
    {
      field: 'appointmentDate',
      headerName: 'Date',
      flex: 1,
      renderCell: (params) => {
        const date = params.value ? parseISO(params.value) : null;
        const isTodayDate = date ? isToday(date) : false;

        return (
          <Box sx={{ display: 'flex', alignItems: 'center', py: 2 }}>
            <CalendarIcon
              fontSize="small"
              sx={{
                mr: 1.5,
                color: isTodayDate ? 'primary.main' : 'text.secondary',
              }}
            />
            <Box>
              <Typography variant="body1" fontWeight={isTodayDate ? 600 : 400}>
                {date ? format(date, 'EEE, MMM d') : 'N/A'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {date ? format(date, 'yyyy') : ''}
              </Typography>
            </Box>
          </Box>
        );
      },
      ariaLabel: 'appointment date',
    },
    {
      field: 'slotTime',
      headerName: 'Time Slot',
      flex: 1,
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
    {
      field: 'status',
      headerName: 'Status',
      flex: 0.8,
      renderCell: (params) => {
        const status = params.value?.toLowerCase() || 'unknown';
        const icon = {
          upcoming: <UpcomingIcon fontSize="small" />,
          completed: <CompletedIcon fontSize="small" />,
          cancelled: <CancelledIcon fontSize="small" />,
          confirmed: <CheckCircle fontSize="small" />,
          unknown: null,
        }[status];
        const color = {
          upcoming: 'warning',
          completed: 'success',
          cancelled: 'error',
          confirmed: 'info',
          unknown: 'default',
        }[status];

        return (
          <Box sx={{ py: 2 }}>
            <Chip
              icon={icon}
              label={params.value || 'Unknown'}
              color={color}
              sx={{ fontWeight: 600 }}
            />
          </Box>
        );
      },
      ariaLabel: 'appointment status',
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 2,
      renderCell: (params) => {
        const isUpcoming = params.row.status === 'Upcoming';
        const hasValidUserId = params.row.userId && params.row.userId !== 'null';

        return (
          <Box sx={{ py: 2 }}>
            <Stack direction="row" spacing={1.5}>
              <Tooltip title={isUpcoming ? 'Start consultation' : 'View chat history'}>
                <span>
                  <Button
                    variant={isUpcoming ? 'contained' : 'outlined'}
                    color="primary"
                    size="small"
                    startIcon={<ChatIcon />}
                    onClick={() => {
                      console.log('Chat redirection:', {
                        userId: params.row.userId,
                        appointmentId: params.row._id,
                        userName: params.row.userName,
                        status: params.row.status,
                      });
                      if (!hasValidUserId) {
                        notify('Cannot start chat: Patient ID is missing', 'error');
                        return;
                      }
                      navigate(`/doctor/chat/${params.row.userId}`);
                    }}
                    disabled={!hasValidUserId}
                    sx={{ minWidth: 120, fontWeight: 'bold' }}
                    aria-label={isUpcoming ? 'start consultation' : 'view chat history'}
                  >
                    {isUpcoming ? 'Consult' : 'History'}
                  </Button>
                </span>
              </Tooltip>
              <Tooltip title={isUpcoming ? 'Create prescription' : 'View prescriptions'}>
                <Button
                  variant={isUpcoming ? 'contained' : 'outlined'}
                  color="secondary"
                  size="small"
                  startIcon={<PrescriptionIcon />}
                  onClick={() => navigate(`/doctor/prescription/${params.row._id}`)}
                  sx={{ minWidth: 120, fontWeight: 'bold' }}
                  aria-label={isUpcoming ? 'create prescription' : 'view prescriptions'}
                >
                  {isUpcoming ? 'Prescribe' : 'Prescriptions'}
                </Button>
              </Tooltip>
              <Tooltip title="Patient medical records">
                <span>
                  <IconButton
                    onClick={() => {
                      console.log('View reports redirection:', {
                        userId: params.row.userId,
                        appointmentId: params.row._id,
                        userName: params.row.userName,
                      });
                      if (!hasValidUserId) {
                        notify('Cannot view reports: Patient ID is missing', 'error');
                        return;
                      }
                      navigate(`/doctor/viewreports/${params.row.userId}`);
                    }}
                    disabled={!hasValidUserId}
                    sx={{
                      border: `1px solid`,
                      borderColor: 'divider',
                      bgcolor: 'background.paper',
                      '&:hover': { bgcolor: 'grey.100' },
                    }}
                    aria-label="view patient medical records"
                  >
                    <ViewReportIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          </Box>
        );
      },
      ariaLabel: 'actions',
    },
  ];

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/AppointmentsByDoctor/${doctorId}`);
      console.log('Appointments Response:', response.data);
      const data = response.data.appointment || [];

      const formattedAppointments = data.map((appt, index) => {
        // Log userId structure for debugging
        console.log('Appointment userId:', {
          appointmentId: appt._id,
          userIdRaw: appt.userId,
          userIdType: typeof appt.userId,
        });

        // Handle userId as string or object
        const userId = typeof appt.userId === 'string' ? appt.userId : appt.userId?._id || null;

        const appointment = {
          ...appt,
          id: index + 1,
          userName: appt.userId?.userName || appt.userName || 'N/A',
          userAge: appt.userId?.userAge || appt.userAge || null,
          userGender: appt.userId?.userGender || appt.userGender || null,
          userAvatar: appt.userId?.userAvatar || appt.userAvatar || null,
          userId,
          status:
            appt.appointmentStatus === '1'
              ? 'Upcoming'
              : appt.appointmentStatus === '2'
              ? 'Completed'
              : appt.appointmentStatus === '-1'
              ? 'Cancelled'
              : appt.appointmentStatus === '0'
              ? 'Confirmed'
              : 'Unknown',
          isToday: appt.appointmentDate ? isToday(parseISO(appt.appointmentDate)) : false,
        };

        // Warn only if userId is actually missing or invalid
        if (!userId || userId === 'null') {
          console.warn('Appointment with missing or invalid userId:', appt);
        }

        return appointment;
      });

      setAppointments(formattedAppointments);

      const todayCount = formattedAppointments.filter((a) => a.isToday).length;
      const upcomingCount = formattedAppointments.filter((a) => a.status === 'Upcoming').length;
      const completedCount = formattedAppointments.filter((a) => a.status === 'Completed').length;
      const cancelledCount = formattedAppointments.filter((a) => a.status === 'Cancelled').length;
      const confirmedCount = formattedAppointments.filter((a) => a.status === 'Confirmed').length;

      setStats({
        total: formattedAppointments.length,
        upcoming: upcomingCount,
        completed: completedCount,
        cancelled: cancelledCount,
        confirmed: confirmedCount,
        today: todayCount,
      });
    } catch (error) {
      console.error('Error fetching appointments:', error);
      notify('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const filteredAppointments = appointments.filter((appt) => {
    if (activeTab === 'today' && !appt.isToday) return false;
    if (activeTab === 'upcoming' && appt.status !== 'Upcoming') return false;
    if (activeTab === 'completed' && appt.status !== 'Completed') return false;
    if (activeTab === 'cancelled' && appt.status !== 'Cancelled') return false;
    if (activeTab === 'confirmed' && appt.status !== 'Confirmed') return false;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        (appt.userName || '').toLowerCase().includes(query) ||
        (appt.userAge || '').toString().includes(query) ||
        (appt.userGender || '').toLowerCase().includes(query) ||
        (appt.appointmentDate
          ? format(parseISO(appt.appointmentDate), 'MMM d').toLowerCase()
          : '').includes(query) ||
        (appt.status || '').toLowerCase().includes(query)
      );
    }

    return true;
  });

  useEffect(() => {
    fetchAppointments();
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
            <Paper sx={{ p: 4, mb: 4 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="h4" fontWeight="bold" color="primary.dark">
                    ClearSight Doctor Appointments
                  </Typography>
                  <Typography variant="body1" color="text.secondary" mt={1}>
                    Manage your consultations and patient appointments
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<RefreshIcon />}
                  onClick={fetchAppointments}
                  sx={{ fontWeight: 'bold' }}
                  aria-label="refresh appointments"
                >
                  Refresh
                </Button>
              </Stack>
            </Paper>
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, 1fr)',
                  md: 'repeat(5, 1fr)',
                },
                gap: 3,
                mb: 4,
              }}
            >
              {[
                { label: 'Total Appointments', value: stats.total, color: 'primary.main' },
                { label: 'Upcoming', value: stats.upcoming, color: 'warning.main' },
                { label: 'Completed', value: stats.completed, color: 'success.main' },
                { label: 'Cancelled', value: stats.cancelled, color: 'error.main' },
                { label: 'Confirmed', value: stats.confirmed, color: 'info.main' },
                { label: "Today's", value: stats.today, color: 'info.main' },
              ].map((stat, index) => (
                <motion.div key={index} variants={fadeInUp}>
                  <Paper
                    sx={{
                      p: 3,
                      bgcolor: 'background.paper',
                      borderLeft: `4px solid`,
                      borderColor: stat.color,
                      '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                      },
                    }}
                    aria-describedby={`stat-${stat.label.toLowerCase().replace(' ', '-')}`}
                  >
                    <Typography
                      id={`stat-${stat.label.toLowerCase().replace(' ', '-')}`}
                      variant="subtitle2"
                      color="text.secondary"
                    >
                      {stat.label}
                    </Typography>
                    <Typography variant="h3" fontWeight="700" sx={{ mt: 1 }}>
                      {stat.value}
                    </Typography>
                  </Paper>
                </motion.div>
              ))}
            </Box>
          </motion.div>

          {/* Filter and Search Bar */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Paper sx={{ p: 2, mb: 3 }}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                alignItems={{ xs: 'stretch', sm: 'center' }}
                spacing={2}
              >
                <Tabs
                  value={activeTab}
                  onChange={(e, newValue) => setActiveTab(newValue)}
                  variant="scrollable"
                  scrollButtons="auto"
                >
                  <Tab
                    value="all"
                    label={`All (${stats.total})`}
                    icon={<FilterIcon fontSize="small" />}
                    iconPosition="start"
                    sx={{ minHeight: 48 }}
                    aria-label="all appointments"
                  />
                  <Tab
                    value="today"
                    label={`Today (${stats.today})`}
                    icon={<TodayIcon fontSize="small" />}
                    iconPosition="start"
                    sx={{ minHeight: 48 }}
                    aria-label="today's appointments"
                  />
                  <Tab
                    value="upcoming"
                    label={`Upcoming (${stats.upcoming})`}
                    icon={<UpcomingIcon fontSize="small" />}
                    iconPosition="start"
                    sx={{ minHeight: 48 }}
                    aria-label="upcoming appointments"
                  />
                  <Tab
                    value="completed"
                    label={`Completed (${stats.completed})`}
                    icon={<CompletedIcon fontSize="small" />}
                    iconPosition="start"
                    sx={{ minHeight: 48 }}
                    aria-label="completed appointments"
                  />
                  <Tab
                    value="cancelled"
                    label={`Cancelled (${stats.cancelled})`}
                    icon={<CancelledIcon fontSize="small" />}
                    iconPosition="start"
                    sx={{ minHeight: 48 }}
                    aria-label="cancelled appointments"
                  />
                  <Tab
                    value="confirmed"
                    label={`Confirmed (${stats.confirmed})`}
                    icon={<CheckCircle fontSize="small" />}
                    iconPosition="start"
                    sx={{ minHeight: 48 }}
                    aria-label="confirmed appointments"
                  />
                </Tabs>
                <TextField
                  placeholder="Search appointments..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  size="small"
                  sx={{ width: { xs: '100%', sm: 300 }, ml: { sm: 'auto' } }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  }}
                  aria-label="search appointments"
                />
              </Stack>
            </Paper>
          </motion.div>

          {/* Appointments Table */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <Paper sx={{ p: 3, bgcolor: 'background.paper' }}>
              <Box sx={{ height: '70vh', width: '100%' }}>
                {filteredAppointments.length === 0 && !loading ? (
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      height: '100%',
                      textAlign: 'center',
                    }}
                    aria-describedby="no-appointments"
                  >
                    <CalendarIcon sx={{ fontSize: 60, color: 'grey.400', mb: 2 }} />
                    <Typography id="no-appointments" variant="h6" color="text.secondary" mb={1}>
                      No Appointments
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      No appointments match the current filters.
                    </Typography>
                  </Box>
                ) : (
                  <DataGrid
                    rows={filteredAppointments}
                    columns={columns}
                    loading={loading}
                    initialState={{
                      pagination: {
                        paginationModel: { pageSize: 5 },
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
                      '& .MuiDataGrid-columnHeaders': {
                        bgcolor: 'primary.light',
                        color: 'primary.contrastText',
                      },
                      '& .MuiDataGrid-cell': {
                        borderBottom: `1px solid`,
                        borderColor: 'grey.200',
                        py: 1.5,
                      },
                      '& .MuiDataGrid-cell:focus': {
                        outline: 'none',
                      },
                      '& .MuiDataGrid-row': {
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
                    aria-describedby="appointments-list"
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

export default ViewAppointment;