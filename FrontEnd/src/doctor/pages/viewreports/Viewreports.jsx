import { 
    Avatar, 
    Box, 
    Card, 
    Grid, 
    Typography, 
    CircularProgress,
    IconButton,
    Tooltip
  } from '@mui/material';
  import React, { useEffect, useState } from 'react';
  import axios from 'axios';
  import Styles from './Viewreports.module.css';
  import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
  import DescriptionIcon from '@mui/icons-material/Description';
  import MedicalInformationIcon from '@mui/icons-material/MedicalInformation';
  import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
  import PersonIcon from '@mui/icons-material/Person';
  import { useParams } from 'react-router-dom';
  
  
  const ViewReports = () => {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    // const id = sessionStorage.getItem('uid');
    const { id } = useParams()
    
    useEffect(() => {
      const fetchReports = async () => {
        try {
          const response = await axios.get(`http://localhost:5000/DoctorViewReports/${id}`);
          console.log(response.data.report);
          
          if (response.data.report) {
            const formattedReports = response.data.report.map((row, index) => ({
              ...row,
              id: index + 1,
              doctorName: row.doctorId?.doctorName || 'Unknown Doctor',
              userName: row.userId?.userName || 'Unknown Doctor',
              formattedDate: new Date(row.reportDate || row.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })
            }));
            setReports(formattedReports);
          } else {
            setReports([]);
          }
        } catch (err) {
          console.error("Error fetching reports:", err);
          setError("Failed to load health records. Please try again later.");
        } finally {
          setLoading(false);
        }
      };
  
      fetchReports();
    }, [id]);
  
    const handleViewReport = (reportUrl) => {
      window.open(reportUrl, '_blank');
    };
  
    if (loading) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
          <CircularProgress size={60} />
        </Box>
      );
    }
  
    if (error) {
      return (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="error" variant="h6">{error}</Typography>
        </Box>
      );
    }
  
    return (
      <Box sx={{ p: 4, bgcolor: '#f5f9fa', minHeight: '100vh' }}>
        <Typography 
          variant="h4" 
          align="center" 
          gutterBottom 
          sx={{ 
            fontWeight: 'bold', 
            color: '#1976d2', 
            fontFamily: 'Roboto',
            mb: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1
          }}
        >
          <MedicalInformationIcon fontSize="large" />
           Health Records
        </Typography>
  
        {reports.length === 0 ? (
          <Box sx={{ 
            textAlign: 'center', 
            p: 4, 
            backgroundColor: 'white', 
            borderRadius: 2, 
            boxShadow: 1,
            maxWidth: 600,
            mx: 'auto'
          }}>
            <Typography variant="h6" color="textSecondary">
              No health records found
            </Typography>
            <Typography variant="body1" sx={{ mt: 2 }}>
              Your medical reports will appear here once they're available.
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3} justifyContent="center">
            {reports.map((item) => (
              <Grid item key={item.id} xs={12} sm={6} md={4} lg={3}>
                <Card 
                  className={Styles.card}
                  sx={{
                    p: 2,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 2,
                    boxShadow: 3,
                    transition: 'transform 0.3s, box-shadow 0.3s',
                    '&:hover': { 
                      transform: 'translateY(-5px)',
                      boxShadow: 6 
                    },
                    backgroundColor: 'white',
                  }}
                >
                  <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'center',
                    mb: 2
                  }}>
                    {item.reportPhoto ? (
                      <Avatar 
                        src={item.reportPhoto} 
                        sx={{ 
                          width: 120, 
                          height: 120, 
                          border: '2px solid #e0e0e0',
                          backgroundColor: '#f0f4f8'
                        }} 
                        variant="rounded"
                      />
                    ) : (
                      <Avatar 
                        sx={{ 
                          width: 120, 
                          height: 120, 
                          bgcolor: '#e3f2fd',
                          color: '#1976d2'
                        }}
                        variant="rounded"
                      >
                        <DescriptionIcon fontSize="large" />
                      </Avatar>
                    )}
                  </Box>
  
                  <Box sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <PersonIcon color="primary" sx={{ mr: 1 }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                        {item.doctorName}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <PersonIcon color="primary" sx={{ mr: 1 }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                        {item.userName}
                      </Typography>
                    </Box>
  
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <CalendarTodayIcon color="secondary" sx={{ mr: 1, fontSize: '1rem' }} />
                      <Typography variant="body2" color="textSecondary">
                        {item.formattedDate}
                      </Typography>
                    </Box>
  
                    {item.reportType && (
                      <Typography variant="body2" sx={{ 
                        backgroundColor: '#e3f2fd',
                        color: '#1565c0',
                        display: 'inline-block',
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        mb: 1
                      }}>
                        {item.reportType}
                      </Typography>
                    )}
                  </Box>
  
                  {item.reportPhoto && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                      <Tooltip title="View full report">
                        <IconButton 
                          color="primary" 
                          onClick={() => handleViewReport(item.reportPhoto)}
                          sx={{ backgroundColor: '#e3f2fd', '&:hover': { backgroundColor: '#bbdefb' } }}
                        >
                          <PictureAsPdfIcon />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  )}
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    );
  };
  
  export default ViewReports;