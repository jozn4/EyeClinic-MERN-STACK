import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Box,
    Button,
    Container,
    TextField,
    Typography,
    InputAdornment,
    IconButton,
    Paper,
    Grid,
    FormControlLabel,
    Checkbox,
    Link,
    ThemeProvider,
    createTheme,
    Divider
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    Email,
    Lock,
    Google,
    Facebook
} from '@mui/icons-material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Enhanced theme with better contrast and visual hierarchy
const theme = createTheme({
    palette: {
        primary: {
            main: '#4a6fa5', // More professional blue
            light: '#7a9cc6',
            dark: '#2c4a7a',
            contrastText: '#ffffff'
        },
        secondary: {
            main: '#50c9ba', // Modern teal
            light: '#82f7e9',
            dark: '#00978a',
        },
        background: {
            default: '#f5f8fa', // Very light blue-white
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
        h4: {
            fontWeight: 700,
            letterSpacing: '-0.5px'
        },
        h5: {
            fontWeight: 600,
        },
        subtitle1: {
            fontWeight: 500,
            fontSize: '1.1rem'
        },
        body1: {
            fontSize: '0.95rem',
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
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        '& fieldset': {
                            borderColor: '#e2e8f0',
                            borderWidth: 1.5
                        },
                        '&:hover fieldset': {
                            borderColor: '#cbd5e0',
                        },
                        '&.Mui-focused fieldset': {
                            borderColor: '#4a6fa5',
                            borderWidth: 2
                        },
                    },
                }
            }
        }
    }
});

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const navigate = useNavigate();

    const notify = (msg, type = 'default') => {
        const options = {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
            theme: "colored",
            transition: Bounce,
        };

        switch (type) {
            case 'success':
                toast.success(msg, options);
                break;
            case 'error':
                toast.error(msg, options);
                break;
            case 'warning':
                toast.warning(msg, options);
                break;
            default:
                toast(msg, options);
        }
    };

    const handleLogin = async () => {
        if (!email || !password) {
            notify('Please fill in all fields', 'error');
            return;
        }

        setIsLoading(true);

        try {
            const data = { email, password };
            const response = await axios.post("http://localhost:5000/Login/", data);
            console.log(response.data);
            

            notify(response.data.login, 'success');

            const { role, id } = response.data;
            const roleRoutes = {
                'Admin': { path: '/admin/home', storageKey: 'aid' },
                'Hospital': { path: '/hospital', storageKey: 'hid' },
                'Medicalshop': { path: '/medicalshop', storageKey: 'mid' },
                'User': { path: '/User', storageKey: 'uid' },
                'Doctor': { path: '/doctor', storageKey: 'did' },
                'Delivaryboy': { path: '/delivary', storageKey: 'dbid' }
            };

            if (roleRoutes[role]) {
                sessionStorage.setItem(roleRoutes[role].storageKey, id);
                navigate(roleRoutes[role].path);
            }
        } catch (error) {
            console.error('Login error:', error);
            notify(error.response?.data?.message || 'Login failed. Please try again.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleLogin();
        }
    };

    return (
        <ThemeProvider theme={theme}>
            <Box
                sx={{
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    backgroundColor: 'background.default',
                    position: 'relative',
                    overflow: 'hidden',
                    py: 4
                }}
            >
                <ToastContainer />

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

                <Container maxWidth="lg" sx={{ zIndex: 1 }}>
                    <Grid container spacing={6} alignItems="center" justifyContent="center">
                        {/* Left side - Illustration */}
                        <Grid item xs={12} md={6} component={motion.div}
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    pr: { md: 4 },
                                    textAlign: { xs: 'center', md: 'left' }
                                }}
                            >
                                <Box
                                    component={motion.div}
                                    initial={{ scale: 0.9 }}
                                    animate={{ scale: 1 }}
                                    transition={{
                                        duration: 1.5,
                                        repeat: Infinity,
                                        repeatType: 'reverse',
                                        ease: 'easeInOut'
                                    }}
                                    sx={{
                                        width: '100%',
                                        mb: 4,
                                    }}
                                >
                                    <Box
                                        component="svg"
                                        viewBox="0 0 500 400"
                                        xmlns="http://www.w3.org/2000/svg"
                                        sx={{
                                            width: '100%',
                                            maxWidth: 500,
                                            height: 'auto',
                                            filter: 'drop-shadow(0 10px 20px rgba(74, 111, 165, 0.1))'
                                        }}
                                    >
                                        {/* Modern eye care illustration */}
                                        <defs>
                                            <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor="#4a6fa5" />
                                                <stop offset="100%" stopColor="#50c9ba" />
                                            </linearGradient>
                                            <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor="#50c9ba" />
                                                <stop offset="100%" stopColor="#4a6fa5" />
                                            </linearGradient>
                                        </defs>
                                        
                                        {/* Doctor silhouette */}
                                        <path 
                                            d="M120,300 C150,250 180,220 220,200 C260,180 300,170 340,180 C380,190 400,220 410,250" 
                                            stroke="url(#gradient1)" 
                                            strokeWidth="8" 
                                            fill="none" 
                                            strokeLinecap="round"
                                        />
                                        
                                        {/* Eye examination scene */}
                                        <circle cx="250" cy="150" r="100" fill="#f0f4f8" stroke="url(#gradient2)" strokeWidth="2" />
                                        <circle cx="250" cy="150" r="80" fill="white" stroke="#e2e8f0" strokeWidth="1" />
                                        <circle cx="250" cy="150" r="40" fill="url(#gradient1)" />
                                        <circle cx="250" cy="150" r="20" fill="#2d3748" />
                                        <circle cx="260" cy="140" r="5" fill="white" />
                                        
                                        {/* Eyeglasses */}
                                        <path 
                                            d="M180,150 C200,130 220,120 250,120 C280,120 300,130 320,150" 
                                            stroke="#2d3748" 
                                            strokeWidth="2" 
                                            fill="none" 
                                        />
                                        <path 
                                            d="M180,150 C190,160 190,170 180,180" 
                                            stroke="#2d3748" 
                                            strokeWidth="2" 
                                            fill="none" 
                                        />
                                        <path 
                                            d="M320,150 C330,160 330,170 320,180" 
                                            stroke="#2d3748" 
                                            strokeWidth="2" 
                                            fill="none" 
                                        />
                                        
                                        {/* Decorative elements */}
                                        <path 
                                            d="M50,50 Q100,30 150,50 T250,50 T350,50 T450,30" 
                                            stroke="url(#gradient1)" 
                                            strokeWidth="2" 
                                            fill="none" 
                                            strokeDasharray="5,5"
                                            opacity="0.6"
                                        />
                                    </Box>
                                </Box>
                                <Box
                                    component={motion.div}
                                    initial={{ y: 20, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    transition={{ delay: 0.4, duration: 0.8 }}
                                >
                                    <Typography variant="h4" component="h1" color="primary.dark" gutterBottom>
                                        Welcome to EyeCare+
                                    </Typography>
                                    <Typography variant="subtitle1" color="text.secondary" paragraph>
                                        Your vision health is our priority. Sign in to access personalized eye care services.
                                    </Typography>
                                    <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: { xs: 'center', md: 'flex-start' } }}>
                                        <Box sx={{
                                            width: 40,
                                            height: 40,
                                            borderRadius: '50%',
                                            backgroundColor: 'primary.light',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'white'
                                        }}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <circle cx="12" cy="12" r="3"></circle>
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                            </svg>
                                        </Box>
                                        <Box sx={{
                                            width: 40,
                                            height: 40,
                                            borderRadius: '50%',
                                            backgroundColor: 'secondary.light',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'white'
                                        }}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                                            </svg>
                                        </Box>
                                        <Box sx={{
                                            width: 40,
                                            height: 40,
                                            borderRadius: '50%',
                                            backgroundColor: 'grey.200',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'text.secondary'
                                        }}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path>
                                            </svg>
                                        </Box>
                                    </Box>
                                </Box>
                            </Box>
                        </Grid>

                        {/* Right side - Login Form */}
                        <Grid item xs={12} md={6} component={motion.div}
                            initial={{ opacity: 0, x: 50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <Paper
                                elevation={0}
                                sx={{
                                    p: { xs: 3, sm: 4, md: 5 },
                                    borderRadius: 3,
                                    backgroundColor: 'background.paper',
                                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.05)',
                                    border: '1px solid',
                                    borderColor: 'grey.200',
                                    position: 'relative',
                                    overflow: 'hidden',
                                    '&:before': {
                                        content: '""',
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '4px',
                                        height: '100%',
                                        backgroundColor: 'primary.main'
                                    }
                                }}
                            >
                                <Box sx={{ textAlign: 'center', mb: 4 }}>
                                    <Typography
                                        component={motion.div}
                                        initial={{ y: -20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.2 }}
                                        variant="h5"
                                        fontWeight="600"
                                        color="text.primary"
                                    >
                                        Sign in to your account
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" mt={1}>
                                        Securely access your eye care services
                                    </Typography>
                                </Box>

                                <Box component="form" noValidate>
                                    <motion.div
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.4 }}
                                    >
                                        <TextField
                                            fullWidth
                                            label="Email Address"
                                            variant="outlined"
                                            margin="normal"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            onKeyPress={handleKeyPress}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <Email color="primary" />
                                                    </InputAdornment>
                                                ),
                                            }}
                                            sx={{
                                                mb: 2,
                                            }}
                                        />
                                    </motion.div>

                                    <motion.div
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.5 }}
                                    >
                                        <TextField
                                            fullWidth
                                            label="Password"
                                            type={showPassword ? 'text' : 'password'}
                                            variant="outlined"
                                            margin="normal"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            onKeyPress={handleKeyPress}
                                            InputProps={{
                                                startAdornment: (
                                                    <InputAdornment position="start">
                                                        <Lock color="primary" />
                                                    </InputAdornment>
                                                ),
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton
                                                            onClick={() => setShowPassword(!showPassword)}
                                                            edge="end"
                                                            sx={{ color: 'text.secondary' }}
                                                        >
                                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                            sx={{
                                                mb: 1,
                                            }}
                                        />
                                    </motion.div>

                                    <Box
                                        component={motion.div}
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.6 }}
                                        sx={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            mb: 3,
                                            mt: 1,
                                        }}
                                    >
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={rememberMe}
                                                    onChange={(e) => setRememberMe(e.target.checked)}
                                                    color="primary"
                                                    size="small"
                                                    sx={{
                                                        color: 'primary.main',
                                                        '&.Mui-checked': {
                                                            color: 'primary.main',
                                                        },
                                                    }}
                                                />
                                            }
                                            label={
                                                <Typography variant="body2" color="text.secondary">
                                                    Remember me
                                                </Typography>
                                            }
                                        />
                                        <Link
                                            href="#"
                                            underline="hover"
                                            variant="body2"
                                            color="primary"
                                            sx={{
                                                fontWeight: 500
                                            }}
                                        >
                                            Forgot password?
                                        </Link>
                                    </Box>

                                    <motion.div
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.7 }}
                                        whileHover={{ scale: 1.01 }}
                                        whileTap={{ scale: 0.99 }}
                                    >
                                        <Button
                                            fullWidth
                                            variant="contained"
                                            color="primary"
                                            size="large"
                                            onClick={handleLogin}
                                            disabled={isLoading}
                                            sx={{
                                                py: 1.5,
                                                mb: 3,
                                                fontWeight: 600,
                                                letterSpacing: '0.5px',
                                                boxShadow: '0 4px 6px rgba(74, 111, 165, 0.1)',
                                                '&:hover': {
                                                    boxShadow: '0 6px 10px rgba(74, 111, 165, 0.15)',
                                                    backgroundColor: 'primary.dark'
                                                },
                                            }}
                                        >
                                            {isLoading ? 'Signing in...' : 'Sign In'}
                                        </Button>
                                    </motion.div>

                                    <Box
                                        component={motion.div}
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.8 }}
                                        sx={{ mb: 3 }}
                                    >
                                        <Divider sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>
                                            Or continue with
                                        </Divider>
                                    </Box>

                                    <Box
                                        component={motion.div}
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.9 }}
                                        sx={{
                                            display: 'flex',
                                            gap: 2,
                                            mb: 3
                                        }}
                                    >
                                        <Button
                                            fullWidth
                                            variant="outlined"
                                            startIcon={<Google />}
                                            sx={{
                                                borderColor: 'grey.300',
                                                color: 'text.primary',
                                                '&:hover': {
                                                    borderColor: 'grey.400',
                                                    backgroundColor: 'grey.100'
                                                }
                                            }}
                                        >
                                            Google
                                        </Button>
                                        <Button
                                            fullWidth
                                            variant="outlined"
                                            startIcon={<Facebook color="primary" />}
                                            sx={{
                                                borderColor: 'grey.300',
                                                color: 'text.primary',
                                                '&:hover': {
                                                    borderColor: 'grey.400',
                                                    backgroundColor: 'grey.100'
                                                }
                                            }}
                                        >
                                            Facebook
                                        </Button>
                                    </Box>

                                    <Box
                                        component={motion.div}
                                        initial={{ y: 20, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 1 }}
                                        sx={{
                                            textAlign: 'center',
                                            mt: 3
                                        }}
                                    >
                                        <Typography variant="body2" color="text.secondary">
                                            Don't have an account?{' '}
                                            <Link
                                                href="/signup"
                                                underline="hover"
                                                color="primary"
                                                fontWeight="600"
                                            >
                                                Sign up
                                            </Link>
                                        </Typography>
                                    </Box>
                                </Box>
                            </Paper>
                        </Grid>
                    </Grid>
                </Container>
            </Box>
        </ThemeProvider>
    );
};

export default Login;