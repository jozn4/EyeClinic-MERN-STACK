import React, { useState, useEffect } from 'react';
import Styles from './Doctors.module.css';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import { Box, Button, Card, Typography, Container } from '@mui/material';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

const DoctorsAppointment = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // doctorSlotId from URL

  const notify = () => toast.success("Appointment Booked Successfully");
  const [date, setDate] = useState("");
  const [consultationAmount] = useState("300");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookedDates, setBookedDates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [slotDetails, setSlotDetails] = useState(null);

  useEffect(() => {
    // Fetch slot details and booked dates
    const fetchData = async () => {
      try {
        // Fetch slot details
        const slotResponse = await axios.get(`http://localhost:5000/doctorSlotsWithDetails/${id}`);
        setSlotDetails(slotResponse.data);
        
        // Fetch booked dates
        const bookedDatesResponse = await axios.get(`http://localhost:5000/AppointmentdoctorSlotttttt/${id}`);
        const dates = bookedDatesResponse.data.map(appointment => appointment.appointmentDate);
        setBookedDates(dates);
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load appointment data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!date) {
      toast.error("Please select an appointment date");
      setIsSubmitting(false);
      return;
    }

    const selectedDate = dayjs(date);
    const today = dayjs().startOf('day');
    
    if (selectedDate.isBefore(today)) {
      toast.error("Please select a future date");
      setIsSubmitting(false);
      return;
    }

    if (bookedDates.includes(date)) {
      toast.error("This date is already booked. Please choose another date.");
      setIsSubmitting(false);
      return;
    }

    const data = {
      appointmentDate: date,
      userId: sessionStorage.getItem('uid'),
      doctorSlotId: id,
      appointmentAmount: consultationAmount,
      appointmentStatus: "0" // pending payment
    };

    axios.post("http://localhost:5000/Appointment/", data).then((res) => {
      const pid = res.data.id
      notify();

      setTimeout(() => {
        navigate(`/doctorpayment/${pid}`); // Update with correct route
      }, 1000);
      
    }).catch((error) => {
      console.error("Error submitting data:", error);
      toast.error("Failed to book appointment");
      setIsSubmitting(false);
    });
  };

  const shouldDisableDate = (day) => {
    const dateStr = day.format("YYYY-MM-DD");
    return bookedDates.includes(dateStr);
  };

  if (isLoading) {
    return (
      <Container maxWidth="sm" sx={{ mt: 8, mb: 8, textAlign: 'center' }}>
        <Typography variant="h6">Loading appointment data...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 8, mb: 8 }}>
      <Card 
        component={'form'} 
        onSubmit={handleSubmit} 
        sx={{
          p: 4,
          borderRadius: 3,
          boxShadow: '0px 10px 25px rgba(0, 0, 0, 0.1)',
          background: 'linear-gradient(145deg, #ffffff, #f8f8f8)',
          border: '1px solid rgba(134, 117, 2, 0.2)'
        }}
      >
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

        <Typography 
          variant="h4" 
          component="h1" 
          sx={{ 
            mb: 4,
            textAlign: 'center',
            color: 'rgb(134, 117, 2)',
            fontWeight: 'bold',
            fontFamily: 'Poppins, sans-serif'
          }}
        >
          Book Your Appointment
        </Typography>
        
        {/* Display slot details */}
        {slotDetails && (
          <Box sx={{ 
            mb: 3,
            p: 2,
            backgroundColor: 'rgba(134, 117, 2, 0.05)',
            borderRadius: 2,
            borderLeft: '4px solid rgb(134, 117, 2)'
          }}>
            <Typography variant="h6" sx={{ fontWeight: 'medium', mb: 1 }}>
              Doctor: <strong>{slotDetails.doctorName}</strong>
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              Slot Number: <strong>{slotDetails.slotNumber}</strong>
            </Typography>
            <Typography variant="body1">
              Time: <strong>{slotDetails.slotTime}</strong>
            </Typography>
          </Box>
        )}
        
        <Box 
          sx={{ 
            mb: 4,
            '& .MuiOutlinedInput-root': {
              '& fieldset': {
                borderColor: 'rgb(134, 117, 2)',
              },
              '&:hover fieldset': {
                borderColor: 'rgb(134, 117, 2)',
              },
            }
          }}
        >
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DemoContainer components={['DatePicker']}>
              <DatePicker
                value={date ? dayjs(date) : null}
                onChange={(newDate) => setDate(newDate ? newDate.format("YYYY-MM-DD") : "")}
                label="Select Appointment Date"
                sx={{ width: '100%' }}
                disablePast
                minDate={dayjs().add(1, 'day')}
                shouldDisableDate={shouldDisableDate}
              />
            </DemoContainer>
          </LocalizationProvider>
        </Box>
        
        <Box 
          sx={{ 
            mt: 3, 
            mb: 4,
            p: 2,
            backgroundColor: 'rgba(134, 117, 2, 0.05)',
            borderRadius: 2,
            borderLeft: '4px solid rgb(134, 117, 2)'
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 'medium' }}>
            Consultation Fee: 
            <Typography 
              component="span" 
              sx={{ 
                ml: 1,
                color: 'rgb(134, 117, 2)',
                fontWeight: 'bold',
                fontSize: '1.5rem'
              }}
            >
              ₹{consultationAmount}
            </Typography>
          </Typography>
          <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
            Payment will be processed in the next step
          </Typography>
        </Box>
        
        <Box sx={{ textAlign: 'center' }}>
          <Button 
            type='submit'
            disabled={isSubmitting}
            fullWidth
            sx={{ 
              backgroundColor: 'rgb(134, 117, 2)',
              background: 'linear-gradient(135deg, rgb(99, 87, 5) 0%,rgb(214, 182, 22) 100%)',
              color: 'white',
              py: 1.5,
              borderRadius: 2,
              fontSize: '1rem',
              fontWeight: 'bold',
              textTransform: 'none',
              boxShadow: '0px 4px 10px rgba(134, 117, 2, 0.3)',
              '&:hover': {
                backgroundColor: 'rgb(110, 96, 0)',
                boxShadow: '0px 6px 15px rgba(134, 117, 2, 0.4)'
              },
              '&:disabled': {
                backgroundColor: 'rgba(134, 117, 2, 0.5)'
              }
            }} 
            variant="contained"
          >
            {isSubmitting ? 'Processing...' : 'Proceed to Payment'}
          </Button>
        </Box>
      </Card>
    </Container>
  );
};

export default DoctorsAppointment;