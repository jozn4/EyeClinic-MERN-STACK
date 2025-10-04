import { Box, Button, Card, TextField, Typography, Paper } from '@mui/material';
import React, { useState } from 'react';
import Styles from './Uplaodprescription.module.css';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

// Custom color definitions
const primaryColor = 'rgb(134, 117, 2)';
const primaryLight = 'rgba(134, 117, 2, 0.1)';
const primaryDark = 'rgba(134, 117, 2, 0.8)';

const VisuallyHiddenInput = styled('input')({
  clip: 'rect(0 0 0 0)',
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});

const Uplaodprescription = () => {
  const { id } = useParams();
  const navigate = useNavigate(); // Initialize useNavigate hook

  const formatDate = (date) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const [currentDate] = useState(formatDate(new Date()));
  const [prescription, setPrescription] = useState(null);
  const [fileName, setFileName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const notifySuccess = () => {
    toast.success("Prescription uploaded successfully!", {
      onClose: () => navigate('/User/booking') // Navigate after toast closes
    });
  };

  const notifyError = () => toast.error("Please upload a prescription file first!");

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!prescription) {
      notifyError();
      setIsSubmitting(false);
      return;
    }

    const formattedDate = formatDate(new Date());
    const data = new FormData();
    data.append("medicinebookingDate", formattedDate);
    data.append("prescription", prescription);
    data.append("userId", sessionStorage.getItem('uid'));
    data.append("medicalshopId", id);
    data.append("medicinebookingStatus", 0);

    axios.post("http://localhost:5000/Medicinebooking/", data)
      .then((res) => {
        console.log(res);
        notifySuccess();
      })
      .catch(err => {
        toast.error("Error uploading prescription. Please try again.");
        console.error(err);
        setIsSubmitting(false);
      });
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setPrescription(file);
      setFileName(file.name);
    }
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '80vh',
      padding: 2,
      backgroundColor: primaryLight
    }}>
      <Card 
        component={'form'} 
        onSubmit={handleSubmit} 
        sx={{ 
          width: '100%', 
          maxWidth: 500, 
          padding: 4,
          borderRadius: 3,
          boxShadow: '0px 10px 25px rgba(0, 0, 0, 0.1)',
          borderTop: `4px solid ${primaryColor}`
        }}
      >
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

        <Typography 
          variant="h4" 
          component="h1" 
          sx={{ 
            mb: 3, 
            textAlign: 'center',
            color: primaryColor,
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1
          }}
        >
          <MedicalServicesIcon fontSize="large" />
          Upload Prescription
        </Typography>

        <Box sx={{ mb: 3 }}>
          <Button
            fullWidth
            component="label"
            variant="outlined"
            sx={{
              py: 2,
              borderStyle: 'dashed',
              borderWidth: 2,
              borderColor: primaryColor,
              color: primaryDark,
              '&:hover': {
                borderStyle: 'dashed',
                borderWidth: 2,
                borderColor: primaryDark,
                backgroundColor: primaryLight
              }
            }}
            startIcon={<CloudUploadIcon sx={{ color: primaryColor }} />}
          >
            {fileName || 'Click to upload prescription'}
            <VisuallyHiddenInput 
              type="file" 
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
            />
          </Button>
          {fileName && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              Selected file: {fileName}
            </Typography>
          )}
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            Supported formats: PDF, JPG, PNG (Max 5MB)
          </Typography>
        </Box>

        <Box sx={{ mb: 3 }}>
          <TextField 
            fullWidth
            id="date"   
            label="Upload Date" 
            variant="outlined" 
            value={currentDate}
            disabled
            InputProps={{
              startAdornment: (
                <CalendarTodayIcon sx={{ color: primaryColor, mr: 1 }} />
              ),
            }}
          />
        </Box>

        <Button 
          type='submit' 
          fullWidth
          variant="contained"
          disabled={isSubmitting}
          sx={{ 
            mt: 2,
            py: 1.5,
            fontWeight: 'bold',
            fontSize: '1rem',
            borderRadius: 2,
            backgroundColor: primaryColor,
            '&:hover': {
              backgroundColor: primaryDark
            }
          }}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Prescription'}
        </Button>

        <Paper elevation={0} sx={{ 
          mt: 3, 
          p: 2, 
          backgroundColor: primaryLight,
          borderRadius: 2,
          borderLeft: `3px solid ${primaryColor}`
        }}>
          <Typography variant="body2" color="text.secondary">
            <strong>Note:</strong> Your prescription will be sent to the pharmacy for processing. 
            You'll receive a confirmation and price quote shortly.
          </Typography>
        </Paper>
      </Card>
    </Box>
  );
};

export default Uplaodprescription;