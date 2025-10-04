import { Avatar, Box, Button, Card, Grid, Typography, Chip, Rating, Skeleton } from '@mui/material';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { styled } from '@mui/system';
import { LocationOn, Email, Phone, MedicalServices } from '@mui/icons-material';

// Styled components
const StyledCard = styled(Card)({
  position: 'relative',
  overflow: 'visible',
  padding: '24px',
  borderRadius: '16px',
  boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-8px)',
    boxShadow: '0 12px 40px rgba(0,0,0,0.15)'
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '4px',
    background: 'linear-gradient(90deg, #867502 0%, #cb7412 100%)',
    borderTopLeftRadius: '16px',
    borderTopRightRadius: '16px'
  }
});

const DepartmentChip = styled(Chip)({
  margin: '4px',
  backgroundColor: '#f0f4ff',
  color: '#3f51b5', // Using direct color instead of theme
  fontWeight: 500
});

const ViewHospitals = () => {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const res = await axios.get("http://localhost:5000/AvailableHospital/");
        setHospitals(res.data?.hospitals || []);
      } catch (error) {
        console.error("Error fetching hospitals:", error);
        setHospitals([]);
      } finally {
        setLoading(false);
      }
    };
    
    fetchHospitals();
  }, []);

  const setViewDoctors = (id) => {
    navigate(`/User/doctor/${id}`);
  }
   
  const setHomeconsult = (id) => {
    navigate(`/user/homeconsult/${id}`);
  }

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  if (loading) {
    return (
      <Box sx={{ flexGrow: 1, p: 3, backgroundColor: '#f9f9f9', minHeight: '100vh' }}>
        <Typography variant="h4" align="center" gutterBottom sx={{ 
          fontWeight: 'bold', 
          color: 'rgb(134, 117, 2)', 
          fontFamily: 'Times New Roman',
          mb: 4
        }}>
          Available Hospitals
        </Typography>
        <Grid container spacing={4} justifyContent="center">
          {[...Array(6)].map((_, index) => (
            <Grid item key={index} xs={12} sm={6} md={4} lg={3}>
              <Skeleton variant="rectangular" width="100%" height={400} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      flexGrow: 1, 
      p: 3, 
      backgroundColor: '#f9f9f9', 
      minHeight: '100vh',
      backgroundImage: 'linear-gradient(to bottom, rgba(245,245,245,0.8), rgba(255,255,255,1))'
    }}>
      <Typography variant="h3" align="center" gutterBottom sx={{ 
        fontWeight: 'bold', 
        color: 'rgb(134, 117, 2)', 
        fontFamily: 'Times New Roman',
        mb: 4,
        textShadow: '1px 1px 2px rgba(0,0,0,0.1)',
        position: 'relative',
        '&::after': {
          content: '""',
          display: 'block',
          width: '80px',
          height: '4px',
          background: 'linear-gradient(90deg, #867502 0%, #cb7412 100%)',
          margin: '16px auto 0',
          borderRadius: '2px'
        }
      }}>
        Available Hospitals
      </Typography>
      
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <Grid container spacing={4} justifyContent="center">
          {hospitals.map((item, index) => (
            <Grid item key={index} xs={12} sm={6} md={4} lg={3}>
              <motion.div variants={itemVariants}>
                <StyledCard>
                  <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    position: 'relative'
                  }}>
                    <Avatar 
                      src={item?.hospitalPhoto} 
                      sx={{ 
                        width: 120, 
                        height: 120, 
                        mx: 'auto', 
                        mb: 2,
                        border: '4px solid white',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        position: 'relative',
                        zIndex: 1
                      }} 
                    />
                    
                    <Box sx={{
                      position: 'absolute',
                      top: 60,
                      width: '100%',
                      height: '60px',
                      backgroundColor: '#f0f4ff',
                      borderRadius: '0 0 16px 16px',
                      zIndex: 0
                    }} />
                    
                    <Typography variant="h6" sx={{ 
                      fontWeight: 'bold', 
                      color: '#2c3e50',
                      mt: 1,
                      textAlign: 'center',
                      fontSize: '1.25rem'
                    }}>
                      {item?.hospitalName || 'Hospital Name'}
                    </Typography>
                    
                    <Rating 
                      value={4.5} 
                      precision={0.5} 
                      readOnly 
                      sx={{ my: 1, color: '#ffb400' }} 
                    />
                    
                    <Box sx={{ 
                      display: 'flex',
                      alignItems: 'center',
                      color: '#7f8c8d',
                      mb: 1,
                      fontSize: '0.875rem'
                    }}>
                      <LocationOn fontSize="small" sx={{ mr: 0.5 }} />
                      <Typography variant="body2">{item?.hospitalAddress || 'Address not available'}</Typography>
                    </Box>
                    
                    <Box sx={{ 
                      display: 'flex',
                      alignItems: 'center',
                      color: '#16a085',
                      mb: 1,
                      fontSize: '0.875rem'
                    }}>
                      <Phone fontSize="small" sx={{ mr: 0.5 }} />
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{item?.hospitalContact || 'Contact not available'}</Typography>
                    </Box>
                    
                    <Box sx={{ 
                      display: 'flex',
                      alignItems: 'center',
                      color: '#2980b9',
                      mb: 2,
                      fontSize: '0.875rem'
                    }}>
                      <Email fontSize="small" sx={{ mr: 0.5 }} />
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{item?.hospitalEmail || 'Email not available'}</Typography>
                    </Box>
                    
                    {item?.departments && item.departments.length > 0 && (
                      <Box sx={{ 
                        width: '100%',
                        mb: 2,
                        textAlign: 'center'
                      }}>
                        <Typography variant="caption" sx={{ 
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#7f8c8d',
                          mb: 1
                        }}>
                          <MedicalServices fontSize="small" sx={{ mr: 0.5 }} />
                          Departments
                        </Typography>
                        <Box sx={{ 
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'center'
                        }}>
                          {item.departments.slice(0, 3).map((dept, idx) => (
                            <DepartmentChip 
                              key={idx} 
                              label={dept?.departmentName || 'Department'} 
                              size="small" 
                            />
                          ))}
                          {item.departments.length > 3 && (
                            <DepartmentChip 
                              label={`+${item.departments.length - 3}`} 
                              size="small" 
                            />
                          )}
                        </Box>
                      </Box>
                    )}
                    
                    <Box sx={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center', 
                      gap: 1.5, 
                      mt: 2,
                      width: '100%'
                    }}>
                      <Button 
                        fullWidth
                        variant="contained" 
                        sx={{ 
                          backgroundColor: 'rgb(134, 117, 2)', 
                          '&:hover': { 
                            backgroundColor: 'rgb(94, 82, 2)',
                            transform: 'translateY(-2px)'
                          }, 
                          py: 1,
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px rgba(134, 117, 2, 0.2)',
                          transition: 'all 0.3s ease'
                        }}
                        onClick={() => setViewDoctors(item?._id)}
                      >
                        View Doctors
                      </Button>
                      <Button 
                        fullWidth
                        variant="contained" 
                        sx={{ 
                          backgroundColor: 'rgb(203, 116, 18)', 
                          '&:hover': { 
                            backgroundColor: 'rgb(177, 100, 11)',
                            transform: 'translateY(-2px)'
                          }, 
                          py: 1,
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px rgba(203, 116, 18, 0.2)',
                          transition: 'all 0.3s ease'
                        }}
                        onClick={() => setHomeconsult(item?._id)}
                      >
                        Home Consult
                      </Button>
                    </Box>
                  </Box>
                </StyledCard>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </motion.div>
    </Box>
  );
};

export default ViewHospitals;