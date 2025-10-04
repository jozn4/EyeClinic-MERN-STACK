import { Box, Paper, Typography, Button, Chip, CircularProgress, Grid, Avatar } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Payment, Visibility, Receipt, LocalPharmacy, CheckCircle, Refresh, ShoppingBasket } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { styled } from '@mui/material/styles';

// Custom color definitions
const primaryColor = '#8e6e53'; // Earthy brown
const primaryLight = 'rgba(142, 110, 83, 0.1)';
const primaryDark = 'rgba(142, 110, 83, 0.8)';
const secondaryColor = '#6b8e23'; // Olive green
const accentColor = '#d2691e'; // Chocolate

// Gradient background
const gradientBg = 'linear-gradient(135deg, #f5f7fa 0%, #e4e8eb 100%)';

const StatusChip = styled(Chip)(({ status }) => ({
  fontWeight: 'bold',
  borderRadius: '4px',
  ...(status === 0 && { 
    backgroundColor: '#e3f2fd', 
    color: '#1976d2',
    borderLeft: '3px solid #1976d2'
  }), // Processing
  ...(status === 1 && { 
    backgroundColor: '#e8f5e9', 
    color: '#2e7d32',
    borderLeft: '3px solid #2e7d32'
  }), // Packed
  ...(status === 2 && { 
    backgroundColor: '#fff3e0', 
    color: '#ed6c02',
    borderLeft: '3px solid #ed6c02'
  }), // Ready for delivery
  ...(status === 3 && { 
    backgroundColor: '#f3e5f5', 
    color: '#9c27b0',
    borderLeft: '3px solid #9c27b0'
  }), // PickUp
  ...(status === 4 && { 
    backgroundColor: '#e0f7fa', 
    color: '#00acc1',
    borderLeft: '3px solid #00acc1'
  }), // Out for Delivery
  ...(status === 5 && { 
    backgroundColor: '#e8f5e9', 
    color: '#2e7d32',
    borderLeft: '3px solid #2e7d32'
  }), // Delivered
}));

const StatCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(3),
  borderRadius: '12px',
  boxShadow: '0 4px 20px 0 rgba(0,0,0,0.08)',
  transition: 'transform 0.3s ease-in-out',
  '&:hover': {
    transform: 'translateY(-5px)'
  },
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  height: '100%'
}));

