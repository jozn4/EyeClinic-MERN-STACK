import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Button,
  Divider,
  List,
  ListItem,
  ListItemText,
  Avatar,
  Chip,
  Grid,
} from '@mui/material';
import { Print, ArrowBack, Receipt } from '@mui/icons-material';
import axios from 'axios';
import moment from 'moment';
import { styled } from '@mui/material/styles';

// Styled Components
const InvoicePaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  maxWidth: 800,
  margin: 'auto',
  boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)',
  borderTop: '4px solid #8e6e53',
  backgroundColor: theme.palette.background.paper,
}));

const HeaderBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: theme.spacing(3),
}));

const StatusChip = styled(Chip)(({ status }) => ({
  fontWeight: 'bold',
  borderRadius: '4px',
  ...(status === 0 && {
    backgroundColor: '#e3f2fd',
    color: '#1976d2',
    borderLeft: '3px solid #1976d2',
  }),
  ...(status === 1 && {
    backgroundColor: '#e8f5e9',
    color: '#388e3c',
    borderLeft: '3px solid #388e3c',
  }),
  ...(status === 2 && {
    backgroundColor: '#fff8e1',
    color: '#ffa000',
    borderLeft: '3px solid #ffa000',
  }),
  ...(status === 3 && {
    backgroundColor: '#f3e5f5',
    color: '#7b1fa2',
    borderLeft: '3px solid #7b1fa2',
  }),
  ...((status === null || status === undefined || isNaN(status)) && {
    backgroundColor: '#f5f5f5',
    color: '#9e9e9e',
    borderLeft: '3px solid #9e9e9e',
  }),
}));

