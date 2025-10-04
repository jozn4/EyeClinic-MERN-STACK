import { 
    Box, 
    Button, 
    Typography, 
    Divider, 
    Table, 
    TableBody, 
    TableCell, 
    TableContainer, 
    TableHead, 
    TableRow, 
    Paper,
    Card,
    CardContent,
    Avatar,
    Stack,
    Chip,
    Grid,
    createTheme,
    ThemeProvider
} from '@mui/material';
import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
    LocalHospital as HospitalIcon,
    Download as DownloadIcon,
    LocalPharmacy as PharmacyIcon,
    CalendarToday as CalendarIcon,
    AccessTime as TimeIcon,
    Person as PersonIcon,
    Email as EmailIcon,
    Phone as PhoneIcon,
    MedicalServices as MedicineIcon,
    Badge as PatientIcon,
    AssignmentInd as IdIcon,
    PersonPin as GenderIcon
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// Create a custom theme with the new color
const theme = createTheme({
  palette: {
    primary: {
      main: 'rgb(134, 117, 2)',
      dark: 'rgb(100, 87, 0)',
      light: 'rgb(180, 157, 10)',
      contrastText: '#fff'
    },
    secondary: {
      main: 'rgb(70, 70, 70)',
    },
    background: {
      default: 'rgba(134, 117, 2, 0.05)',
      paper: '#fff'
    }
  }
});

// Styled Components
const PrescriptionCard = styled(Card)(({ theme }) => ({
    borderRadius: theme.shape.borderRadius,
    boxShadow: theme.shadows[3],
    marginBottom: theme.spacing(4),
    overflow: 'visible',
    position: 'relative',
    borderLeft: `4px solid ${theme.palette.primary.main}`
}));

const HeaderTypography = styled(Typography)(({ theme }) => ({
    fontWeight: 700,
    letterSpacing: '0.5px',
    color: theme.palette.primary.dark,
    marginBottom: theme.spacing(4),
    position: 'relative',
    '&:after': {
        content: '""',
        display: 'block',
        width: '80px',
        height: '4px',
        background: theme.palette.primary.main,
        margin: theme.spacing(2, 'auto', 0),
        borderRadius: '2px'
    }
}));

const StatusBadge = styled(Chip)(({ theme, status }) => ({
    position: 'absolute',
    right: theme.spacing(2),
    top: theme.spacing(2),
    fontWeight: 'bold',
    backgroundColor: status === 'active' ? theme.palette.success.light : theme.palette.grey[300],
    color: status === 'active' ? theme.palette.success.dark : theme.palette.grey[700]
}));

const InfoItem = styled(Box)(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    marginBottom: theme.spacing(1),
    '& svg': {
        marginRight: theme.spacing(1),
        color: theme.palette.primary.dark
    }
}));

