import React from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  Grid, 
  Card, 
  CardContent, 
  Container,
  ThemeProvider,
  createTheme
} from '@mui/material';
import { motion } from 'framer-motion';
import hospitalImage from '../../../assets/hospital1.png';

// Icons
import GroupIcon from '@mui/icons-material/Group';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import FavoriteIcon from '@mui/icons-material/Favorite';

// Define the theme to match LandingPage and other components
const theme = createTheme({
  palette: {
    primary: {
      main: '#4a6fa5',
      light: '#7a9cc6',
      dark: '#2c4a7a',
      contrastText: '#ffffff'
    },
    secondary: {
      main: '#50c9ba',
      light: '#82f7e9',
      dark: '#00978a',
    },
    background: {
      default: '#f5f8fa',
      paper: '#ffffff',
    },
    text: {
      primary: '#2d3748',
      secondary: '#718096',
    },
    grey: {
      100: '#f7fafc',
      200: '#edf2f7',
    }
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      letterSpacing: '-0.5px',
      fontSize: { xs: '2.5rem', md: '3.5rem' }
    },
    h2: {
      fontWeight: 600,
      fontSize: { xs: '2rem', md: '2.5rem' }
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.25rem'
    },
    subtitle1: {
      fontWeight: 500,
      fontSize: '1.1rem'
    },
    body1: {
      fontSize: '0.95rem',
      lineHeight: 1.6
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.6
    },
    button: {
      fontWeight: 600,
      textTransform: 'none',
      letterSpacing: '0.5px'
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '10px 20px'
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: '1px solid',
          borderColor: '#e2e8f0',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.05)'
        }
      }
    }
  }
});

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const HospitalHome = () => {
  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', color: 'text.primary' }}>
        
        {/* Hero Section */}
        <Box 
          component="section" 
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            py: 8,
            px: { xs: 2, md: 8 },
            bgcolor: 'grey.100',
            flexDirection: { xs: 'column', md: 'row' },
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {/* Decorative background elements */}
          <Box
            component={motion.div}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.1 }}
            transition={{ duration: 1.2 }}
            sx={{
              position: 'absolute',
              top: '-10%',
              left: '-10%',
              width: '40rem',
              height: '40rem',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(74,111,165,0.1) 0%, rgba(74,111,165,0.05) 70%, rgba(255,255,255,0) 100%)',
              zIndex: 0,
            }}
          />
          <Box
            component={motion.div}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.1 }}
            transition={{ duration: 1.2, delay: 0.3 }}
            sx={{
              position: 'absolute',
              bottom: '-15%',
              right: '-10%',
              width: '35rem',
              height: '35rem',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(80,201,186,0.1) 0%, rgba(80,201,186,0.05) 70%, rgba(255,255,255,0) 100%)',
              zIndex: 0,
            }}
          />

          <Box sx={{ 
            flex: 1, 
            pr: { md: 4 },
            textAlign: { xs: 'center', md: 'left' },
            mb: { xs: 4, md: 0 },
            zIndex: 1
          }}>
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              transition={{ duration: 0.6 }}
            >
              <Typography 
                variant="h1" 
                sx={{ 
                  color: 'primary.dark',
                  mb: 2,
                  lineHeight: 1.2
                }}
              >
                Comprehensive Care at <span style={{ color: 'secondary.main' }}>ClearSight</span>
              </Typography>
            </motion.div>
            
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Typography 
                variant="subtitle1" 
                sx={{ 
                  color: 'text.secondary',
                  mb: 3,
                  maxWidth: 500,
                  mx: { xs: 'auto', md: 'inherit' }
                }}
              >
                Trusted healthcare services for your entire family
              </Typography>
            </motion.div>
            
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Button 
                variant="contained" 
                color="primary"
                aria-label="book appointment"
                sx={{
                  px: 4,
                  py: 1.5,
                  fontSize: '1.1rem',
                  boxShadow: '0 4px 6px rgba(74, 111, 165, 0.1)',
                  '&:hover': {
                    boxShadow: '0 6px 10px rgba(74, 111, 165, 0.15)',
                    bgcolor: 'primary.dark'
                  }
                }}
              >
                Book an Appointment
              </Button>
            </motion.div>
          </Box>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            style={{ flex: 1, zIndex: 1 }}
          >
            <Box 
              sx={{ 
                borderRadius: 12,
                overflow: 'hidden',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.05)',
                maxWidth: 600,
                mx: 'auto'
              }}
            >
              <img 
                src={hospitalImage} 
                alt="ClearSight hospital facility" 
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            </Box>
          </motion.div>
        </Box>

        {/* Why Choose Us Section */}
        <Container component="section" sx={{ py: 8, textAlign: 'center' }}>
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
          >
            <Typography 
              variant="h2" 
              sx={{ 
                color: 'primary.dark',
                mb: 6
              }}
            >
              Why Choose ClearSight Hospital?
            </Typography>
          </motion.div>
          
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
          >
            <Grid container spacing={4} justifyContent="center">
              <Grid item xs={12} sm={6} md={4}>
                <motion.div variants={fadeInUp}>
                  <Card sx={{ height: '100%', p: 3 }}>
                    <CardContent sx={{ textAlign: 'center' }}>
                      <GroupIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                      <Typography variant="h5" component="h3" color="text.primary" gutterBottom>
                        Expert Staff
                      </Typography>
                      <Typography color="text.secondary">
                        Our team of skilled doctors and nurses provide top-quality care.
                      </Typography>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
              
              <Grid item xs={12} sm={6} md={4}>
                <motion.div variants={fadeInUp}>
                  <Card sx={{ height: '100%', p: 3 }}>
                    <CardContent sx={{ textAlign: 'center' }}>
                      <LocalHospitalIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                      <Typography variant="h5" component="h3" color="text.primary" gutterBottom>
                        Modern Facilities
                      </Typography>
                      <Typography color="text.secondary">
                        Equipped with advanced medical technology for accurate diagnostics and treatment.
                      </Typography>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
              
              <Grid item xs={12} sm={6} md={4}>
                <motion.div variants={fadeInUp}>
                  <Card sx={{ height: '100%', p: 3 }}>
                    <CardContent sx={{ textAlign: 'center' }}>
                      <FavoriteIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                      <Typography variant="h5" component="h3" color="text.primary" gutterBottom>
                        Patient-Centered Care
                      </Typography>
                      <Typography color="text.secondary">
                        Personalized treatment plans to meet your health needs.
                      </Typography>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            </Grid>
          </motion.div>
        </Container>

        {/* Services Section */}
        <Box 
          component="section" 
          sx={{ 
            py: 8,
            px: { xs: 2, md: 8 },
            bgcolor: 'grey.100'
          }}
        >
          <Container>
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeInUp}
            >
              <Typography 
                variant="h2" 
                sx={{ 
                  color: 'primary.dark',
                  mb: 6,
                  textAlign: 'center'
                }}
              >
                Our Healthcare Services
              </Typography>
            </motion.div>
            
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
            >
              <Grid container spacing={4}>
                {[
                  {
                    title: "Emergency Care",
                    description: "24/7 emergency services for urgent medical needs."
                  },
                  {
                    title: "Surgical Services",
                    description: "Advanced surgical procedures with state-of-the-art technology."
                  },
                  {
                    title: "Diagnostic Imaging",
                    description: "MRI, CT, X-ray, and ultrasound for precise diagnosis."
                  },
                  {
                    title: "Outpatient Care",
                    description: "Convenient same-day treatments and consultations."
                  },
                  {
                    title: "Pediatric Care",
                    description: "Specialized healthcare for children and adolescents."
                  },
                  {
                    title: "Chronic Disease Management",
                    description: "Comprehensive care for conditions like diabetes and hypertension."
                  }
                ].map((service, index) => (
                  <Grid item xs={12} sm={6} md={4} key={index}>
                    <motion.div variants={fadeInUp}>
                      <Card sx={{ height: '100%', p: 3 }}>
                        <CardContent>
                          <Typography variant="h5" component="h3" color="text.primary" gutterBottom>
                            {service.title}
                          </Typography>
                          <Typography color="text.secondary">
                            {service.description}
                          </Typography>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </Grid>
                ))}
              </Grid>
            </motion.div>
          </Container>
        </Box>

        {/* Appointment Section */}
        <Box 
          component="section" 
          sx={{ 
            py: 8,
            px: { xs: 2, md: 8 },
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            textAlign: 'center'
          }}
        >
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
          >
            <Container maxWidth="md">
              <Typography 
                variant="h2" 
                sx={{ 
                  mb: 3
                }}
              >
                Schedule Your Appointment Today
              </Typography>
              <Typography variant="subtitle1" sx={{ mb: 4, opacity: 0.9 }}>
                Your health is our priority. Let our team provide the care you need.
              </Typography>
              <Button 
                variant="contained" 
                aria-label="book now"
                sx={{
                  bgcolor: 'background.paper',
                  color: 'primary.main',
                  px: 4,
                  py: 1.5,
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                  '&:hover': {
                    bgcolor: 'grey.100',
                    boxShadow: '0 6px 10px rgba(0, 0, 0, 0.15)'
                  }
                }}
              >
                Book Now
              </Button>
            </Container>
          </motion.div>
        </Box>

        {/* Testimonials */}
        <Container component="section" sx={{ py: 8 }}>
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
          >
            <Typography 
              variant="h2" 
              sx={{ 
                color: 'primary.dark',
                mb: 6,
                textAlign: 'center'
              }}
            >
              What Our Patients Say
            </Typography>
          </motion.div>
          
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
          >
            <Grid container spacing={4} justifyContent="center">
              {[
                {
                  quote: "The emergency care was exceptional and saved my life.",
                  author: "James P., Age 55"
                },
                {
                  quote: "The staff made my surgery experience so comfortable.",
                  author: "Emily R., Age 38"
                },
                {
                  quote: "ClearSight’s pediatric care is amazing for my kids.",
                  author: "Laura M., Age 32"
                }
              ].map((testimonial, index) => (
                <Grid item xs={12} sm={6} md={4} key={index}>
                  <motion.div variants={fadeInUp}>
                    <Card sx={{ height: '100%', p: 3, bgcolor: 'background.paper' }}>
                      <CardContent>
                        <Typography variant="body1" fontStyle="italic" color="text.secondary" gutterBottom>
                          "{testimonial.quote}"
                        </Typography>
                        <Typography fontWeight={600} color="primary.dark">
                          - {testimonial.author}
                        </Typography>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              ))}
            </Grid>
          </motion.div>
        </Container>

        {/* Footer */}
        <Box 
          component="footer" 
          sx={{ 
            bgcolor: 'primary.dark',
            color: 'primary.contrastText',
            py: 6,
            px: { xs: 2, md: 8 }
          }}
        >
          <Container>
            <Grid container spacing={4}>
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>
                  ClearSight Hospital
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Delivering trusted healthcare since 2005
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>
                  Contact Us
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
                  123 Health Avenue
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
                  City, State 12345
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  (555) 987-6543
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>
                  Hours
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
                  Mon-Fri: 7am-7pm
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
                  Sat: 8am-4pm
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Sun: Emergency Only
                </Typography>
              </Grid>
            </Grid>
            
            <Box 
              sx={{ 
                textAlign: 'center',
                pt: 4,
                mt: 4,
                borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                opacity: 0.7
              }}
            >
              <Typography variant="body2">
                © {new Date().getFullYear()} ClearSight Hospital. All rights reserved.
              </Typography>
            </Box>
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default HospitalHome;