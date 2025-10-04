import { Box, Paper, Typography, Chip, IconButton, Stack, Button, Avatar, Divider, Tooltip } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonIcon from '@mui/icons-material/Person';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import ChatIcon from '@mui/icons-material/Chat';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import HistoryIcon from '@mui/icons-material/History';
import { useNavigate } from 'react-router-dom';
import styles from './ViewDoctors.module.css';

const ViewDoctorAppointment = () => {
  const uid = sessionStorage.getItem('uid');
  const [appointmentDatas, setAppointmentDatas] = useState([]);
  const [appointmenthistoryDatas, setAppointmentHistoryDatas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();

  // Earthy green color palette
  const themeColors = {
    primary: '#4a6b3d',
    secondary: '#6d8b5a',
    accent: '#a4c08a',
    light: '#e0e7d6',
    dark: '#2d3a24',
    text: '#333333',
    background: '#f9fbf7'
  };

  const statusColors = {
    pending: '#FFA500',
    confirmed: '#4CAF50',
    cancelled: '#F44336',
    completed: '#2196F3'
  };

  const columns = [
    { 
      field: 'id', 
      headerName: 'ID', 
      width: 70,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          sx={{ 
            backgroundColor: themeColors.primary,
            color: 'white',
            fontWeight: 'bold'
          }} 
          size="small" 
        />
      )
    },
    {
      field: 'doctorPhoto',
      headerName: 'Photo',
      width: 80,
      renderCell: (params) => (
        <Avatar 
          src={params.value} 
          alt={params.row.doctorName}
          sx={{ width: 40, height: 40, border: `2px solid ${themeColors.primary}` }}
        />
      ),
      sortable: false,
      filterable: false
    },
    {
      field: 'doctorName',
      headerName: 'Doctor',
      flex: 1,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: themeColors.dark }}>
            {params.value}
          </Typography>
          <Typography variant="caption" sx={{ color: themeColors.text }}>
            {params.row.specialization}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'formattedDate',
      headerName: 'Date',
      flex: 0.8,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <EventAvailableIcon sx={{ mr: 1, color: themeColors.primary }} />
          <Typography variant="body2">
            {params.value}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'slotNumber',
      headerName: 'Slot',
      flex: 0.5,
      renderCell: (params) => (
        <Chip 
          label={`Slot ${params.value}`} 
          variant="outlined" 
          sx={{ 
            color: themeColors.dark,
            borderColor: themeColors.primary,
            fontWeight: '500'
          }} 
        />
      ),
    },
    {
      field: 'timeRange',
      headerName: 'Time',
      flex: 0.8,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <AccessTimeIcon sx={{ mr: 1, color: themeColors.primary }} />
          <Typography variant="body2">
            {params.value}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      flex: 0.7,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          sx={{ 
            backgroundColor: statusColors[params.value.toLowerCase()] || themeColors.secondary,
            color: 'white',
            fontWeight: 'bold',
            textTransform: 'capitalize'
          }} 
        />
      ),
    },
    {
      field: 'action',
      headerName: "Actions",
      flex: 1,
      renderCell: (params) => (
        <Stack direction='row' gap='10px' paddingTop='8px'>
          <Tooltip title="Chat with doctor">
            <Button 
              variant="contained" 
              startIcon={<ChatIcon />}
              sx={{ 
                backgroundColor: themeColors.dark, 
                '&:hover': { 
                  backgroundColor: themeColors.primary,
                  transform: 'translateY(-2px)',
                  boxShadow: `0 4px 8px ${themeColors.accent}`
                }, 
                py: 1,
                px: 2,
                borderRadius: '8px',
                boxShadow: `0 2px 4px ${themeColors.light}`,
                transition: 'all 0.3s ease',
                minWidth: '100px'
              }}
              onClick={() => navigate(`/User/chat/${params.row.doctorId}`)}
            >
              Chat
            </Button>
          </Tooltip>
          
        </Stack>
      ),
    }
  ];

  const columnsh = [
    { 
      field: 'id', 
      headerName: 'ID', 
      width: 70,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          sx={{ 
            backgroundColor: themeColors.primary,
            color: 'white',
            fontWeight: 'bold'
          }} 
          size="small" 
        />
      )
    },
    {
      field: 'doctorPhoto',
      headerName: 'Photo',
      width: 80,
      renderCell: (params) => (
        <Avatar 
          src={params.value} 
          alt={params.row.doctorName}
          sx={{ width: 40, height: 40, border: `2px solid ${themeColors.primary}` }}
        />
      ),
      sortable: false,
      filterable: false
    },
    {
      field: 'doctorName',
      headerName: 'Doctor',
      flex: 1,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: themeColors.dark }}>
            {params.value}
          </Typography>
          <Typography variant="caption" sx={{ color: themeColors.text }}>
            {params.row.specialization}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'formattedDate',
      headerName: 'Date',
      flex: 0.8,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <EventAvailableIcon sx={{ mr: 1, color: themeColors.primary }} />
          <Typography variant="body2">
            {params.value}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'timeRange',
      headerName: 'Time',
      flex: 0.8,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <AccessTimeIcon sx={{ mr: 1, color: themeColors.primary }} />
          <Typography variant="body2">
            {params.value}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      flex: 0.7,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          sx={{ 
            backgroundColor: statusColors[params.value.toLowerCase()] || themeColors.secondary,
            color: 'white',
            fontWeight: 'bold',
            textTransform: 'capitalize'
          }} 
        />
      ),
    },
    {
      field: 'feedback',
      headerName: 'Feedback',
      flex: 1,
      renderCell: (params) => (
        <Button 
          variant="outlined"
          sx={{ 
            color: params.row.feedback ? themeColors.secondary : themeColors.primary,
            borderColor: themeColors.primary,
            '&:hover': { 
              backgroundColor: themeColors.light,
              borderColor: themeColors.dark
            },
            py: 1,
            px: 2,
            borderRadius: '8px',
            transition: 'all 0.3s ease'
          }}
          onClick={() => navigate(`/User/feedback/${params.row.appointmentId}`)}
        >
          {params.row.feedback ? 'View Feedback' : 'Add Feedback'}
        </Button>
      ),
    }
  ];

  const handleFetchAll = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/AppointmentFilter/${uid}`);
      const formattedData = response.data.appointment.map((appointment, index) => ({
        ...appointment,
        id: index + 1,
        formattedDate: format(new Date(appointment.appointmentDate), 'PPP'),
        timeRange: `${appointment.slotStime} - ${appointment.slotEtime}`,
        status: appointment.status || 'Scheduled'
      }));
      setAppointmentDatas(formattedData);
    } catch (error) {
      console.error("Error fetching appointments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFetchData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/AppointmentHistoryFilter/${uid}`);
      const formattedhistoryData = response.data.appointment.map((appointment, index) => ({
        ...appointment,
        id: index + 1,
        formattedDate: format(new Date(appointment.appointmentDate), 'PPP'),
        timeRange: `${appointment.slotStime} - ${appointment.slotEtime}`,
        status: appointment.status || 'Completed'
      }));
      setAppointmentHistoryDatas(formattedhistoryData);
    } catch (error) {
      console.error("Error fetching appointments:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserData = async () => {
    try {
      const response = await axios.get(`http://localhost:5000/user/${uid}`);
      console.log(response.data);
      
      setUserData(response.data);
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  useEffect(() => {
    handleFetchAll();
    handleFetchData();
    fetchUserData();
  }, []);

  return (
    <Box sx={{ backgroundColor: themeColors.background, minHeight: '100vh', py: 4 }}>
      <Box sx={{ maxWidth: '1400px', mx: 'auto', px: { xs: 2, md: 4 } }}>
        {/* User Profile Header */}
        {userData && (
          <Paper sx={{ 
            mb: 4, 
            p: 3, 
            borderRadius: 3, 
            backgroundColor: 'white',
            boxShadow: `0 4px 20px ${themeColors.light}`,
            borderLeft: `5px solid ${themeColors.primary}`
          }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems="center">
              <Avatar 
                src={userData.user.userPhoto} 
                sx={{ 
                  width: 100, 
                  height: 100, 
                  border: `3px solid ${themeColors.primary}`,
                  boxShadow: `0 4px 8px ${themeColors.light}`
                }} 
              />
              <Box sx={{ flex: 1 }}>
                <Typography variant="h4" sx={{ 
                  fontWeight: 'bold', 
                  color: themeColors.dark,
                  mb: 1
                }}>
                  {userData.name}
                </Typography>
                <Stack direction="row" spacing={2} sx={{ mb: 1 }}>
                  <Chip 
                    icon={<PersonIcon />} 
                    label={`Age: ${userData.user.userAge || 'N/A'}`} 
                    sx={{ backgroundColor: themeColors.light, color: themeColors.text }} 
                  />
                  <Chip 
                    icon={<MedicalServicesIcon />} 
                    label={`Blood Group: ${userData.bloodGroup || 'B+'}`} 
                    sx={{ backgroundColor: themeColors.light, color: themeColors.text }} 
                  />
                </Stack>
                <Typography variant="body1" sx={{ color: themeColors.text }}>
                  {userData.user.userEmail} | {userData.user.userContact}
                </Typography>
              </Box>
              <Button 
                variant="contained" 
                sx={{ 
                  backgroundColor: themeColors.primary,
                  '&:hover': { backgroundColor: themeColors.dark },
                  alignSelf: 'flex-start'
                }}
                onClick={() => navigate('/User/hospital')}
              >
                Book New Appointment
              </Button>
            </Stack>
          </Paper>
        )}

        {/* Stats Cards */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 3, mb: 4 }}>
          <Paper sx={{ 
            p: 3, 
            borderRadius: 3, 
            backgroundColor: themeColors.light,
            boxShadow: `0 4px 12px ${themeColors.light}`,
            textAlign: 'center'
          }}>
            <Typography variant="h6" sx={{ color: themeColors.text, mb: 1 }}>
              Total Appointments
            </Typography>
            <Typography variant="h3" sx={{ 
              fontWeight: 'bold', 
              color: themeColors.primary,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <CalendarMonthIcon sx={{ mr: 1, fontSize: 'inherit' }} />
              {appointmentDatas.length + appointmenthistoryDatas.length}
            </Typography>
          </Paper>

          <Paper sx={{ 
            p: 3, 
            borderRadius: 3, 
            backgroundColor: themeColors.light,
            boxShadow: `0 4px 12px ${themeColors.light}`,
            textAlign: 'center'
          }}>
            <Typography variant="h6" sx={{ color: themeColors.text, mb: 1 }}>
              Upcoming
            </Typography>
            <Typography variant="h3" sx={{ 
              fontWeight: 'bold', 
              color: statusColors.confirmed,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <EventAvailableIcon sx={{ mr: 1, fontSize: 'inherit' }} />
              {appointmentDatas.length}
            </Typography>
          </Paper>

          <Paper sx={{ 
            p: 3, 
            borderRadius: 3, 
            backgroundColor: themeColors.light,
            boxShadow: `0 4px 12px ${themeColors.light}`,
            textAlign: 'center'
          }}>
            <Typography variant="h6" sx={{ color: themeColors.text, mb: 1 }}>
              Completed
            </Typography>
            <Typography variant="h3" sx={{ 
              fontWeight: 'bold', 
              color: statusColors.completed,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <HistoryIcon sx={{ mr: 1, fontSize: 'inherit' }} />
              {appointmenthistoryDatas.length}
            </Typography>
          </Paper>

          <Paper sx={{ 
            p: 3, 
            borderRadius: 3, 
            backgroundColor: themeColors.light,
            boxShadow: `0 4px 12px ${themeColors.light}`,
            textAlign: 'center'
          }}>
            <Typography variant="h6" sx={{ color: themeColors.text, mb: 1 }}>
              Doctors Consulted
            </Typography>
            <Typography variant="h3" sx={{ 
              fontWeight: 'bold', 
              color: themeColors.secondary,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <LocalHospitalIcon sx={{ mr: 1, fontSize: 'inherit' }} />
              {new Set([...appointmentDatas, ...appointmenthistoryDatas].map(a => a.doctorId)).size}
            </Typography>
          </Paper>
        </Box>

        {/* Upcoming Appointments */}
        <Paper sx={{ 
          mb: 4, 
          p: 3, 
          borderRadius: 3, 
          backgroundColor: 'white',
          boxShadow: `0 4px 20px ${themeColors.light}`,
          borderTop: `5px solid ${themeColors.primary}`
        }}>
          <Typography 
            variant="h5" 
            sx={{ 
              fontWeight: 'bold', 
              color: themeColors.dark,
              mb: 3,
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <EventAvailableIcon sx={{ mr: 1, color: themeColors.primary }} />
            Upcoming Appointments
          </Typography>
          
          <DataGrid
            rows={appointmentDatas}
            columns={columns}
            loading={loading}
            autoHeight
            initialState={{
              pagination: {
                paginationModel: { pageSize: 5 },
              },
            }}
            pageSizeOptions={[5, 10]}
            disableRowSelectionOnClick
            sx={{
              border: 'none',
              '& .MuiDataGrid-cell': {
                borderBottom: `1px solid ${themeColors.light}`,
              },
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: themeColors.dark,
                color: 'black',
                fontSize: '0.95rem',
                borderBottom: `2px solid ${themeColors.dark}`,
                borderRadius: '8px 8px 0 0'
              },
              '& .MuiDataGrid-virtualScroller': {
                backgroundColor: 'white',
              },
              '& .MuiDataGrid-footerContainer': {
                borderTop: `1px solid ${themeColors.light}`,
                backgroundColor: themeColors.light,
                borderRadius: '0 0 8px 8px'
              },
              '& .MuiDataGrid-row:hover': {
                backgroundColor: `${themeColors.light} !important`
              },
              '& .MuiDataGrid-cell:focus': {
                outline: 'none'
              }
            }}
          />
        </Paper>

        {/* Appointment History */}
        <Paper sx={{ 
          mb: 4, 
          p: 3, 
          borderRadius: 3, 
          backgroundColor: 'white',
          boxShadow: `0 4px 20px ${themeColors.light}`,
          borderTop: `5px solid ${themeColors.secondary}`
        }}>
          <Typography 
            variant="h5" 
            sx={{ 
              fontWeight: 'bold', 
              color: themeColors.dark,
              mb: 3,
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <HistoryIcon sx={{ mr: 1, color: themeColors.secondary }} />
            Appointment History
          </Typography>
          
          <DataGrid
            rows={appointmenthistoryDatas}
            columns={columnsh}
            loading={loading}
            autoHeight
            initialState={{
              pagination: {
                paginationModel: { pageSize: 5 },
              },
            }}
            pageSizeOptions={[5, 10]}
            disableRowSelectionOnClick
            sx={{
              border: 'none',
              '& .MuiDataGrid-cell': {
                borderBottom: `1px solid ${themeColors.light}`,
              },
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: themeColors.secondary,
                color: 'black',
                fontSize: '1rem',
                borderBottom: `2px solid ${themeColors.primary}`,
                borderRadius: '8px 8px 0 0'
              },
              '& .MuiDataGrid-virtualScroller': {
                backgroundColor: 'white',
              },
              '& .MuiDataGrid-footerContainer': {
                borderTop: `1px solid ${themeColors.light}`,
                backgroundColor: themeColors.light,
                borderRadius: '0 0 8px 8px'
              },
              '& .MuiDataGrid-row:hover': {
                backgroundColor: `${themeColors.light} !important`
              },
              '& .MuiDataGrid-cell:focus': {
                outline: 'none'
              }
            }}
          />
        </Paper>
      </Box>
    </Box>
  );
};

export default ViewDoctorAppointment;