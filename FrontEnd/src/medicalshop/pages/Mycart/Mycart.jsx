  import React, { useState, useEffect } from 'react';
  import { useParams, useNavigate } from 'react-router-dom';
  import axios from 'axios';
  import {
    Container,
    Typography,
    Card,
    CardContent,
    Grid,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    CircularProgress,
    Button,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Box,
    Alert
  } from '@mui/material';
  import { Delete, ShoppingCart, CalendarToday, Person, AttachMoney, Add, Remove } from '@mui/icons-material';

  const MedicineCartPage = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const medicalshopId = sessionStorage.getItem('mid');
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    useEffect(() => {
      fetchMedicineCartData();
    }, [id]);

    const fetchMedicineCartData = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/MedicineWithCart/${id}`);
        setBooking(response.data.booking);
        console.log(response.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch booking data');
      } finally {
        setLoading(false);
      }
    };

    const handleRemoveItem = async (cartItemId) => {
      try {
        await axios.delete(`http://localhost:5000/Medicinecart/${cartItemId}`);
        setBooking(prev => ({
          ...prev,
          cartItems: prev.cartItems.filter(item => item._id !== cartItemId)
        }));
      } catch (err) {
        setError('Failed to remove item');
      }
    };

    const handleQuantityChange = async (itemId, newQuantity) => {
      try {
        const item = booking.cartItems.find(i => i._id === itemId);
        const remainingStock = item.remainingStock || 0;
        const adjustedQuantity = Math.max(1, Math.min(newQuantity, remainingStock));

        await axios.put(`http://localhost:5000/Medicinecart/${itemId}`, { 
          quantity: adjustedQuantity 
        });
        
        setBooking(prev => ({
          ...prev,
          cartItems: prev.cartItems.map(item => 
            item._id === itemId ? { ...item, medicinecartQty: adjustedQuantity.toString() } : item
          )
        }));
      } catch (err) {
        setError('Failed to update quantity');
        console.error(err);
      }
    };

    const handleCheckout = async (bid) => {
      try {
        await axios.put(`http://localhost:5000/MedicinebookingPut/${bid}`, { medicinebookingAmount: totalAmount });
        fetchMedicineCartData();
        navigate(`/medicalshop/viewbooking`);
      } catch (err) {
        setError('Failed to complete checkout');
      }
    };

    if (loading) {
      return (
        <Container maxWidth="lg" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
          <CircularProgress size={60} />
        </Container>
      );
    }

    if (error) {
      return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Typography color="error" variant="h6">{error}</Typography>
        </Container>
      );
    }

    if (!booking || !booking.cartItems || booking.cartItems.length === 0) {
      return (
        <Container maxWidth="lg" sx={{ py: 4, textAlign: 'center' }}>
          <ShoppingCart sx={{ fontSize: 80, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h5" gutterBottom>No Active Booking Found</Typography>
          <Typography variant="body1" color="text.secondary">
            You don't have any active bookings. Start shopping to add items to your cart.
          </Typography>
        </Container>
      );
    }

    const totalAmount = booking.cartItems.reduce((sum, item) => {
      const price = parseFloat(item.medicineDetails?.medicinePrice) || 0;
      const quantity = parseInt(item.medicinecartQty) || 1;
      return sum + (price * quantity);
    }, 0);

    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Card elevation={3} sx={{ mb: 4 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <Typography variant="h5" component="div" gutterBottom>
                  <ShoppingCart sx={{ verticalAlign: 'middle', mr: 1 }} />
                  Your Shopping Cart
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Booking ID: {booking._id}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
                <Chip
                  icon={<CalendarToday fontSize="small" />}
                  label={`Created: ${new Date(booking.medicinebookingDate).toLocaleDateString()}`}
                  sx={{ mr: 1, mb: 1 }}
                />
                <Chip
                  icon={<Person fontSize="small" />}
                  label={`User: ${booking.userDetails?.userName || 'Unknown'}`}
                  color="primary"
                  sx={{ mb: 1 }}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <TableContainer component={Paper} elevation={3} sx={{ mb: 4 }}>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: 'primary.main' }}>
                <TableCell sx={{ color: 'common.white' }}>Product</TableCell>
                <TableCell sx={{ color: 'common.white' }}>Details</TableCell>
                <TableCell sx={{ color: 'common.white' }} align="right">Price</TableCell>
                <TableCell sx={{ color: 'common.white' }} align="center">Quantity</TableCell>
                <TableCell sx={{ color: 'common.white' }} align="right">Subtotal</TableCell>
                <TableCell sx={{ color: 'common.white' }} align="right">Remaining Stock</TableCell>
                <TableCell sx={{ color: 'common.white' }} align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {booking.cartItems.map((item) => {
                const quantity = parseInt(item.medicinecartQty) || 1;
                const price = parseFloat(item.medicineDetails?.medicinePrice) || 0;
                const remainingStock = item.remainingStock || 0;

                return (
                  <TableRow key={item._id} hover>
                    <TableCell>
                      <Typography fontWeight="bold">{item.medicineDetails.medicineName}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {item.medicineDetails.medicineDetails?.substring(0, 50) || 'No description'}...
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Button 
                        size="small" 
                        onClick={() => {
                          setSelectedItem(item);
                          setOpenDialog(true);
                        }}
                      >
                        View Details
                      </Button>
                    </TableCell>
                    <TableCell align="right">
                      <AttachMoney fontSize="small" sx={{ verticalAlign: 'text-top' }} />
                      {price.toFixed(2)}
                    </TableCell>
                    <TableCell align="center">
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <IconButton 
                          size="small" 
                          onClick={() => handleQuantityChange(item._id, quantity - 1)}
                          disabled={quantity <= 1}
                        >
                          <Remove fontSize="small" />
                        </IconButton>
                        <Typography variant="body1" sx={{ mx: 2 }}>
                          {quantity}
                        </Typography>
                        <IconButton 
                          size="small" 
                          onClick={() => handleQuantityChange(item._id, quantity + 1)}
                          disabled={quantity >= remainingStock}
                        >
                          <Add fontSize="small" />
                        </IconButton>
                      </Box>
                      {remainingStock < quantity && (
                        <Alert severity="warning" sx={{ mt: 1 }}>
                          Stock insufficient!
                        </Alert>
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <AttachMoney fontSize="small" sx={{ verticalAlign: 'text-top' }} />
                      {(price * quantity).toFixed(2)}
                    </TableCell>
                    <TableCell align="right">
                      {remainingStock}
                    </TableCell>
                    <TableCell align="center">
                      <IconButton 
                        color="error" 
                        onClick={() => handleRemoveItem(item._id)}
                      >
                        <Delete />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
              <TableRow>
                <TableCell colSpan={4} align="right">
                  <Typography variant="h6">Total:</Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography variant="h6">
                    <AttachMoney fontSize="small" sx={{ verticalAlign: 'text-top' }} />
                    {totalAmount.toFixed(2)}
                  </Typography>
                </TableCell>
                <TableCell colSpan={2} align="center">
                  <Button 
                    variant="contained" 
                    color="primary"
                    onClick={() => handleCheckout(booking._id)}
                    disabled={booking.cartItems.length === 0 || booking.cartItems.some(item => parseInt(item.medicinecartQty) > item.remainingStock)}
                  >
                    Checkout
                  </Button>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>

        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md">
          <DialogTitle>
            {selectedItem?.medicineDetails?.medicineName || 'Product Details'}
          </DialogTitle>
          <DialogContent dividers>
            {selectedItem && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>Details</Typography>
                  <Typography paragraph>
                    {selectedItem.medicineDetails.medicineDetails || 'No description available'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Price: ₹{parseFloat(selectedItem.medicineDetails?.medicinePrice).toFixed(2)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Quantity: {selectedItem.medicinecartQty || 1}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom>Stock Info</Typography>
                  <Typography variant="body2">
                    <strong>Total Stock:</strong> {selectedItem.stockQty || 0}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Reserved:</strong> {selectedItem.totalReservedQty || 0}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Remaining:</strong> {selectedItem.remainingStock || 0}
                  </Typography>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenDialog(false)}>Close</Button>
          </DialogActions>
        </Dialog>
      </Container>
    );
  };

  export default MedicineCartPage;