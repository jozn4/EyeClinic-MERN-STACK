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
import Navbar from '../../components/navebar/Navbar';
import heroImage from '../../../assets/landing5.png';

// Icons
import VisibilityIcon from '@mui/icons-material/Visibility';
import BoltIcon from '@mui/icons-material/Bolt';
import FavoriteIcon from '@mui/icons-material/Favorite';

// Define the theme to match the Login component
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

const LandingPage = () => {
  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ bgcolor: 'background.default', minHeight: '100vh', color: 'text.primary' }}>
        <Navbar />
        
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
                Vision Care <span style={{ color: 'secondary.main' }}>Redefined</span>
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
                Advanced eye care solutions for clearer vision and healthier eyes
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
                Book an Eye Exam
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
                src={heroImage} 
                alt="Professional eye examination" 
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
              Why Choose ClearSight?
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
                      <VisibilityIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                      <Typography variant="h5" component="h3" color="text.primary" gutterBottom>
                        Specialized Care
                      </Typography>
                      <Typography color="text.secondary">
                        Our ophthalmologists specialize in all aspects of eye care from routine exams to complex surgeries.
                      </Typography>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
              
              <Grid item xs={12} sm={6} md={4}>
                <motion.div variants={fadeInUp}>
                  <Card sx={{ height: '100%', p: 3 }}>
                    <CardContent sx={{ textAlign: 'center' }}>
                      <BoltIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                      <Typography variant="h5" component="h3" color="text.primary" gutterBottom>
                        Advanced Technology
                      </Typography>
                      <Typography color="text.secondary">
                        State-of-the-art diagnostic equipment for precise vision assessment and treatment.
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
                        Patient-Centered
                      </Typography>
                      <Typography color="text.secondary">
                        Personalized treatment plans tailored to your unique vision needs and lifestyle.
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
                Our Eye Care Services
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
                    title: "Comprehensive Eye Exams",
                    description: "Thorough evaluations to detect vision problems and eye diseases early."
                  },
                  {
                    title: "Laser Vision Correction",
                    description: "LASIK and PRK procedures to reduce dependence on glasses and contacts."
                  },
                  {
                    title: "Cataract Surgery",
                    description: "Advanced lens replacement options for clearer vision."
                  },
                  {
                    title: "Glaucoma Treatment",
                    description: "Early detection and management to prevent vision loss."
                  },
                  {
                    title: "Pediatric Ophthalmology",
                    description: "Specialized care for children's eye health and development."
                  },
                  {
                    title: "Dry Eye Therapy",
                    description: "Innovative treatments for chronic dry eye syndrome."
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
                Schedule Your Eye Exam Today
              </Typography>
              <Typography variant="subtitle1" sx={{ mb: 4, opacity: 0.9 }}>
                Your vision is precious. Let our specialists help you maintain optimal eye health.
              </Typography>
              <Button 
                variant="contained" 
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
                  quote: "The cataract surgery changed my life. I can see clearly again!",
                  author: "Robert J., Age 72"
                },
                {
                  quote: "The staff was so caring and explained everything about my treatment.",
                  author: "Sarah K., Age 42"
                },
                {
                  quote: "My LASIK procedure was quick and painless. 20/20 vision now!",
                  author: "Michael T., Age 34"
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
                  ClearSight Vision Center
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Providing exceptional eye care since 2005
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>
                  Contact Us
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
                  123 Vision Street
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
                  City, State 12345
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  (555) 123-4567
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={4}>
                <Typography variant="h6" gutterBottom>
                  Hours
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
                  Mon-Fri: 8am-6pm
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
                  Sat: 9am-2pm
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Sun: Closed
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
                © {new Date().getFullYear()} ClearSight Vision Center. All rights reserved.
              </Typography>
            </Box>
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default LandingPage;
