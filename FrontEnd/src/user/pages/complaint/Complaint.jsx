import { Box, Button, Card, TextField, Paper, Typography, Chip, Divider } from '@mui/material';
import React, { useState, useEffect } from 'react';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import Styles from './Complaint.module.css';
import axios from 'axios';
import HistoryIcon from '@mui/icons-material/History';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';

const Complaint = () => {
  // Cowdung green color palette
  const cowdungColors = {
    primary: '#8B8C3A',
    light: '#A0A04A',
    dark: '#5A5A2A',
    contrast: '#F5F5DC',
    accent: '#C9B458'
  };

  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [complaints, setComplaints] = useState([]);
  const [activeTab, setActiveTab] = useState('new'); // 'new' or 'history'
  const [currentDate] = useState(new Date().toISOString().split('T')[0]);


  const notify = (message) => toast(message, {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "light",
    transition: Bounce
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !details) {
      notify("Please fill all fields");
      return;
    }

    const data = {
      complaintTitle: title,
      complaintContent: details,
      userId: sessionStorage.getItem('uid'),
      complaintStatus: '0',
      complaintDate: currentDate,
      
    };
    

    axios.post("http://localhost:5000/Complaint/", data)
      .then((res) => {
        notify("Complaint submitted successfully!");
        setTitle("");
        setDetails("");
        fetchComplaints();
      })
      .catch(err => {
        notify("Error submitting complaint");
        console.error(err);
      });
  };

  const fetchComplaints = () => {
    const userId = sessionStorage.getItem('uid');
    axios.get(`http://localhost:5000/Complaintuser/${userId}`)
      .then(res => {
        setComplaints(res.data.complaint);
      })
      .catch(err => {
        console.error("Error fetching complaints:", err);
      });
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const getStatusChip = (status) => {
    switch(status) {
      case '1': // Resolved
        return <Chip icon={<CheckCircleIcon />} label="Resolved" color="success" />;
      case '0': // Pending
        return <Chip icon={<PendingIcon />} label="Pending" color="warning" />;
      default:
        return <Chip label="Unknown" />;
    }
  };

  return (
    <Box sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      minHeight: '100vh',
      backgroundColor: '#f8f9fa',
      p: 3
    }}>
      <Paper sx={{
        width: '90%',
        maxWidth: '1200px',
        overflow: 'hidden',
        boxShadow: 3,
        borderRadius: 4,
        p: 3,
        backgroundColor: 'white',
        border: `2px solid ${cowdungColors.primary}`
      }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
          <Button
            variant={activeTab === 'new' ? 'contained' : 'outlined'}
            onClick={() => setActiveTab('new')}
            sx={{
              mr: 2,
              backgroundColor: activeTab === 'new' ? cowdungColors.primary : 'transparent',
              background: 'linear-gradient(135deg, rgb(99, 87, 5) 0%,rgb(253, 225, 83) 100%)',
              color: activeTab === 'new' ? 'white' : cowdungColors.dark,
              '&:hover': {
                backgroundColor: activeTab === 'new' ? cowdungColors.dark : cowdungColors.contrast
              }
            }}
            startIcon={<ReportProblemIcon />}
          >
            New Complaint
          </Button>
          <Button
            variant={activeTab === 'history' ? 'contained' : 'outlined'}
            onClick={() => setActiveTab('history')}
            sx={{
              backgroundColor: activeTab === 'history' ? cowdungColors.primary : 'transparent',
              
              color: activeTab === 'history' ? 'white' : cowdungColors.dark,
              '&:hover': {
                backgroundColor: activeTab === 'history' ? cowdungColors.dark : cowdungColors.contrast
              }
            }}
            startIcon={<HistoryIcon />}
          >
            Complaint History
          </Button>
        </Box>

        {activeTab === 'new' ? (
          <Card component={'form'} onSubmit={handleSubmit} sx={{
            p: 4,
            boxShadow: 'none',
            border: `1px solid ${cowdungColors.light}`,
            borderRadius: 2
          }}>
            <Typography variant="h5" gutterBottom sx={{
              fontWeight: 'bold',
              color: cowdungColors.dark,
              display: 'flex',
              alignItems: 'center',
              mb: 3
            }}>
              <ReportProblemIcon sx={{ mr: 1, color: cowdungColors.primary }} />
              File a New Complaint
            </Typography>

            <Box sx={{ mb: 3 }}>
              <TextField
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                label="Title"
                variant="outlined"
                fullWidth
                required
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: cowdungColors.light,
                    },
                    '&:hover fieldset': {
                      borderColor: cowdungColors.primary,
                    },
                  }
                }}
              />
            </Box>
            <Box sx={{ mb: 3 }}>
              <TextField
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                label="Details"
                variant="outlined"
                fullWidth
                required
                multiline
                rows={4}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: cowdungColors.light,
                    },
                    '&:hover fieldset': {
                      borderColor: cowdungColors.primary,
                    },
                  }
                }}
              />
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <Button
                type='submit'
                variant="contained"
                sx={{
                  backgroundColor: cowdungColors.primary,
                  background: 'linear-gradient(135deg, rgb(99, 87, 5) 0%,rgb(253, 225, 83) 100%)',
                  '&:hover': {
                    backgroundColor: cowdungColors.dark,
                    transform: 'translateY(-2px)'
                  },
                  px: 4,
                  py: 1.5,
                  fontSize: '1rem',
                  boxShadow: `0 4px 6px ${cowdungColors.light}`,
                  transition: 'all 0.3s ease'
                }}
              >
                Submit Complaint
              </Button>
            </Box>
          </Card>
        ) : (
          <Box>
            <Typography variant="h5" gutterBottom sx={{
              fontWeight: 'bold',
              color: cowdungColors.dark,
              display: 'flex',
              alignItems: 'center',
              mb: 3
            }}>
              <HistoryIcon sx={{ mr: 1, color: cowdungColors.primary }} />
              Your Complaint History
            </Typography>

            {complaints.length === 0 ? (
              <Typography variant="body1" sx={{ textAlign: 'center', color: 'text.secondary', mt: 4 }}>
                No complaints found
              </Typography>
            ) : (
              <Box>
                {complaints.map((complaint, index) => (
                  <Paper key={complaint._id} sx={{
                    p: 3,
                    mb: 2,
                    borderLeft: `4px solid ${complaint.complaintStatus === '1' ? '#4caf50' : '#ff9800'}`,
                    boxShadow: 2,
                    borderRadius: 1
                  }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        {complaint.complaintTitle}
                      </Typography>
                      {getStatusChip(complaint.complaintStatus)}
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {new Date(complaint.complaintDate).toLocaleString()}
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="body1" sx={{ mt: 1 }}>
                      {complaint.complaintContent}
                    </Typography>
                    {complaint.complaintReply && (
                      <>
                        <Divider sx={{ my: 2 }} />
                        <Box sx={{ backgroundColor: cowdungColors.contrast, p: 2, borderRadius: 1 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 'bold', color: cowdungColors.dark }}>
                            Admin Response:
                          </Typography>
                          <Typography variant="body1">
                            {complaint.complaintReply}
                          </Typography>
                        </Box>
                      </>
                    )}
                  </Paper>
                ))}
              </Box>
            )}
          </Box>
        )}

        <ToastContainer />
      </Paper>
    </Box>
  );
};

export default Complaint;