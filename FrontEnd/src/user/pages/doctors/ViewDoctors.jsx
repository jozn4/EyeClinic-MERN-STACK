import { 
  Avatar, 
  Box, 
  Button, 
  Card, 
  Grid, 
  Typography, 
  Divider,
  Skeleton,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Badge
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { styled } from '@mui/system';
import { 
  LocationOn, 
  Email, 
  Phone, 
  MedicalServices, 
  Work, 
  Schedule,
  Star,
  FavoriteBorder,
  Favorite,
  ChatBubbleOutline,
  People,
  Category,
  FilterList
} from '@mui/icons-material';

// Luxury styled components with enhanced effects
const LuxuryCard = styled(Card)(({ theme }) => ({
  position: 'relative',
  overflow: 'visible',
  padding: '32px 24px',
  borderRadius: '24px',
  boxShadow: '0 16px 48px rgba(0,0,0,0.08)',
  transition: 'all 0.4s cubic-bezier(0.68, -0.6, 0.32, 1.6)',
  background: 'linear-gradient(145deg, #ffffff 0%, #f9f9f9 100%)',
  border: '1px solid rgba(255, 255, 255, 0.3)',
  '&:hover': {
    transform: 'translateY(-12px)',
    boxShadow: '0 24px 56px rgba(0,0,0,0.12)',
    '&::before': {
      opacity: 1,
      width: '100%'
    },
    '& .doctor-image': {
      transform: 'scale(1.05)',
      boxShadow: '0 12px 28px rgba(0,0,0,0.15)'
    }
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: '0%',
    height: '6px',
    background: 'linear-gradient(90deg,rgb(154, 142, 9) 0%,rgb(241, 204, 15) 100%)',
    borderRadius: '0 0 24px 24px',
    transition: 'all 0.6s ease',
    opacity: 0
  }
}));

const GoldButton = styled(Button)(({ theme }) => ({
  background: 'linear-gradient(135deg, rgb(99, 87, 5) 0%,rgb(253, 225, 83) 100%)',
  color: '#2c3e50',
  fontWeight: 'bold',
  padding: '12px 24px',
  borderRadius: '10px',
  boxShadow: '0 4px 12px rgba(212, 175, 55, 0.3)',
  transition: 'all 0.3s ease',
  textTransform: 'none',
  letterSpacing: '0.5px',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 16px rgba(212, 175, 55, 0.4)',
    background: 'linear-gradient(135deg,rgb(99, 125, 9) 0%,rgb(232, 216, 34) 100%)'
  }
}));

const StatsCard = styled(Box)(({ theme }) => ({
  background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(245,245,245,0.9) 100%)',
  borderRadius: '16px',
  padding: '20px',
  boxShadow: '0 8px 24px rgba(0,0,0,0.05)',
  backdropFilter: 'blur(8px)',
  border: '1px solid rgba(255,255,255,0.3)',
  transition: 'all 0.3s ease',
  '&:hover': {
    transform: 'translateY(-5px)',
    boxShadow: '0 12px 28px rgba(0,0,0,0.1)'
  }
}));

