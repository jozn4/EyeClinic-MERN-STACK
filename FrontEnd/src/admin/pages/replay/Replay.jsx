import { Box, Button, Card, TextField, Typography, Fade, Zoom } from '@mui/material';
import React, { useState } from 'react';
import Styles from './Replay.module.css';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { keyframes } from '@emotion/react';

// Animation keyframes
const float = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
  100% { transform: translateY(0px); }
`;

const gradientBackground = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const Replay = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const notify = () => toast.success("Reply sent successfully!", {
        position: "top-center",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "colored",
    });

    const [replay, setReplay] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        const data = {
            complaintReplay: replay,
            complaintStatus: 1,
        };
        
        axios.put(`http://localhost:5000/ComplaintPut/${id}`, data)
            .then((res) => {
                console.log(res);
                notify();
                setTimeout(() => navigate('/admin/viewcomplaints'), 2000);
            })
            .catch(error => {
                console.error("Error submitting reply:", error);
                toast.error("Failed to send reply. Please try again.");
            });
    };

    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                background: 'linear-gradient(-45deg, #f5f7fa, #e4e8f0, #f5f7fa)',
                backgroundSize: '400% 400%',
                animation: `${gradientBackground} 10s ease infinite`,
                padding: 2,
            }}
        >
            <Zoom in={true} style={{ transitionDelay: '100ms' }}>
                <Card 
                    component={'form'} 
                    onSubmit={handleSubmit} 
                    sx={{
                        width: '100%',
                        maxWidth: '500px',
                        padding: 4,
                        borderRadius: 3,
                        boxShadow: '0 15px 30px rgba(0, 0, 0, 0.2)',
                        transition: 'all 0.3s ease',
                        '&:hover': {
                            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.25)',
                        },
                        background: 'white',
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
                        theme="colored"
                        transition={Bounce}
                    />
                    
                    <Fade in={true} timeout={500}>
                        <Typography 
                            variant="h4" 
                            component="h1" 
                            gutterBottom 
                            sx={{ 
                                textAlign: 'center',
                                fontWeight: 'bold',
                                color: '#3a7bd5',
                                mb: 4,
                                fontFamily: 'Poppins, sans-serif',
                            }}
                        >
                            Send Reply
                        </Typography>
                    </Fade>

                    <Box sx={{ mb: 3 }}>
                        <TextField
                            fullWidth
                            id="details"
                            label="Your Reply"
                            variant="outlined"
                            multiline
                            rows={4}
                            value={replay}
                            onChange={(e) => setReplay(e.target.value)}
                            required
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    '& fieldset': {
                                        borderColor: '#3a7bd5',
                                    },
                                    '&:hover fieldset': {
                                        borderColor: '#00d2ff',
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderColor: '#00d2ff',
                                    },
                                },
                            }}
                        />
                    </Box>

                    <Fade in={true} timeout={800}>
                        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                            <Button
                                type="submit"
                                variant="contained"
                                sx={{
                                    background: 'linear-gradient(45deg, #3a7bd5 30%, #00d2ff 90%)',
                                    padding: '12px 36px',
                                    fontSize: '1rem',
                                    fontWeight: 'bold',
                                    borderRadius: '50px',
                                    boxShadow: '0 4px 15px rgba(58, 123, 213, 0.4)',
                                    animation: `${float} 3s ease infinite`,
                                    '&:hover': {
                                        background: 'linear-gradient(45deg, #00d2ff 30%, #3a7bd5 90%)',
                                        boxShadow: '0 6px 20px rgba(0, 210, 255, 0.4)',
                                    },
                                }}
                            >
                                Send Reply
                            </Button>
                        </Box>
                    </Fade>
                </Card>
            </Zoom>
        </Box>
    );
};

export default Replay;