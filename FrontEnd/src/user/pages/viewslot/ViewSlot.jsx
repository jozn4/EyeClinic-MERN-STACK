import { Avatar, Box, Button, Card, Grid, Typography, Chip, Divider, useMediaQuery, useTheme } from '@mui/material'
import React, { useEffect, useState } from 'react'
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarToday, AccessTime, Person, MedicalServices } from '@mui/icons-material';

const ViewSlot = () => {
    const { id } = useParams()
    const [doctorslot, setDoctors] = useState([])
    const [doctorDetails, setDoctorDetails] = useState(null)
    const [loading, setLoading] = useState(true)
    const theme = useTheme()
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
    const navigate = useNavigate()

    const doctorslotDatasWithId = doctorslot.map((row, index) => ({ 
        ...row, 
        id: index + 1, 
        slotNumber: row.slotId?.slotNumber 
    }))

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true)
                const [slotsResponse, doctorResponse] = await Promise.all([
                    axios.get(`http://localhost:5000/DoctorslotFilter/${id}`),
                    axios.get(`http://localhost:5000/Doctor/${id}`)
                ])
                setDoctors(slotsResponse.data.doctorslot)
                setDoctorDetails(doctorResponse.data.doctor)
            } catch (error) {
                console.error("Error fetching data:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [id])

    const setViewSlots = (id) => {
        navigate(`/User/Appointment/${id}`)
    }

    if (loading) {
        return (
            <Box sx={{ 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                height: '100vh',
                background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
            }}>
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                    <Avatar sx={{ width: 80, height: 80 }} src="/loading-icon.png" />
                </motion.div>
            </Box>
        )
    }

    return (
        <Box sx={{ 
            flexGrow: 1, 
            p: isMobile ? 2 : 3, 
            background: 'linear-gradient(to bottom, #f9f9ff 0%, #eef2f5 100%)',
            minHeight: '100vh'
        }}>
            {doctorDetails && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <Box sx={{ 
                        textAlign: 'center', 
                        mb: 4,
                        p: 3,
                        borderRadius: 4,
                        background: 'white',
                        boxShadow: '0 8px 32px rgba(31, 38, 135, 0.05)',
                        maxWidth: 800,
                        mx: 'auto'
                    }}>
                        <Avatar 
                            src={doctorDetails.doctorPhoto} 
                            sx={{ 
                                width: 120, 
                                height: 120, 
                                margin: '0 auto 16px',
                                border: '4px solid #f5f5f5',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                            }} 
                        />
                        <Typography variant="h4" gutterBottom sx={{ 
                            fontWeight: 'bold', 
                            color: '#2c3e50',
                            fontFamily: "'Playfair Display', serif"
                        }}>
                            Dr. {doctorDetails.doctorName}
                        </Typography>
                        
                        {doctorDetails.specialization && (
                            <Chip 
                                icon={<MedicalServices />}
                                label={doctorDetails.specialization}
                                color="primary"
                                sx={{ 
                                    mb: 2,
                                    px: 2,
                                    fontSize: '1rem',
                                    background: 'linear-gradient(45deg, #6a11cb 0%, #2575fc 100%)'
                                }}
                            />
                        )}
                        
                        <Grid container spacing={2} justifyContent="center" sx={{ mt: 1 }}>
                            {doctorDetails.experience && (
                                <Grid item>
                                    <Chip 
                                        icon={<Person />}
                                        label={`${doctorDetails.experience} years experience`}
                                        variant="outlined"
                                    />
                                </Grid>
                            )}
                            {doctorDetails.consultationFee && (
                                <Grid item>
                                    <Chip 
                                        icon={<AccessTime />}
                                        label={`₹${doctorDetails.consultationFee}/consultation`}
                                        variant="outlined"
                                    />
                                </Grid>
                            )}
                        </Grid>
                    </Box>
                </motion.div>
            )}
            
            <Typography variant="h4" align="center" gutterBottom sx={{ 
                fontWeight: 'bold', 
                color: 'rgb(134, 117, 2)',
                fontFamily: "'Playfair Display', serif",
                mb: 4,
                position: 'relative',
                '&:after': {
                    content: '""',
                    display: 'block',
                    width: '80px',
                    height: '4px',
                    background: 'linear-gradient(45deg, #f5d020 0%, #f53803 100%)',
                    margin: '10px auto 0',
                    borderRadius: '2px'
                }
            }}>
                Available Slots
            </Typography>
            
            {doctorslotDatasWithId.length === 0 ? (
                <Box sx={{ 
                    textAlign: 'center', 
                    p: 4,
                    background: 'white',
                    borderRadius: 4,
                    maxWidth: 600,
                    mx: 'auto',
                    boxShadow: '0 8px 32px rgba(31, 38, 135, 0.05)'
                }}>
                    <Typography variant="h6" sx={{ color: '#7f8c8d' }}>
                        No available slots at the moment
                    </Typography>
                    <Button 
                        variant="outlined" 
                        sx={{ mt: 2 }}
                        onClick={() => navigate(-1)}
                    >
                        Back to Doctors
                    </Button>
                </Box>
            ) : (
                <Grid container spacing={3} justifyContent="center">
                    {doctorslotDatasWithId.map((item, key) => (
                        <Grid item key={key} xs={12} sm={6} md={4} lg={3}>
                            <motion.div
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.98 }}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.3, delay: key * 0.05 }}
                            >
                                <Card
                                    sx={{
                                        p: 3,
                                        textAlign: 'center',
                                        boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
                                        borderRadius: 3,
                                        background: 'white',
                                        transition: 'all 0.3s ease',
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        borderTop: '4px solid rgb(134, 117, 2)'
                                    }}
                                >
                                    <Typography variant="h6" sx={{ 
                                        fontWeight: 'bold', 
                                        color: '#34495e',
                                        mb: 1,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: 1
                                    }}>
                                        <CalendarToday fontSize="small" /> Slot {item.slotNumber}
                                    </Typography>
                                    
                                    <Divider sx={{ my: 2 }} />
                                    
                                    <Box sx={{ flexGrow: 1 }}>
                                        <Typography variant="body1" sx={{ 
                                            color: '#16a085', 
                                            fontWeight: 'bold',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: 1,
                                            mb: 1
                                        }}>
                                            <AccessTime fontSize="small" /> {item.slotStime} - {item.slotEtime}
                                        </Typography>
                                        
                                        {item.date && (
                                            <Chip 
                                                label={new Date(item.date).toLocaleDateString('en-US', { 
                                                    weekday: 'short', 
                                                    year: 'numeric', 
                                                    month: 'short', 
                                                    day: 'numeric' 
                                                })}
                                                color="secondary"
                                                size="small"
                                                sx={{ mb: 2 }}
                                            />
                                        )}
                                    </Box>
                                    
                                    <Button 
                                        variant="contained" 
                                        fullWidth
                                        sx={{ 
                                            mt: 2, 
                                            borderRadius: 2, 
                                            fontWeight: 'bold', 
                                            py: 1.5,
                                            background: 'linear-gradient(135deg, rgb(99, 87, 5) 0%,rgb(253, 225, 83) 100%)',
                                            '&:hover': { 
                                                background: 'linear-gradient(45deg, rgb(110, 96, 0) 0%, rgb(134, 117, 2) 100%)',
                                                boxShadow: '0 4px 15px rgba(134, 117, 2, 0.4)'
                                            }
                                        }}
                                        onClick={() => setViewSlots(item._id)}
                                    >
                                        Book Appointment
                                    </Button>
                                </Card>
                            </motion.div>
                        </Grid>
                    ))}
                </Grid>
            )}
        </Box>
    )
}

export default ViewSlot