const ViewPrescription = () => {
    const userId = sessionStorage.getItem('uid');
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [patientDetails, setPatientDetails] = useState(null);
    const navigate = useNavigate();
    const prescriptionRefs = useRef([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch prescriptions
                const prescriptionResponse = await axios.get(`http://localhost:5000/UserPrescription/${userId}`);
                setPrescriptions(prescriptionResponse.data.prescriptions);
                
                // Fetch patient details
                const patientResponse = await axios.get(`http://localhost:5000/User/${userId}`);
                setPatientDetails(patientResponse.data.user);
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [userId]);

    const handleViewPharmacy = (appointmentId) => {
        axios.put(`http://localhost:5000/AppointmentStatuschanged/${appointmentId}`).then((res) => {
            console.log(res.data);
        });
        navigate(`/User/medicalshop/${appointmentId}`);  
    };
    
    const handleDownloadPrescription = async (prescription, index) => {
        try {
            const input = prescriptionRefs.current[index];
            const canvas = await html2canvas(input, {
                scale: 2, // Higher quality
                logging: false,
                useCORS: true,
                allowTaint: true
            });
            
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm'
            });
            
            const imgWidth = 210; // A4 width in mm
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            
            pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
            
            // Add watermark
            pdf.setFontSize(40);
            pdf.setTextColor(200, 200, 200);
            pdf.text('VALID PRESCRIPTION', 105, 140, null, null, 'center');
            pdf.setTextColor(0, 0, 0);
            
            // Add footer
            pdf.setFontSize(10);
            pdf.text('This is an electronically generated prescription', 105, 290, null, null, 'center');
            pdf.text(`Prescription ID: ${prescription._id.slice(-8).toUpperCase()}`, 105, 295, null, null, 'center');
            
            pdf.save(`prescription_${prescription._id.slice(-8)}.pdf`);
        } catch (error) {
            console.error('Error generating PDF:', error);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <Typography>Loading prescriptions...</Typography>
            </Box>
        );
    }

    return (
        <ThemeProvider theme={theme}>
            <Box sx={{ 
                flexGrow: 1, 
                p: { xs: 2, md: 4 },
                backgroundColor: 'background.default',
                minHeight: '100vh'
            }}>
                <HeaderTypography 
                    variant="h4" 
                    align="center"
                >
                    Your Prescriptions
                </HeaderTypography>
                
                {prescriptions.length > 0 ? (
                    prescriptions.map((prescription, index) => (
                        <div key={prescription._id} ref={el => prescriptionRefs.current[index] = el}>
                            <PrescriptionCard>
                                <StatusBadge 
                                    label={prescription.appointmentStatus === '1' ? 'Active' : 'Completed'} 
                                    status={prescription.appointmentStatus === '1' ? 'active' : 'completed'}
                                />
                                
                                <CardContent>
                                    {/* Header Section */}
                                    <Box sx={{ 
                                        display: 'flex', 
                                        alignItems: 'center',
                                        mb: 3
                                    }}>
                                        <Avatar sx={{ 
                                            bgcolor: 'primary.main', 
                                            mr: 2,
                                            width: 56,
                                            height: 56
                                        }}>
                                            <HospitalIcon fontSize="large" />
                                        </Avatar>
                                        <Box>
                                            <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.dark' }}>
                                                Medical Prescription
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                ID: {prescription._id.slice(-8).toUpperCase()}
                                            </Typography>
                                        </Box>
                                    </Box>
                                    
                                    <Grid container spacing={3}>
                                        {/* Appointment Information */}
                                        <Grid item xs={12} md={4}>
                                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2, color: 'primary.dark' }}>
                                                Appointment Details
                                            </Typography>
                                            
                                            <InfoItem>
                                                <CalendarIcon />
                                                <Typography>
                                                    Date: {formatDate(prescription.appointmentDate)}
                                                </Typography>
                                            </InfoItem>
                                            
                                            <InfoItem>
                                                <TimeIcon />
                                                <Typography>
                                                    Time: {prescription.slotTiming?.start} - {prescription.slotTiming?.end}
                                                </Typography>
                                            </InfoItem>
                                            
                                            <InfoItem>
                                                <CalendarIcon />
                                                <Typography>
                                                    Prescribed on: {formatDate(prescription.prescriptionDate)}
                                                </Typography>
                                            </InfoItem>
                                        </Grid>
                                        {/* Patient Information */}
                                        {patientDetails && (
                                            <Grid item xs={12} md={4}>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2, color: 'primary.dark' }}>
                                                    Patient Details
                                                </Typography>
                                                
                                                <InfoItem>
                                                    <PatientIcon />
                                                    <Typography>
                                                        {patientDetails.userName}
                                                    </Typography>
                                                </InfoItem>
                                                
                                                <InfoItem>
                                                    <GenderIcon />
                                                    <Typography>
                                                        Age: {patientDetails.userAge || 'Not specified'}
                                                    </Typography>
                                                </InfoItem>
                                                
                                                <InfoItem>
                                                    <EmailIcon />
                                                    <Typography>
                                                        {patientDetails.userEmail}
                                                    </Typography>
                                                </InfoItem>
                                                
                                                <InfoItem>
                                                    <PhoneIcon />
                                                    <Typography>
                                                        {patientDetails.userContact || 'Not provided'}
                                                    </Typography>
                                                </InfoItem>
                                            </Grid>
                                        )}
                                        
                                        {/* Doctor Information */}
                                        <Grid item xs={12} md={4}>
                                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2, color: 'primary.dark' }}>
                                                Doctor Information
                                            </Typography>
                                            
                                            {prescription.doctor && (
                                                <>
                                                    <InfoItem>
                                                        <PersonIcon />
                                                        <Typography>
                                                            Dr. {prescription.doctor.name}
                                                        </Typography>
                                                    </InfoItem>
                                                    
                                                    <InfoItem>
                                                        <MedicineIcon />
                                                        <Typography>
                                                            {prescription.doctor.qualification.toUpperCase()}
                                                        </Typography>
                                                    </InfoItem>
                                                    
                                                    <InfoItem>
                                                        <EmailIcon />
                                                        <Typography>
                                                            {prescription.doctor.email}
                                                        </Typography>
                                                    </InfoItem>
                                                    
                                                    <InfoItem>
                                                        <PhoneIcon />
                                                        <Typography>
                                                            {prescription.doctor.contact}
                                                        </Typography>
                                                    </InfoItem>
                                                </>
                                            )}
                                        </Grid>
                                    </Grid>
                                    
                                    <Divider sx={{ my: 3, borderColor: 'primary.light' }} />
                                    
                                    {/* Medicines Table */}
                                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2, color: 'primary.dark' }}>
                                        Prescribed Medicines
                                    </Typography>
                                    
                                    <TableContainer 
                                        component={Paper} 
                                        sx={{ 
                                            mb: 3,
                                            border: `1px solid ${theme.palette.primary.light}`
                                        }}
                                    >
                                        <Table size="small">
                                            <TableHead sx={{ bgcolor: 'primary.light' }}>
                                                <TableRow>
                                                    <TableCell sx={{ fontWeight: 'bold', color: '#fff' }}>Medicine</TableCell>
                                                    <TableCell sx={{ fontWeight: 'bold', color: '#fff' }}>Dosage</TableCell>
                                                    <TableCell sx={{ fontWeight: 'bold', color: '#fff' }}>Frequency</TableCell>
                                                    <TableCell sx={{ fontWeight: 'bold', color: '#fff' }}>Duration</TableCell>
                                                    <TableCell sx={{ fontWeight: 'bold', color: '#fff' }}>Instructions</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {prescription.medicines?.map((medicine, medIndex) => (
                                                    <TableRow key={medIndex} hover sx={{ '&:last-child td': { borderBottom: 0 } }}>
                                                        <TableCell sx={{ fontWeight: '500' }}>
                                                            {medicine.prescriptionMedicine}
                                                        </TableCell>
                                                        <TableCell>{medicine.prescriptionQty}</TableCell>
                                                        <TableCell>{medicine.frequency || 'As directed'}</TableCell>
                                                        <TableCell>{medicine.duration || 'Until finished'}</TableCell>
                                                        <TableCell>
                                                            {medicine.instructions || 'Take as prescribed'}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                    
                                    {/* Additional Notes */}
                                    {prescription.notes && (
                                        <>
                                            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2, color: 'primary.dark' }}>
                                                Doctor's Notes
                                            </Typography>
                                            <Box sx={{ 
                                                p: 2,
                                                mb: 3,
                                                backgroundColor: 'rgba(134, 117, 2, 0.05)',
                                                borderRadius: 1,
                                                borderLeft: `3px solid ${theme.palette.primary.main}`
                                            }}>
                                                <Typography variant="body1">
                                                    {prescription.notes}
                                                </Typography>
                                            </Box>
                                        </>
                                    )}
                                    
                                    {/* Action Buttons */}
                                    <Box sx={{ 
                                        display: 'flex', 
                                        justifyContent: 'flex-end',
                                        gap: 2,
                                        mt: 3
                                    }}>
                                        <Button 
                                            variant="outlined" 
                                            startIcon={<DownloadIcon />}
                                            onClick={() => handleDownloadPrescription(prescription, index)}
                                            sx={{ 
                                                minWidth: 160,
                                                color: 'primary.dark',
                                                borderColor: 'primary.dark',
                                                '&:hover': {
                                                    backgroundColor: 'primary.light',
                                                    color: '#fff',
                                                    borderColor: 'primary.dark'
                                                }
                                            }}
                                        >
                                            Download
                                        </Button>
                                        <Button 
                                            variant="contained" 
                                            startIcon={<PharmacyIcon />}
                                            onClick={() => handleViewPharmacy(prescription.appointmentId)}
                                            sx={{ 
                                                minWidth: 180,
                                                backgroundColor: 'primary.dark',
                                                '&:hover': {
                                                    backgroundColor: 'primary.main'
                                                }
                                            }}
                                        >
                                            Find in Pharmacy
                                        </Button>
                                    </Box>
                                </CardContent>
                            </PrescriptionCard>
                        </div>
                    ))
                ) : (
                    <Box sx={{ 
                        textAlign: 'center', 
                        p: 4,
                        backgroundColor: 'background.paper',
                        borderRadius: 2,
                        boxShadow: 1,
                        maxWidth: 600,
                        margin: '0 auto',
                        border: `1px solid ${theme.palette.primary.light}`
                    }}>
                        <Typography variant="h6" sx={{ mb: 2, color: 'primary.dark' }}>
                            No Prescriptions Found
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                            You don't have any prescriptions yet. Your prescriptions will appear here after consultation.
                        </Typography>
                        <Button 
                            variant="contained"
                            onClick={() => navigate('/User/hospital')}
                            sx={{
                                backgroundColor: 'primary.dark',
                                '&:hover': {
                                    backgroundColor: 'primary.main'
                                }
                            }}
                        >
                            Book a Consultation
                        </Button>
                    </Box>
                )}
            </Box>
        </ThemeProvider>
    );
};

export default ViewPrescription;