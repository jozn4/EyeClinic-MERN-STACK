import { Box, Button, Card, TextField, Typography } from '@mui/material';
import React, { useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker, TimePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import dayjs from 'dayjs';

const Replay = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const notify = () => toast.success("Reply added successfully!", {
    position: "top-center",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "colored",
    transition: Bounce,
  });

  const [date, setDate] = useState(null);
  const [time, setTime] = useState("");
  const [replay, setReplay] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      homeconsultForDate: date ? date.format("YYYY-MM-DD") : "",
      homeconsultTime: time,
      homeconsultReplay: replay,
      homeconsultStatus: 2,
    };
    axios.put(`http://localhost:5000/ReplayHomeconsult/${id}`, data)
      .then((res) => {
        notify();
        setTimeout(() => navigate('/Hospital/ViewHomeConsultAppo'), 2000);
      })
      .catch((error) => {
        toast.error("Error submitting reply. Please try again.", {
          position: "top-center",
        });
      });
  };

  return (
    <Box sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e4f0f0 100%)',
      p: 2,
    }}>
      <Card component={'form'} onSubmit={handleSubmit} sx={{
        width: '100%',
        maxWidth: '600px',
        p: 4,
        borderRadius: 3,
        boxShadow: 3,
        background: 'linear-gradient(to bottom right, #ffffff, #f0f9f9)',
        borderTop: '5px solid #3ba7a7',
      }}>
        <ToastContainer />
        
        <Typography variant="h4" align="center" gutterBottom sx={{
          fontWeight: 'bold',
          color: '#154346',
          mb: 4,
          fontFamily: 'Times New Roman',
          textShadow: '1px 1px 2px rgba(0,0,0,0.1)',
        }}>
          Schedule Home Consultation
        </Typography>

        <Box sx={{ mb: 4 }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DemoContainer components={['DatePicker']}>
              <DatePicker
                label="Select Appointment Date"
                value={date}
                onChange={(newValue) => setDate(newValue)}
                disablePast
                minDate={dayjs().startOf('day')}
                sx={{
                  width: '100%',
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: '#3ba7a7',
                    },
                    '&:hover fieldset': {
                      borderColor: '#154346',
                    },
                  },
                }}
                required
              />
            </DemoContainer>
          </LocalizationProvider>
        </Box>

        <Box sx={{ mb: 3 }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DemoContainer components={['TimePicker']}>
              <TimePicker 
                label="Appointment Time"
                sx={{
                  width: '100%',
                  '& .MuiOutlinedInput-root': {
                      '& fieldset': {
                          borderColor: '#3ba7a7',
                      },
                      '&:hover fieldset': {
                          borderColor: '#154346',
                      },
                  },
                }}
                onChange={(time) => {
                  if (time) {
                    setTime(time.format("hh:mm A"));
                  }
                }}
                required
              />
            </DemoContainer>
          </LocalizationProvider>
        </Box>

        <Box sx={{ mb: 4 }}>
          <TextField
            fullWidth
            id="details"
            label="Reply Message"
            onChange={(e) => setReplay(e.target.value)}
            type="text"
            multiline
            rows={4}
            sx={{
              '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                      borderColor: '#3ba7a7',
                  },
                  '&:hover fieldset': {
                      borderColor: '#154346',
                  },
              },
            }}
            required
          />
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
          <Button
            type="submit"
            variant="contained"
            sx={{
              backgroundColor: '#3ba7a7',
              '&:hover': {
                backgroundColor: '#154346',
              },
              px: 4,
              py: 1.5,
              fontWeight: 'bold',
              fontSize: '1rem',
            }}
          >
            Submit Reply
          </Button>
          <Button
            variant="outlined"
            onClick={() => navigate('/Hospital/ViewHomeConsultAppo')}
            sx={{
              color: '#154346',
              borderColor: '#154346',
              '&:hover': {
                borderColor: '#3ba7a7',
                color: '#3ba7a7',
              },
              px: 4,
              py: 1.5,
              fontWeight: 'bold',
              fontSize: '1rem',
            }}
          >
            Cancel
          </Button>
        </Box>
      </Card>
    </Box>
  );
};

export default Replay;