const ViewDoctors = () => {
  const { id } = useParams();
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [stats, setStats] = useState({ totalDoctors: 0, totalDepartments: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch doctors
        const doctorsRes = await axios.get(`http://localhost:5000/UserDoctors/${id}`);
        const doctorsData = doctorsRes.data.doctor.map((row, index) => ({ 
          ...row, 
          id: index + 1, 
          departmentName: row.departmentId?.departmentName,
          rating: (Math.random() * 1 + 4).toFixed(1) // Random rating 4-5 for demo
        }));
        
        setDoctors(doctorsData);
        setFilteredDoctors(doctorsData);
        setStats(prev => ({ ...prev, totalDoctors: doctorsData.length }));

        // Fetch departments for this hospital
        const deptRes = await axios.get(`http://localhost:5000/hospitalDoctorDepartments/${id}`);
        setDepartments(deptRes.data.departments);
        setStats(prev => ({ ...prev, totalDepartments: deptRes.data.departments.length }));
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [id]);

  useEffect(() => {
    let result = doctors;
    
    if (selectedDepartment) {
      result = result.filter(doctor => 
        doctor.departmentId?._id === selectedDepartment
      );
    }
    
    setFilteredDoctors(result);
  }, [selectedDepartment, doctors]);

  const toggleFavorite = (doctorId) => {
    setFavorites(prev => 
      prev.includes(doctorId) 
        ? prev.filter(id => id !== doctorId) 
        : [...prev, doctorId]
    );
  };

  const setViewSlots = (id) => navigate(`/User/viewslot/${id}`);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { y: 40, opacity: 0, scale: 0.95 },
    visible: {
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 15
      }
    },
    hover: {
      scale: 1.03,
      transition: { 
        type: 'spring', 
        stiffness: 400, 
        damping: 10 
      }
    },
    tap: {
      scale: 0.98
    }
  };

  const statItemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100,
        damping: 15
      }
    }
  };

  if (loading) {
    return (
      <Box sx={{ 
        p: 6, 
        minHeight: '100vh',
        background: 'radial-gradient(circle at top, #f8f9fa 0%, #e9ecef 100%)'
      }}>
        <Typography variant="h3" align="center" gutterBottom sx={{ 
          fontWeight: 700, 
          color: '#2c3e50',
          fontFamily: '"Playfair Display", serif',
          mb: 6,
          position: 'relative',
          '&::after': {
            content: '""',
            display: 'block',
            width: '120px',
            height: '4px',
            background: 'linear-gradient(90deg, #d4af37 0%, #f9d423 100%)',
            margin: '24px auto 0',
            borderRadius: '2px'
          }
        }}>
          Our Medical Specialists
        </Typography>
        <Grid container spacing={5} justifyContent="center">
          {[...Array(4)].map((_, index) => (
            <Grid item key={index} xs={12} sm={6} md={4} lg={3}>
              <Skeleton 
                variant="rectangular" 
                width="100%" 
                height={480} 
                sx={{ 
                  borderRadius: '24px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.05)'
                }} 
              />
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      p: 6, 
      minHeight: '100vh',
      background: 'radial-gradient(circle at top, #f8f9fa 0%, #e9ecef 100%)'
    }}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Typography variant="h3" align="center" gutterBottom sx={{ 
          fontWeight: 700, 
          color: '#2c3e50',
          fontFamily: '"Playfair Display", serif',
          mb: 6,
          position: 'relative',
          '&::after': {
            content: '""',
            display: 'block',
            width: '120px',
            height: '4px',
            background: 'linear-gradient(90deg, #d4af37 0%, #f9d423 100%)',
            margin: '24px auto 0',
            borderRadius: '2px'
          }
        }}>
          Our Medical Specialists
        </Typography>
      </motion.div>

      {/* Stats Section */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <Grid container spacing={3} justifyContent="center" sx={{ mb: 6 }}>
          <Grid item xs={12} sm={6} md={3}>
            <motion.div variants={statItemVariants}>
              <StatsCard>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <People sx={{ 
                    fontSize: '2.5rem', 
                    color: '#d4af37',
                    mr: 2
                  }} />
                  <Box>
                    <Typography variant="h4" sx={{ 
                      fontWeight: 700,
                      background: 'linear-gradient(135deg, #d4af37 0%, #f9d423 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent'
                    }}>
                      {stats.totalDoctors}
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#7f8c8d' }}>
                      Total Doctors
                    </Typography>
                  </Box>
                </Box>
              </StatsCard>
            </motion.div>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <motion.div variants={statItemVariants}>
              <StatsCard>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Category sx={{ 
                    fontSize: '2.5rem', 
                    color: '#d4af37',
                    mr: 2
                  }} />
                  <Box>
                    <Typography variant="h4" sx={{ 
                      fontWeight: 700,
                      background: 'linear-gradient(135deg, #d4af37 0%, #f9d423 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent'
                    }}>
                      {stats.totalDepartments}
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#7f8c8d' }}>
                      Departments
                    </Typography>
                  </Box>
                </Box>
              </StatsCard>
            </motion.div>
          </Grid>
        </Grid>
      </motion.div>

      {/* Department Filter Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'center',
          mb: 6
        }}>
          <FormControl sx={{ 
            minWidth: 300,
            '& .MuiOutlinedInput-root': {
              borderRadius: '12px',
              backgroundColor: 'white',
              boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
            }
          }}>
            <InputLabel id="department-select-label" sx={{ 
              color: '#7f8c8d',
              '&.Mui-focused': {
                color: '#d4af37'
              }
            }}>
              Filter by Department
            </InputLabel>
            <Select
              labelId="department-select-label"
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              label="Filter by Department"
              sx={{
                '& .MuiSelect-select': {
                  padding: '14px 32px 14px 14px'
                },
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'rgba(212, 175, 55, 0.5)',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'rgba(212, 175, 55, 0.8)',
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#d4af37',
                },
              }}
              IconComponent={(props) => (
                <FilterList {...props} sx={{ color: '#d4af37' }} />
              )}
            >
              <MenuItem value="">
                <em>All Departments</em>
              </MenuItem>
              {departments.map((dept) => (
                <MenuItem key={dept._id} value={dept.departmentId._id}>
                  {dept.departmentId.departmentName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </motion.div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {filteredDoctors.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Box sx={{ 
              textAlign: 'center', 
              py: 10,
              backgroundColor: 'white',
              borderRadius: '24px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.05)',
              maxWidth: '600px',
              mx: 'auto',
              px: 4
            }}>
              <Typography variant="h5" sx={{ 
                color: '#7f8c8d', 
                mb: 3,
                fontWeight: 600
              }}>
                No doctors found in this department
              </Typography>
              <Typography variant="body1" sx={{ 
                color: '#95a5a6',
                mb: 4
              }}>
                We couldn't find any doctors matching your current filter criteria.
              </Typography>
              <GoldButton 
                onClick={() => {
                  setSelectedDepartment('');
                }}
              >
                Show all doctors
              </GoldButton>
            </Box>
          </motion.div>
        ) : (
          <Grid container spacing={5} justifyContent="center">
            <AnimatePresence>
              {filteredDoctors.map((item) => (
                <Grid item key={item._id} xs={12} sm={6} md={4} lg={3}>
                  <motion.div
                    variants={itemVariants}
                    whileHover="hover"
                    whileTap="tap"
                    layout
                  >
                    <LuxuryCard>
                      {/* Favorite button */}
                      <IconButton
                        sx={{
                          position: 'absolute',
                          top: 16,
                          right: 16,
                          zIndex: 2,
                          color: favorites.includes(item._id) ? '#d4af37' : '#e0e0e0',
                          '&:hover': {
                            color: '#d4af37',
                            backgroundColor: 'rgba(212, 175, 55, 0.1)'
                          }
                        }}
                        onClick={() => toggleFavorite(item._id)}
                      >
                        {favorites.includes(item._id) ? (
                          <Favorite sx={{ fontSize: '1.5rem' }} />
                        ) : (
                          <FavoriteBorder sx={{ fontSize: '1.5rem' }} />
                        )}
                      </IconButton>

                      {/* Doctor rating
                      <Chip
                        icon={<Star sx={{ color: '#d4af37' }} />}
                        label={`${item.rating}`}
                        size="small"
                        sx={{
                          position: 'absolute',
                          top: 16,
                          left: 16,
                          zIndex: 2,
                          backgroundColor: 'rgba(255, 255, 255, 0.9)',
                          fontWeight: 'bold',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                          '& .MuiChip-icon': {
                            fontSize: '1rem'
                          }
                        }}
                      /> */}

                      <Box sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        position: 'relative',
                        pt: 2
                      }}>
                        {/* Doctor avatar with decorative elements */}
                        <Box sx={{
                          position: 'relative',
                          mb: 3,
                          '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: -8,
                            left: -8,
                            right: -8,
                            bottom: -8,
                            borderRadius: '50%',
                            border: '2px dashed rgba(212, 175, 55, 0.4)',
                            zIndex: 0,
                            animation: 'spin 20s linear infinite',
                            '@keyframes spin': {
                              '0%': { transform: 'rotate(0deg)' },
                              '100%': { transform: 'rotate(360deg)' }
                            }
                          }
                        }}>
                          <Avatar 
                            className="doctor-image"
                            src={item.doctorPhoto} 
                            sx={{ 
                              width: 140, 
                              height: 140, 
                              border: '4px solid white',
                              boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
                              position: 'relative',
                              zIndex: 1,
                              transition: 'all 0.4s ease'
                            }} 
                          />
                        </Box>
                        
                        {/* Doctor name and title */}
                        <Typography variant="h5" sx={{ 
                          fontWeight: 700, 
                          color: '#2c3e50',
                          mt: 1,
                          textAlign: 'center',
                          fontFamily: '"Playfair Display", serif',
                          lineHeight: 1.3
                        }}>
                          Dr. {item.doctorName}
                        </Typography>
                        
                        <Typography variant="subtitle1" sx={{ 
                          color: '#7f8c8d',
                          mb: 2,
                          fontStyle: 'italic',
                          fontSize: '0.9rem',
                          textAlign: 'center'
                        }}>
                          {item.departmentName}
                        </Typography>
                        
                        {/* Decorative divider */}
                        <Divider sx={{ 
                          width: '60%', 
                          my: 2, 
                          height: '1px',
                          background: 'linear-gradient(90deg, transparent 0%, rgba(212, 175, 55, 0.5) 50%, transparent 100%)'
                        }} />
                        
                        {/* Doctor details */}
                        <Box sx={{ 
                          width: '100%',
                          mb: 3
                        }}>
                          <Box sx={{ 
                            display: 'flex',
                            alignItems: 'center',
                            mb: 2,
                            color: '#5d6d7e'
                          }}>
                            <Work fontSize="small" sx={{ 
                              mr: 2, 
                              color: '#d4af37',
                              minWidth: '24px'
                            }} />
                            <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                              {item.doctorQualification}
                            </Typography>
                          </Box>
                          
                          {/* <Box sx={{ 
                            display: 'flex',
                            alignItems: 'center',
                            mb: 2,
                            color: '#5d6d7e'
                          }}>
                            <LocationOn fontSize="small" sx={{ 
                              mr: 2, 
                              color: '#d4af37',
                              minWidth: '24px'
                            }} />
                            <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                              {item.doctorAddress}
                            </Typography>
                          </Box> */}
                          
                          <Box sx={{ 
                            display: 'flex',
                            alignItems: 'center',
                            mb: 2,
                            color: '#16a085'
                          }}>
                            <Phone fontSize="small" sx={{ 
                              mr: 2, 
                              color: '#d4af37',
                              minWidth: '24px'
                            }} />
                            <Typography variant="body2" sx={{ 
                              fontWeight: 600,
                              fontSize: '0.85rem'
                            }}>
                              {item.doctorContact}
                            </Typography>
                          </Box>
                          
                          <Box sx={{ 
                            display: 'flex',
                            alignItems: 'center',
                            color: '#2980b9'
                          }}>
                            <Email fontSize="small" sx={{ 
                              mr: 2, 
                              color: '#d4af37',
                              minWidth: '24px'
                            }} />
                            <Typography variant="body2" sx={{ 
                              fontWeight: 600,
                              fontSize: '0.85rem'
                            }}>
                              {item.doctorEmail}
                            </Typography>
                          </Box>
                        </Box>
                        
                        {/* Action buttons */}
                        <Box sx={{ 
                          display: 'flex', 
                          gap: 2, 
                          mt: 'auto',
                          width: '100%'
                        }}>
                          <GoldButton
                            fullWidth
                            startIcon={<Schedule />}
                            onClick={() => setViewSlots(item._id)}
                            sx={{
                              fontSize: '0.85rem',
                              py: '10px'
                            }}
                          >
                            View Slots
                          </GoldButton>
                          
                          {/* <Tooltip title="Message Doctor" arrow>
                            <IconButton
                              sx={{
                                backgroundColor: 'rgba(212, 175, 55, 0.1)',
                                color: '#d4af37',
                                '&:hover': {
                                  backgroundColor: 'rgba(212, 175, 55, 0.2)',
                                  transform: 'scale(1.1)'
                                },
                                transition: 'all 0.3s ease'
                              }}
                            >
                              <ChatBubbleOutline />
                            </IconButton>
                          </Tooltip> */}
                        </Box>
                      </Box>
                    </LuxuryCard>
                  </motion.div>
                </Grid>
              ))}
            </AnimatePresence>
          </Grid>
        )}
      </motion.div>
    </Box>
  );
};

export default ViewDoctors;