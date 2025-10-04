import { Box, Button, Card, Checkbox, FormControl, FormControlLabel, FormGroup, FormLabel, TextField, Typography, Paper } from '@mui/material';
import React, { useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { styled } from '@mui/material/styles';

// Styled components for better appearance
const StyledCard = styled(Card)(({ theme }) => ({
  maxWidth: 600,
  margin: '2rem auto',
  padding: '2rem',
  borderRadius: '15px',
  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
  backgroundColor: '#f9f9f9',
}));

const StyledTextField = styled(TextField)(({ theme }) => ({
  marginBottom: '1.5rem',
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: '#e0e0e0',
    },
    '&:hover fieldset': {
      borderColor: '#867502',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#867502',
    },
  },
}));

const SubmitButton = styled(Button)(({ theme }) => ({
  backgroundColor: '#867502',
  color: 'white',
  padding: '12px 24px',
  borderRadius: '8px',
  fontWeight: 'bold',
  '&:hover': {
    backgroundColor: '#6a5d01',
    transform: 'translateY(-2px)',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
  },
  transition: 'all 0.3s ease',
}));

const PriceDisplay = styled(Paper)(({ theme }) => ({
  padding: '1rem',
  margin: '1.5rem 0',
  backgroundColor: '#f5f5f5',
  borderLeft: '4px solid #867502',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
}));

const HomeConsult = () => {
  const notify = () => toast.success("Appointment added successfully!");
  const notifyError = () => toast.error("Error submitting appointment");

  const { id } = useParams();
  const navigate = useNavigate();

  const [details, setDetails] = useState("");
  const [sample, setSample] = useState("no");
  const [currentDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Default consultation fee
  const consultationFee = 250; // You can make this dynamic if needed

  const handleSampleChange = (event) => {
    const { name } = event.target;
    setSample(name);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!details) {
      toast.warning("Please provide consultation details");
      return;
    }

    const data = {
      homeconsultDate: currentDate,
      homeconsultDetails: details,
      userId: sessionStorage.getItem('uid'),
      hospitalId: id,
      labSample: sample,
      homeconsultAmount: consultationFee, // Adding the fee to the data
      status: 'pending' // Adding status field
    };
    
    axios.post("http://localhost:5000/Homeconsult/", data)
      .then((res) => {
        const pid = res.data.id;
        console.log(res);
        notify();
        
        setTimeout(() => {
          navigate(`/payment/${pid}`);
        }, 1500);
      })
      .catch((error) => {
        console.error("Error submitting data:", error);
        notifyError();
      });
  };

  return (
    <StyledCard component={'form'} onSubmit={handleSubmit}>
      <ToastContainer 
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition={Bounce}
      />
      
      <Typography variant="h4" component="h1" gutterBottom sx={{ 
        color: '#867502' , 
        textAlign: 'center',
        marginBottom: '2rem',
        fontWeight: 'bold',
        position: 'relative',
        '&:after': {
          content: '""',
          display: 'block',
          width: '50px',
          height: '4px',
          backgroundColor: '#867502',
          margin: '0.5rem auto 0',
          borderRadius: '2px'
        }
      }}>
        Home Consult Request
      </Typography>

      <StyledTextField 
        fullWidth
        id="date"   
        label="Date" 
        variant="outlined" 
        value={currentDate} 
        disabled 
      />

      <StyledTextField
        fullWidth
        id="details"
        label="Consultation Details"
        onChange={(e) => setDetails(e.target.value)}
        type="text"
        autoComplete="off"
        multiline
        rows={4}
        required
        placeholder="Describe your symptoms or reason for consultation"
      />

      <FormControl component="fieldset" fullWidth sx={{ mb: 3 }}>
        <FormLabel component="legend" sx={{ 
          marginBottom: '1rem',
          color: '#333',
          fontWeight: '500'
        }}>
          Blood Sample Collection Needed?
        </FormLabel>
        <FormGroup aria-label="position" row sx={{ justifyContent: 'space-around' }}>
          <FormControlLabel
            control={
              <Checkbox 
                checked={sample === "yes"} 
                onChange={handleSampleChange} 
                name="yes" 
                sx={{
                  color: '#867502',
                  '&.Mui-checked': {
                    color: '#867502',
                  },
                }}
              />
            }
            label="Yes"
            labelPlacement="end"
            sx={{ marginRight: '2rem' }}
          />
          <FormControlLabel
            control={
              <Checkbox 
                checked={sample === "no"} 
                onChange={handleSampleChange} 
                name="no" 
                sx={{
                  color: '#867502',
                  '&.Mui-checked': {
                    color: '#867502',
                  },
                }}
              />
            }
            label="No"
            labelPlacement="end"
          />
        </FormGroup>
      </FormControl>

      <PriceDisplay elevation={0}>
        <Typography variant="h6" component="span" sx={{ fontWeight: '500' }}>
          Consultation Fee:
        </Typography>
        <Typography variant="h5" component="span" sx={{ fontWeight: 'bold', color: '#867502' }}>
          ₹{consultationFee}
        </Typography>
      </PriceDisplay>

      <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
        <SubmitButton type='submit' variant="contained" size="large">
          Proceed to Payment
        </SubmitButton>
      </Box>
    </StyledCard>
  );
};

export default HomeConsult;