import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import {
  Box,
  Button,
  Card,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
  Avatar,
  Divider,
  ThemeProvider,
  createTheme,
  TextField,
  InputAdornment,
  Paper,
  Container,
} from '@mui/material';
import { motion } from 'framer-motion';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Business as BusinessIcon,
  Category as CategoryIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
} from '@mui/icons-material';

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
    MuiCard: {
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
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: '1px solid #e2e8f0',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.05)',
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

const Department = () => {
  const id = sessionStorage.getItem('hid');
  const columns = [
    {
      field: 'id',
      headerName: 'ID',
      width: 80,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color="primary"
          size="small"
          sx={{
            fontWeight: 'bold',
            backgroundColor: 'primary.light',
            color: 'primary.dark',
          }}
        />
      ),
    },
    {
      field: 'departmentName',
      headerName: 'Department Name',
      flex: 1.5,
      renderCell: (params) => (
        <Stack direction="row" alignItems="center" spacing={2}>
          <Avatar
            sx={{
              bgcolor: 'secondary.light',
              color: 'secondary.main',
              width: 40,
              height: 40,
            }}
          >
            <CategoryIcon fontSize="small" />
          </Avatar>
          <Typography fontWeight="600">{params.value}</Typography>
        </Stack>
      ),
    },
    {
      field: 'action',
      headerName: 'Actions',
      width: 120,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <Tooltip title="Delete department">
          <IconButton
            color="error"
            onClick={() => handleDelete(params.row._id)}
            aria-label="delete department"
            sx={{
              '&:hover': {
                backgroundColor: 'error.light',
              },
            }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ),
    },
  ];

  const [departmentid, setDepartmentId] = useState('');
  const [departmentDatas, setDepartmentDatas] = useState([]);
  const [hospitaldepartmentDatas, setHospitaldepartmentDatas] = useState([]);
  const [loading, setLoading] = useState({
    departments: true,
    hospitalDepartments: true,
    submitting: false,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
  });

  const notify = (message, type = 'success') => {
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

  const handleFetchDepartment = async () => {
    try {
      setLoading((prev) => ({ ...prev, departments: true }));
      const res = await axios.get('http://localhost:5000/Department/');
      setDepartmentDatas(res.data.department);
    } catch (error) {
      console.error('Error fetching departments:', error);
      notify('Failed to load departments', 'error');
    } finally {
      setLoading((prev) => ({ ...prev, departments: false }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!departmentid) {
      notify('Please select a department', 'error');
      return;
    }

    setLoading((prev) => ({ ...prev, submitting: true }));

    try {
      const data = {
        departmentId: departmentid,
        hospitalId: sessionStorage.getItem('hid'),
      };

      await axios.post('http://localhost:5000/HospitalDepartment/', data);
      notify('Department added successfully');

      handleFetchDepartment();
      handleFetchAll();
      setDepartmentId('');
    } catch (error) {
      console.error('Error adding department:', error);
      notify(error.response?.data?.message || 'Failed to add department', 'error');
    } finally {
      setLoading((prev) => ({ ...prev, submitting: false }));
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/HospitalDepartmentDelete/${id}`);
      notify('Department removed successfully');
      handleFetchAll();
    } catch (error) {
      console.error('Error deleting department:', error);
      notify('Failed to remove department', 'error');
    }
  };

  const handleFetchAll = async () => {
    try {
      setLoading((prev) => ({ ...prev, hospitalDepartments: true }));
      const res = await axios.get(`http://localhost:5000/HospitalDepartment/${id}`);

      const formattedData = res.data.hospitaldepartment.map((row, index) => ({
        ...row,
        id: index + 1,
        departmentName: row.departmentId?.departmentName || 'Unknown Department',
      }));

      setHospitaldepartmentDatas(formattedData);
      setStats({
        total: formattedData.length,
        available: departmentDatas.length - formattedData.length,
      });
    } catch (error) {
      console.error('Error fetching hospital departments:', error);
      notify('Failed to load hospital departments', 'error');
    } finally {
      setLoading((prev) => ({ ...prev, hospitalDepartments: false }));
    }
  };

  const filteredDepartments = hospitaldepartmentDatas.filter((dept) =>
    dept.departmentName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    handleFetchDepartment();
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
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={4}>
              <Typography variant="h4" fontWeight="bold" color="primary.dark">
                <BusinessIcon fontSize="large" sx={{ verticalAlign: 'middle', mr: 1 }} />
                ClearSight Department Management
              </Typography>
            </Stack>
          </motion.div>

          {/* Add Department Card */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Card
              component="form"
              onSubmit={handleSubmit}
              sx={{ mb: 4, p: 4, bgcolor: 'background.paper' }}
            >
              <Typography variant="h6" fontWeight="600" gutterBottom>
                Add New Department
              </Typography>
              <Divider sx={{ my: 2 }} />

              <Stack spacing={3} alignItems="center">
                <FormControl fullWidth>
                  <InputLabel id="department-label">Select Department</InputLabel>
                  <Select
                    labelId="department-label"
                    id="department-select"
                    value={departmentid}
                    label="Select Department"
                    onChange={(e) => setDepartmentId(e.target.value)}
                    disabled={loading.departments || loading.submitting}
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="">
                      <em>Select a department</em>
                    </MenuItem>
                    {departmentDatas.map((row) => (
                      <MenuItem key={row._id} value={row._id}>
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <CategoryIcon fontSize="small" color="action" />
                          <span>{row.departmentName}</span>
                        </Stack>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  startIcon={
                    loading.submitting ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      <AddIcon />
                    )
                  }
                  disabled={!departmentid || loading.submitting}
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontWeight: 'bold',
                    boxShadow: '0 4px 6px rgba(74, 111, 165, 0.1)',
                    '&:hover': {
                      boxShadow: '0 6px 10px rgba(74, 111, 165, 0.15)',
                      bgcolor: 'primary.dark',
                    },
                  }}
                  aria-label="add department"
                >
                  Add Department
                </Button>
              </Stack>
            </Card>
          </motion.div>

          {/* Current Departments Table */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Paper sx={{ overflow: 'hidden', bgcolor: 'background.paper' }}>
              <Box
                sx={{
                  p: 3,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  bgcolor: 'grey.100',
                }}
              >
                <Typography variant="h6" fontWeight="600">
                  Current Hospital Departments
                </Typography>

                <Stack direction="row" spacing={2}>
                  <TextField
                    size="small"
                    placeholder="Search departments..."
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon color="action" />
                        </InputAdornment>
                      ),
                      sx: {
                        borderRadius: 2,
                        bgcolor: 'background.paper',
                      },
                    }}
                    sx={{ width: 300 }}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    aria-label="search departments"
                  />

                  <Tooltip title="Refresh data">
                    <IconButton
                      onClick={handleFetchAll}
                      sx={{
                        border: '1px solid',
                        borderColor: 'grey.200',
                        bgcolor: 'background.paper',
                      }}
                      aria-label="refresh data"
                    >
                      <RefreshIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Box>

              {loading.hospitalDepartments ? (
                <Box sx={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CircularProgress />
                </Box>
              ) : filteredDepartments.length === 0 ? (
                <Box
                  sx={{
                    height: 400,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 2,
                  }}
                >
                  <BusinessIcon sx={{ fontSize: 60, color: 'text.disabled' }} />
                  <Typography variant="h6" color="text.secondary">
                    {searchQuery ? 'No matching departments found' : 'No departments added yet'}
                  </Typography>
                  <Typography color="text.secondary">
                    {searchQuery ? 'Try a different search term' : 'Add departments using the form above'}
                  </Typography>
                </Box>
              ) : (
                <DataGrid
                  rows={filteredDepartments}
                  columns={columns}
                  loading={loading.hospitalDepartments}
                  initialState={{
                    pagination: {
                      paginationModel: { pageSize: 5 },
                    },
                    sorting: {
                      sortModel: [{ field: 'departmentName', sort: 'asc' }],
                    },
                  }}
                  pageSizeOptions={[5]}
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
                      bgcolor: 'grey.100',
                      borderBottom: '1px solid',
                      borderColor: 'grey.200',
                    },
                    '& .MuiDataGrid-cell': {
                      borderBottom: '1px solid',
                      borderColor: 'grey.200',
                      py: 2,
                    },
                    '& .MuiDataGrid-row': {
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        bgcolor: 'grey.100',
                      },
                    },
                    '& .MuiDataGrid-footerContainer': {
                      borderTop: '1px solid',
                      borderColor: 'grey.200',
                      bgcolor: 'grey.100',
                    },
                  }}
                  getRowHeight={() => 'auto'}
                />
              )}
            </Paper>
          </motion.div>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default Department;
