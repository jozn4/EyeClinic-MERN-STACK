import { Box, Paper, Typography, Chip, Button, Stack } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
import Styles from './HomeConsult.module.css';
import axios from 'axios';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

const ViewHomeAppointment = () => {
  const uid = sessionStorage.getItem('uid');

  // Cowdung green color palette
  const cowdungColors = {
    primary: ' rgb(134, 117, 2)',       // Main cowdung green
    light: '#A0A04A',        // Lighter variant
    dark: ' rgb(134, 117, 2)',         // Darker variant
    contrast: '#F5F5DC',      // Beige contrast
    accent: '#C9B458'        // Golden accent
  };

  const columns = [
    { 
      field: 'id', 
      headerName: 'ID', 
      flex: 0.5,
      renderCell: (params) => (
        <Chip 
          label={params.value} 
          sx={{ 
            backgroundColor: cowdungColors.primary,
            color: 'white',
            width: '100%'
          }} 
        />
      )
    },
    { 
      field: 'hospitalName', 
      headerName: 'Hospital', 
      flex: 1.5,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <LocalHospitalIcon sx={{ mr: 1, color: cowdungColors.primary }} />
          {params.value}
        </Box>
      )
    },
    { 
      field: 'homeconsultDate', 
      headerName: 'Booked Date', 
      flex: 1,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <EventAvailableIcon sx={{ mr: 1, color: cowdungColors.primary }} />
          {new Date(params.value).toLocaleDateString()}
        </Box>
      )
    },
    { 
      field: 'homeconsultForDate', 
      headerName: 'Visit Date', 
      flex: 1,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <EventAvailableIcon sx={{ mr: 1, color: params.value ? cowdungColors.primary : '#9e9e9e' }} />
          <Typography 
            sx={{ color: params.value ? 'inherit' : '#9e9e9e', fontStyle: params.value ? 'normal' : 'italic' }}
          >
            {params.value ? new Date(params.value).toLocaleDateString() : 'Not assigned'}
          </Typography>
        </Box>
      )
    },
    { 
      field: 'homeconsultTime', 
      headerName: 'Time', 
      flex: 1,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <AccessTimeIcon sx={{ mr: 1, color: params.value ? cowdungColors.primary : '#9e9e9e' }} />
          <Typography 
            sx={{ color: params.value ? 'inherit' : '#9e9e9e', fontStyle: params.value ? 'normal' : 'italic' }}
          >
            {params.value || 'Not assigned'}
          </Typography>
        </Box>
      )
    },
    { 
      field: 'homeconsultAmount', 
      headerName: 'Amount', 
      flex: 1,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <MonetizationOnIcon sx={{ mr: 1, color: cowdungColors.primary }} />
          ₹{params.value}
        </Box>
      )
    },
    
  ];

  const [homeconsultDatas, setHomeconsultDatas] = useState([]);
  const homeconsultDatasWithId = homeconsultDatas.map((row, index) => ({ 
    ...row, 
    id: index + 1, 
    hospitalName: row.hospitalId?.hospitalName 
  }));

  const handleFetchAll = () => {
    axios.get(`http://localhost:5000/UserHomeconsult/${uid}`).then((res) => {
      setHomeconsultDatas(res.data.homeconsult);
    }).catch(err => {
      console.error("Error fetching home consultations:", err);
    });
  };

  // const handleDelete = (id) => {
  //   axios.delete(`http://localhost:5000/UserHomeconsult/${id}`)
  //     .then(() => {
  //       handleFetchAll();
  //     })
  //     .catch(err => {
  //       console.error("Error deleting home consultation:", err);
  //     });
  // };

  // const handleFetchOne = (id) => {
  //   // Implement your edit functionality here
  //   console.log("Editing appointment with ID:", id);
  // };

  useEffect(() => {
    handleFetchAll();
  }, []);

  return (
    <Box 
      sx={{ 
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#f8f9fa',
        p: 3,
       
      }}
    >
      <Paper sx={{ 
        width: '90%', 
        maxWidth: '1200px',
        overflow: 'hidden', 
        boxShadow: 3, 
        borderRadius: 4,
        p: 3,
        backgroundColor: 'white',
        border: `2px solid ${cowdungColors.primary}`
      }}>
        <Typography 
          variant="h4" 
          align="center" 
          gutterBottom 
          sx={{ 
            fontWeight: 'bold', 
            color: cowdungColors.dark,
            fontFamily: 'Merriweather, serif',
            mb: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            '&:after': {
              content: '""',
              display: 'block',
              width: '150px',
              height: '4px',
              backgroundColor: cowdungColors.primary,
              margin: '10px auto 0'
            }
          }}
        >
          Home Visit Appointments
        </Typography>
        
        <DataGrid
          rows={homeconsultDatasWithId}
          columns={columns}
          pageSizeOptions={[5, 10]}
          disableRowSelectionOnClick
          autoHeight
          sx={{
            border: `1px solid ${cowdungColors.light}`,
            '& .MuiDataGrid-cell': {
              borderBottom: `1px solid ${cowdungColors.light}`,
            },
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: cowdungColors.primary,
              color: 'black',
              fontSize: '1rem',
              borderBottom: `1px solid ${cowdungColors.dark}`
            },
            '& .MuiDataGrid-virtualScroller': {
              backgroundColor: 'white',
            },
            '& .MuiDataGrid-footerContainer': {
              borderTop: `1px solid ${cowdungColors.light}`,
              backgroundColor: cowdungColors.contrast
            },
            '& .MuiDataGrid-row:hover': {
              backgroundColor: `${cowdungColors.contrast} !important`
            }
          }}
        />
      </Paper>
    </Box>
  );
};

export default ViewHomeAppointment;