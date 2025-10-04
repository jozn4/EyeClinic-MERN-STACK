import { Box, Button, Card, TextField, Typography, Paper, LinearProgress } from '@mui/material'
import React, { useState } from 'react'
import Styles from './Addreports.module.css'
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import { styled } from '@mui/material/styles';
import axios from 'axios'
import { Bounce, ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';



const Addreports = () => {
  const [photo, setPhoto] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentDate] = useState(new Date().toISOString().split('T')[0]);
    const navigate = useNavigate();
  

  const notifySuccess = () => toast.success("Report added successfully!", {
    position: "top-center",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "colored",
  });

  const notifyError = () => toast.error("Failed to upload report. Please try again.", {
    position: "top-center",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "colored",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    navigate('/User/viewreports');
  
    
    
    if (!photo) {
      toast.warning("Please select a file to upload", {
        position: "top-center"
      });
      return;
    }

    const data = new FormData();
    data.append("reportdate", currentDate);
    data.append("reportPhoto", photo);
    data.append("userId", sessionStorage.getItem('uid'));

    try {
      setIsUploading(true);
      setUploadProgress(0);
      
      await axios.post("http://localhost:5000/Report/", data, {
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(progress);
        }
      });
      
      notifySuccess();
      setPhoto(null);
    } catch (error) {
      console.error("Upload error:", error);
      notifyError();
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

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

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={Styles.pageContainer}
    >
      <Card 
        component={'form'} 
        onSubmit={handleSubmit} 
        className={Styles.wrapper}
        sx={{
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          padding: '2rem',
          maxWidth: '600px',
          margin: '0 auto',
          background: 'linear-gradient(to bottom right, #f9f9f9, #ffffff)'
        }}
      >
        <Typography 
          variant="h4" 
          component="h1" 
          gutterBottom
          sx={{
            fontWeight: '600',
            color: 'rgb(134, 117, 2)',
            textAlign: 'center',
            marginBottom: '2rem',
            position: 'relative',
            '&:after': {
              content: '""',
              position: 'absolute',
              bottom: '-10px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '80px',
              height: '4px',
              background: 'linear-gradient(to right, #2e7d32, #81c784)',
              borderRadius: '2px'
            }
          }}
        >
          Upload Health Reports
        </Typography>
        
        <Box className={Styles.inputbox} sx={{ mb: 3 }}>
          <TextField 
            fullWidth
            id="date"   
            label="Date" 
            variant="outlined" 
            value={currentDate} 
            disabled 
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
                '& fieldset': {
                  borderColor: '#e0e0e0',
                },
                '&:hover fieldset': {
                  borderColor: '#2e7d32',
                },
              },
              '& .MuiInputLabel-root': {
                color: '#616161',
              },
            }}
          />
        </Box>
        
        <Box 
          className={Styles.uploadArea}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px dashed #e0e0e0',
            borderRadius: '12px',
            padding: '2rem',
            marginBottom: '2rem',
            backgroundColor: '#f5f5f5',
            transition: 'all 0.3s ease',
            '&:hover': {
              borderColor: '#2e7d32',
              backgroundColor: '#f0f7f1'
            }
          }}
        >
          {photo ? (
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className={Styles.filePreview}
            >
              <InsertDriveFileIcon sx={{ fontSize: 48, color: '#2e7d32', mb: 1 }} />
              <Typography variant="subtitle1" sx={{ mb: 1 }}>
                {photo.name}
              </Typography>
              <Typography variant="caption" sx={{ color: '#757575' }}>
                {(photo.size / 1024).toFixed(2)} KB
              </Typography>
              <Button 
                variant="text" 
                color="error" 
                size="small"
                onClick={() => setPhoto(null)}
                sx={{ mt: 1 }}
              >
                Remove
              </Button>
            </motion.div>
          ) : (
            <>
              <CloudUploadIcon sx={{ fontSize: 48, color: '#757575', mb: 2 }} />
              <Typography variant="subtitle1" sx={{ mb: 1, textAlign: 'center' }}>
                Drag and drop your health report here, or click to browse
              </Typography>
              <Button
                component="label"
                role={undefined}
                variant="contained"
                tabIndex={-1}
                startIcon={<CloudUploadIcon />}
                sx={{ 
                  backgroundColor: 'rgb(134, 117, 2)',
                  '&:hover': {
                    backgroundColor: 'rgb(180, 157, 9)'
                  },
                  borderRadius: '8px',
                  padding: '8px 16px',
                  textTransform: 'none',
                  fontWeight: '500',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}
              >
                Select File
                <VisuallyHiddenInput
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(event) => setPhoto(event.target.files[0])}
                />
              </Button>
              <Typography variant="caption" sx={{ mt: 1, color: '#9e9e9e' }}>
                Supported formats: JPG, PNG, PDF (Max 10MB)
              </Typography>
            </>
          )}
        </Box>
        
        {isUploading && (
          <Box sx={{ width: '100%', mb: 3 }}>
            <Typography variant="body2" sx={{ mb: 1, textAlign: 'center' }}>
              Uploading... {uploadProgress}%
            </Typography>
            <LinearProgress 
              variant="determinate" 
              value={uploadProgress} 
              sx={{
                height: '8px',
                borderRadius: '4px',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: '#2e7d32'
                }
              }}
            />
          </Box>
        )}
        
        <Box className={Styles.btnsub}>
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button 
              type='submit' 
              variant="contained" 
              disabled={isUploading || !photo}
              sx={{ 
                backgroundColor: '#2e7d32',
                '&:hover': {
                  backgroundColor: '#1b5e20'
                },
                '&:disabled': {
                  backgroundColor: '#e0e0e0'
                },
                padding: '10px 24px',
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: '500',
                width: '100%',
                maxWidth: '300px',
                boxShadow: '0 4px 6px rgba(55, 116, 76, 0.2)'
              }}
            >
              {isUploading ? 'Uploading...' : 'Submit Report'}
            </Button>
          </motion.div>
        </Box>
        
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
      </Card>
    </motion.div>
  )
}

export default Addreports;