import { Box, Button, Card, TextField, Typography, LinearProgress, Avatar } from '@mui/material';
import React, { useState } from 'react';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DescriptionIcon from '@mui/icons-material/Description';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';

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

const Addreports = () => {
  const { id } = useParams();
  const [photo, setPhoto] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [currentDate] = useState(new Date().toISOString().split('T')[0]);

  const notify = () => toast.success("Report added successfully!", {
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!photo) {
      toast.error("Please select a file to upload");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    const data = new FormData();
    data.append("reportdate", currentDate);
    data.append("reportPhoto", photo);
    data.append("doctorId", sessionStorage.getItem('did'));
    data.append("userId", id);

    const config = {
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        setUploadProgress(percentCompleted);
      },
    };

    axios.post("http://localhost:5000/Report/", data, config)
      .then((res) => {
        notify();
        setPhoto(null);
      })
      .catch((error) => {
        toast.error("Error uploading report. Please try again.");
        console.error(error);
      })
      .finally(() => {
        setIsUploading(false);
        setUploadProgress(0);
      });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <Card
        component={motion.form}
        onSubmit={handleSubmit}
        sx={{
          maxWidth: 600,
          mx: 'auto',
          p: 4,
          borderRadius: 3,
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
          background: 'linear-gradient(to bottom right, #f9f9f9, #ffffff)',
        }}
        whileHover={{ boxShadow: '0 15px 35px rgba(0, 0, 0, 0.15)' }}
      >
        <ToastContainer />
        
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Avatar
            sx={{
              width: 80,
              height: 80,
              mx: 'auto',
              mb: 2,
              bgcolor: 'primary.main',
            }}
          >
            <DescriptionIcon sx={{ fontSize: 40 }} />
          </Avatar>
          <Typography
            variant="h4"
            component="h1"
            sx={{
              fontWeight: 700,
              color: 'primary.main',
              mb: 1,
            }}
          >
            Upload Health Report
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Add medical reports for patient records
          </Typography>
        </Box>

        <Box sx={{ mb: 3 }}>
          <TextField
            fullWidth
            id="date"
            label="Report Date"
            variant="outlined"
            value={currentDate}
            disabled
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              },
            }}
          />
        </Box>

        <Box sx={{ mb: 3 }}>
          <Button
            fullWidth
            component="label"
            variant="outlined"
            color="primary"
            startIcon={<CloudUploadIcon />}
            sx={{
              py: 2,
              borderRadius: 2,
              borderStyle: 'dashed',
              borderWidth: 2,
              borderColor: photo ? 'success.main' : 'primary.main',
              backgroundColor: photo ? 'rgba(55, 116, 76, 0.08)' : 'transparent',
              '&:hover': {
                borderColor: photo ? 'success.dark' : 'primary.dark',
                backgroundColor: photo ? 'rgba(55, 116, 76, 0.12)' : 'rgba(25, 118, 210, 0.04)',
              },
            }}
          >
            {photo ? (
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {photo.name}
              </Typography>
            ) : (
              <Typography variant="body1">Select Report File</Typography>
            )}
            <VisuallyHiddenInput
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(event) => setPhoto(event.target.files[0])}
            />
          </Button>
          {photo && (
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              File selected: {photo.name}
            </Typography>
          )}
        </Box>

        {isUploading && (
          <Box sx={{ width: '100%', mb: 3 }}>
            <LinearProgress
              variant="determinate"
              value={uploadProgress}
              sx={{ height: 8, borderRadius: 4 }}
            />
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
              Uploading: {uploadProgress}%
            </Typography>
          </Box>
        )}

        <Button
          fullWidth
          type="submit"
          variant="contained"
          color="primary"
          size="large"
          disabled={isUploading || !photo}
          sx={{
            py: 1.5,
            borderRadius: 2,
            fontWeight: 600,
            fontSize: '1rem',
            textTransform: 'none',
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)',
            },
            '&:disabled': {
              backgroundColor: 'action.disabledBackground',
            },
          }}
        >
          {isUploading ? 'Uploading...' : 'Submit Report'}
        </Button>
      </Card>
    </motion.div>
  );
};

export default Addreports;