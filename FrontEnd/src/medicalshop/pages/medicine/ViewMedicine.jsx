import { Avatar, Box, Card, Typography, Grid, Button, TextField } from '@mui/material';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Bounce, ToastContainer, toast } from 'react-toastify';

const Medicine = () => {
  const navigate = useNavigate();
  const notify = (msg) => toast(msg);
  
  const mid = sessionStorage.getItem('mid');
  const { id } = useParams();
  
  const [medicine, setMedicine] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  const handleFetchAll = () => {
    axios.get(`http://localhost:5000/MedicalshopMedicine/${mid}`)
      .then((res) => {
        console.log('Fetched medicine data:', res.data.medicine);
        setMedicine(res.data.medicine);
      })
      .catch((err) => {
        console.error('Error fetching medicines:', err);
        notify('Failed to load medicines');
      });
  };

  useEffect(() => {
    handleFetchAll();
  }, []);

  const setViewcart = () => {
    navigate(`/medicalshop/mycart/${id}`);
  };

  const setCart = (med) => {
    const data = {
      medicineId: med,
      medicinebookingId: id
    };
    axios.post(`http://localhost:5000/Medicinecart/${mid}`, data)
      .then((res) => {
        notify(res.data.message);
        handleFetchAll();
      })
      .catch((err) => {
        notify(err.response?.data?.message || 'Failed to add to cart');
      });
  };

  const filteredMedicines = medicine.filter((item) =>
    item.medicineName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate counts
  const totalMedicines = filteredMedicines.length;
  const inStockCount = filteredMedicines.filter(item => item.remainingStock > 0).length;
  const outOfStockCount = totalMedicines - inStockCount;

  return (
    <Box sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', bgcolor: '#f4f6f8', minHeight: '100vh' }}>
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition={Bounce}
      />
      
      <Typography variant="h4" align="center" gutterBottom sx={{ fontWeight: 'bold', color: 'rgb(134, 117, 2)', mb: 2, fontFamily: 'times new roman' }}>
        Available Medicines
      </Typography>

      {/* Medicine Counts in Card Format */}
      <Grid container spacing={2} justifyContent="center" sx={{ mb: 3 }}>
        <Grid item>
          <Card sx={{ 
            p: 2, 
            textAlign: 'center',
            backgroundColor: '#e3f2fd',
            minWidth: 120
          }}>
            <Typography variant="subtitle2" sx={{ color: '#1976d2' }}>Total Medicine</Typography>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#0d47a1' }}>{totalMedicines}</Typography>
          </Card>
        </Grid>
        <Grid item>
          <Card sx={{ 
            p: 2, 
            textAlign: 'center',
            backgroundColor: '#e8f5e9',
            minWidth: 120
          }}>
            <Typography variant="subtitle2" sx={{ color: '#2e7d32' }}>In Stock</Typography>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1b5e20' }}>{inStockCount}</Typography>
          </Card>
        </Grid>
        <Grid item>
          <Card sx={{ 
            p: 2, 
            textAlign: 'center',
            backgroundColor: '#ffebee',
            minWidth: 120
          }}>
            <Typography variant="subtitle2" sx={{ color: '#c62828' }}>Out of Stock</Typography>
            <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#b71c1c' }}>{outOfStockCount}</Typography>
          </Card>
        </Grid>
      </Grid>

      <TextField
        label="Search Medicines"
        variant="outlined"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        sx={{ 
          mb: 4, 
          width: '50%', 
          maxWidth: '500px',
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            backgroundColor: 'white'
          }
        }}
      />

      <Grid container spacing={4} justifyContent="center" maxWidth="1200px">
        {filteredMedicines.map((item, key) => (
          <Grid item key={key} xs={12} sm={6} md={4} lg={3}>
            <Card
              sx={{
                p: 3,
                textAlign: 'center',
                boxShadow: 5,
                borderRadius: 3,
                transition: '0.3s',
                '&:hover': { boxShadow: 8, transform: 'scale(1.05)' },
                backgroundColor: 'white',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Avatar src={item.medicinePhoto} sx={{ width: 100, height: 100, mb: 2, border: '3px solid #3f51b5' }} />
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#2c387e' }}>{item.medicineName}</Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mt: 1, textAlign: 'center' }}>{item.medicineDetails}</Typography>
              <Typography variant="h6" sx={{ mt: 2, color: '#d32f2f', fontWeight: 'bold' }}>₹{item.medicinePrice}</Typography>
              <Typography variant="body2" sx={{ mt: 1, color: item.remainingStock > 0 ? 'green' : 'red' }}>
                {item.remainingStock > 0 ? `In Stock: ${item.remainingStock}` : 'Out of Stock'}
              </Typography>
              <Button 
                variant="contained" 
                color="primary" 
                sx={{ mt: 2, borderRadius: 2, backgroundColor: 'rgb(134, 117, 2)' }} 
                onClick={() => setCart(item._id)}
                disabled={item.remainingStock <= 0}
              >
                Add To Cart
              </Button>
            </Card>
          </Grid>
        ))}
      </Grid>
      <Button 
        variant="contained" 
        color="primary" 
        sx={{ mt: 2, borderRadius: 2, backgroundColor: 'rgb(134, 117, 2)' }} 
        onClick={setViewcart}
      >
        View Cart
      </Button>
    </Box>
  );
};

export default Medicine;