const ViewBooking = () => {
  const navigate = useNavigate();
  const uid = sessionStorage.getItem('uid');
  const [loading, setLoading] = useState(true);
  const [medicinebookingDatas, setBookingDatas] = useState([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    delivered: 0,
    processing: 0,
    totalAmount: 0
  });

  const columns = [
    { 
      field: 'id', 
      headerName: 'ORDER ID', 
      flex: 0.8,
      renderCell: (params) => (
        <Typography fontWeight="bold" color={primaryColor}>
          #{params.value}
        </Typography>
      )
    },
    {
      field: 'medicalshopName',
      headerName: 'MEDICAL SHOP',
      flex: 1.2,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar sx={{ 
            bgcolor: primaryLight, 
            color: primaryColor,
            width: 32,
            height: 32,
            fontSize: '0.8rem'
          }}>
            {params.value ? params.value.charAt(0) : 'N'}
          </Avatar>
          <Typography fontWeight="500">
            {params.value || 'N/A'}
          </Typography>
        </Box>
      )
    },
    {
      field: 'medicinebookingDate',
      headerName: 'ORDER DATE',
      flex: 1,
      renderCell: (params) => (
        <Typography variant="body2" color="text.secondary">
          {new Date(params.value).toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          })}
        </Typography>
      )
    },
    {
      field: 'medicinebookingAmount',
      headerName: 'AMOUNT (₹)',
      flex: 0.8,
      renderCell: (params) => (
        <Typography fontWeight="bold" color={params.value ? secondaryColor : 'text.secondary'}>
          {params.value ? `₹${Number(params.value).toFixed(2)}` : 'Pending'}
        </Typography>
      )
    },
    {
      field: 'medicinebookingStatus',
      headerName: 'STATUS',
      flex: 1,
      renderCell: (params) => {
        const status = Number(params.value);
        const statusMap = {
          0: { label: 'Processing', color: 'primary' },
          1: { label: 'Packed', color: 'success' },
          2: { label: 'Ready for Delivery', color: 'warning' },
          3: { label: 'PickUp', color: 'secondary' },
          4: { label: 'Out for Delivery', color: 'info' },
          5: { label: 'Delivered', color: 'success' }
        };
        
        return (
          <StatusChip 
            label={statusMap[status]?.label || 'Pending'} 
            status={status}
          />
        );
      },
    },
    {
      field: 'actions',
      headerName: 'ACTIONS',
      flex: 1.5,
      renderCell: (params) => {
        const status = Number(params.row.medicinebookingStatus);
        
        return (
          <Box sx={{ display: 'flex', gap: 1 }}>
            {/* <Button
              variant="outlined"
              color="primary"
              startIcon={<Visibility />}
              onClick={() => navigate(`/order-details/${params.row._id}`)}
              size="small"
              sx={{ 
                textTransform: 'none',
                borderColor: primaryColor,
                color: primaryColor,
                '&:hover': {
                  backgroundColor: primaryLight,
                  borderColor: primaryDark
                }
              }}
            >
              View
            </Button> */}
            
            {status === 1 && (
              <Button
                variant="contained"
                startIcon={<Payment />}
                onClick={() => navigate(`/medicinepayment/${params.row._id}`)}
                size="small"
                sx={{ 
                  textTransform: 'none',
                  backgroundColor: secondaryColor,
                  '&:hover': { backgroundColor: '#5a7a1e' }
                }}
              >
                Pay Now
              </Button>
            )}
            
            {(status === 2 || status === 3 || status === 4 || status === 5) && (
              <Button
                variant="contained"
                startIcon={<Receipt />}
                onClick={() => navigate(`/User/invoice/${params.row._id}`)}
                size="small"
                sx={{ 
                  textTransform: 'none',
                  backgroundColor: accentColor,
                  '&:hover': { backgroundColor: '#b35917' }
                }}
              >
                Invoice
              </Button>
            )}
          </Box>
        );
      },
    },
  ];

  const handleFetchAll = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/GetMedicinebooking/${uid}`);
      
      // Calculate statistics
      const orders = response.data.medicinebooking || [];
      const totalOrders = orders.length;
      const delivered = orders.filter(o => Number(o.medicinebookingStatus) === 5).length;
      const processing = orders.filter(o => Number(o.medicinebookingStatus) < 5).length;
      const totalAmount = orders.reduce((sum, order) => sum + (Number(order.medicinebookingAmount) || 0), 0);
      
      setStats({
        totalOrders,
        delivered,
        processing,
        totalAmount
      });
      
      setBookingDatas(orders);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    handleFetchAll();
  }, []);

  const bookingDatasWithId = medicinebookingDatas.map((row, index) => ({ 
    ...row, 
    id: index + 1,
    medicalshopName: row.medicalshopId?.medicalshopName || 'Unknown Shop'
  }));

  return (
    <Box sx={{ 
      p: 3,
      background: gradientBg,
      minHeight: '100vh'
    }}>
      <Paper sx={{ 
        p: 3, 
        borderRadius: 3,
        boxShadow: '0px 4px 30px rgba(0, 0, 0, 0.08)',
        borderTop: `4px solid ${primaryColor}`,
        background: 'white'
      }}>
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          mb: 4
        }}>
          <Box>
            <Typography variant="h4" sx={{ 
              fontWeight: 'bold', 
              color: primaryColor,
              fontFamily: 'Merriweather, serif',
              mb: 0.5
            }}>
              My Medicine Orders
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Track and manage all your medicine orders
            </Typography>
          </Box>
          
          <Button 
            variant="contained"
            startIcon={<Refresh />}
            onClick={handleFetchAll}
            sx={{ 
              backgroundColor: primaryColor,
              '&:hover': { backgroundColor: primaryDark },
              px: 3,
              py: 1,
              borderRadius: '8px'
            }}
          >
            Refresh
          </Button>
        </Box>
        
        {/* Statistics Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard>
              <LocalPharmacy sx={{ 
                fontSize: '2.5rem', 
                color: primaryColor,
                mb: 1
              }} />
              <Typography variant="h5" fontWeight="bold">
                {stats.totalOrders}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Orders
              </Typography>
            </StatCard>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <StatCard>
              <CheckCircle sx={{ 
                fontSize: '2.5rem', 
                color: secondaryColor,
                mb: 1
              }} />
              <Typography variant="h5" fontWeight="bold">
                {stats.delivered}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Delivered
              </Typography>
            </StatCard>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <StatCard>
              <ShoppingBasket sx={{ 
                fontSize: '2.5rem', 
                color: accentColor,
                mb: 1
              }} />
              <Typography variant="h5" fontWeight="bold">
                {stats.processing}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                In Progress
              </Typography>
            </StatCard>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <StatCard>
              <Receipt sx={{ 
                fontSize: '2.5rem', 
                color: '#6a1b9a',
                mb: 1
              }} />
              <Typography variant="h5" fontWeight="bold">
                ₹{typeof stats.totalAmount === 'number' ? stats.totalAmount.toFixed(2) : '0.00'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Spent
              </Typography>
            </StatCard>
          </Grid>
        </Grid>
        
        <Box sx={{ 
          height: 500, 
          width: '100%',
          borderRadius: '12px',
          overflow: 'hidden',
          boxShadow: '0 2px 10px rgba(0,0,0,0.05)'
        }}>
          {loading ? (
            <Box sx={{ 
              height: '100%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              flexDirection: 'column',
              gap: 2
            }}>
              <CircularProgress sx={{ color: primaryColor }} size={60} thickness={4} />
              <Typography color="text.secondary">
                Loading your orders...
              </Typography>
            </Box>
          ) : (
            <DataGrid
              rows={bookingDatasWithId}
              columns={columns}
              loading={loading}
              initialState={{
                pagination: { paginationModel: { pageSize: 7 } },
                sorting: { sortModel: [{ field: 'medicinebookingDate', sort: 'desc' }] }
              }}
              pageSizeOptions={[7, 10, 25]}
              disableRowSelectionOnClick
              sx={{
                '& .MuiDataGrid-cell': {
                  py: 1.5,
                  borderBottom: '1px solid rgba(0, 0, 0, 0.05)'
                },
                '& .MuiDataGrid-columnHeaders': {
                  backgroundColor: primaryLight,
                  fontSize: '0.9rem',
                  fontWeight: 'bold',
                  color: primaryDark,
                  borderBottom: `2px solid ${primaryColor}`
                },
                '& .MuiDataGrid-row:hover': {
                  backgroundColor: primaryLight,
                },
                '& .MuiDataGrid-footerContainer': {
                  borderTop: '1px solid rgba(0, 0, 0, 0.05)'
                },
                '& .MuiDataGrid-virtualScroller': {
                  backgroundColor: 'rgba(255, 255, 255, 0.7)'
                }
              }}
            />
          )}
        </Box>
        
        <Box sx={{ 
          mt: 4, 
          p: 3, 
          backgroundColor: primaryLight,
          borderRadius: 2,
          borderLeft: `3px solid ${primaryColor}`,
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}>
          <LocalPharmacy sx={{ color: primaryColor }} />
          <Typography variant="body2" color="text.secondary">
            <strong>Note:</strong> Your orders will appear here once processed. 
            For packed orders, please complete the payment to proceed with delivery.
            Contact support if you have any questions about your orders.
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default ViewBooking;