const Invoice = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoiceData, setInvoiceData] = useState({
    user: {},
    medicalshop: {},
    medicines: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Function to map medicinebookingStatus to label
  const getStatusLabel = (status) => {
    const statusNum = Number(status);
    const statusConfig = {
      0: 'Processing',
      1: 'Packed',
      2: 'Ready',
      3: 'Delivered',
    };
    return statusConfig[statusNum] || 'Pending';
  };

  // Function to handle print
  const handlePrint = () => {
    const printContent = document.getElementById('invoice-print');
    const originalContent = document.body.innerHTML;
    document.body.innerHTML = printContent.outerHTML;
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload(); // Restore the page
  };

  useEffect(() => {
    const fetchInvoiceData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`http://localhost:5000/GetMedicinebookingById/${id}`);
        console.log('Invoice Response:', response.data);

        // Validate and transform the data
        const medicinebooking = response.data.medicinebooking || {};
        const medicinebookingDate = medicinebooking.medicinebookingDate
          ? new Date(medicinebooking.medicinebookingDate)
          : null;

        if (medicinebookingDate && isNaN(medicinebookingDate.getTime())) {
          console.warn('Invalid medicinebookingDate:', medicinebooking.medicinebookingDate);
        }

        const transformedData = {
          ...medicinebooking,
          medicinebookingDate: medicinebookingDate && !isNaN(medicinebookingDate.getTime())
            ? medicinebookingDate
            : new Date(),
          medicines: medicinebooking.medicines || [],
          user: medicinebooking.user || {},
          medicalshop: medicinebooking.medicalshop || {},
        };

        setInvoiceData(transformedData);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch invoice data');
        console.error('Error fetching invoice:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoiceData();
  }, [id]);

  if (loading) return <LoadingComponent />;
  if (error) return <ErrorComponent error={error} navigate={navigate} />;
  if (!invoiceData || !invoiceData._id) return <NoDataComponent />;

  return (
    <Box sx={{ p: 3, backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      {/* Print and Back buttons */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between' }}>
        <Button variant="outlined" startIcon={<ArrowBack />} onClick={() => navigate(-1)}>
          Back to Orders
        </Button>
        <Button variant="contained" startIcon={<Print />} onClick={handlePrint}>
          Print Invoice
        </Button>
      </Box>

      <InvoicePaper id="invoice-print">
        {/* Header with invoice info */}
        <HeaderBox>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#8e6e53' }}>
              <Receipt sx={{ verticalAlign: 'middle', mr: 1 }} />
              Invoice
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Order ID: #{invoiceData._id?.slice(-8).toUpperCase() || 'N/A'}
            </Typography>
          </Box>
          <Box textAlign="right">
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              {invoiceData.medicalshop?.medicalshopName || 'Medical Shop'}
            </Typography>
            <Typography variant="body2">
              {invoiceData.medicalshop?.address || 'Address not available'}
            </Typography>
            <Typography variant="body2">
              Phone: {invoiceData.medicalshop?.phone || 'N/A'}
            </Typography>
          </Box>
        </HeaderBox>

        {/* Customer and Medical Shop Info */}
        <Grid container spacing={4} sx={{ mb: 3 }}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
              Customer Details:
            </Typography>
            <Typography variant="body1">
              {invoiceData.user?.name || 'Customer'}
            </Typography>
            <Typography variant="body2">
              {invoiceData.user?.email || 'Email not available'}
            </Typography>
            <Typography variant="body2">
              Phone: {invoiceData.user?.phone || 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
              Medical Shop:
            </Typography>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Avatar sx={{ bgcolor: '#8e6e53', width: 32, height: 32 }}>
                {invoiceData.medicalshop?.medicalshopName?.charAt(0) || 'M'}
              </Avatar>
              <Typography variant="body1">
                {invoiceData.medicalshop?.medicalshopName || 'Medical Shop'}
              </Typography>
            </Box>
            <Typography variant="body2">
              {invoiceData.medicalshop?.address || 'Address not available'}
            </Typography>
            <Typography variant="body2">
              Phone: {invoiceData.medicalshop?.phone || 'N/A'}
            </Typography>
          </Grid>

          {/* Order Date and Status */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
              Order Date:
            </Typography>
            <Typography variant="body1">
              {invoiceData.medicinebookingDate && !isNaN(invoiceData.medicinebookingDate.getTime())
                ? moment(invoiceData.medicinebookingDate).format('MMMM Do, YYYY')
                : 'N/A'}
            </Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
              Order Status:
            </Typography>
            <StatusChip
              label={getStatusLabel(invoiceData.medicinebookingStatus)}
              status={Number(invoiceData.medicinebookingStatus) || null}
            />
          </Grid>
        </Grid>

        {/* Medicines List */}
        <Divider sx={{ my: 3 }} />
        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
          Ordered Medicines
        </Typography>

        <List>
          <ListItem sx={{ backgroundColor: '#f9f9f9', borderRadius: 1 }}>
            <ListItemText primary="Medicine" />
            <ListItemText primary="Qty" sx={{ textAlign: 'right' }} />
            <ListItemText primary="Price" sx={{ textAlign: 'right' }} />
            <ListItemText primary="Total" sx={{ textAlign: 'right' }} />
          </ListItem>

          {invoiceData.medicines?.length > 0 ? (
            invoiceData.medicines.map((medicine, index) => (
              <ListItem key={index} sx={{ borderBottom: '1px solid #eee' }}>
                <ListItemText
                  primary={medicine.medicineName || 'Medicine'}
                  secondary={medicine.description || 'No description'}
                />
                <ListItemText
                  primary={medicine.quantity || 0}
                  sx={{ textAlign: 'right' }}
                />
                <ListItemText
                  primary={`₹${Number(medicine.price || 0).toFixed(2)}`}
                  sx={{ textAlign: 'right' }}
                />
                <ListItemText
                  primary={`₹${(Number(medicine.quantity || 0) * Number(medicine.price || 0)).toFixed(2)}`}
                  sx={{ textAlign: 'right' }}
                />
              </ListItem>
            ))
          ) : (
            <ListItem>
              <ListItemText primary="No medicines listed" />
            </ListItem>
          )}
        </List>

        {/* Order Summary */}
        <Divider sx={{ my: 3 }} />
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Box sx={{ width: '300px' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
              <Typography>Subtotal:</Typography>
              <Typography>₹{Number(invoiceData.medicinebookingAmount || 0).toFixed(2)}</Typography>
            </Box>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Total:</Typography>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                ₹{Number(invoiceData.medicinebookingAmount || 0).toFixed(2)}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* Footer */}
        <Divider sx={{ my: 3 }} />
        <Box sx={{ mt: 4 }}>
          <Typography variant="body2" color="text.secondary">
            Thank you for your order. Please contact us if you have any questions.
          </Typography>
        </Box>
      </InvoicePaper>
    </Box>
  );
};

// Helper components
const LoadingComponent = () => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
    <Typography variant="h6">Loading invoice...</Typography>
  </Box>
);

const ErrorComponent = ({ error, navigate }) => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh" flexDirection="column">
    <Typography variant="h6" color="error">{error}</Typography>
    <Button variant="contained" startIcon={<ArrowBack />} onClick={() => navigate(-1)} sx={{ mt: 2 }}>
      Go Back
    </Button>
  </Box>
);

const NoDataComponent = () => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
    <Typography variant="h6">No invoice data available</Typography>
  </Box>
);

export default Invoice;