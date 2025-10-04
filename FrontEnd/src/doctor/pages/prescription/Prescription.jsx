import { Box, Button, Card, TextField } from '@mui/material';
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import Styles from './Prescription.module.css';
import axios from 'axios';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { styled } from '@mui/material/styles';

const Prescription = () => {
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

  const { id } = useParams();
  console.log(id);
  
  const notify = () => toast("Medicine added Successfully");
  const [medicine, setMedicine] = useState("");
  const [qty, setQty] = useState("");
  const [photo, setPhoto] = useState("");
  const [currentDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append("prescriptionMedicine", medicine);
    data.append("prescriptionQty", qty);
    data.append("appointmentId", id);
    data.append("prescriptionPhoto", photo);
    data.append("prescriptionDate", currentDate);

    axios.post("http://localhost:5000/Prescription/", data).then((res) => {
      console.log(res);
      notify();
    });



    axios.put(`http://localhost:5000/ChangeAppointmentStatus/${id}`).then((res)=>{
      console.log(res.data);
      
    })
   
  };

  return (
    <div className={Styles.container}>
      <Card component={'form'} onSubmit={handleSubmit} className={Styles.wrapper}>
        <ToastContainer position="top-right" autoClose={3000} transition={Bounce} />
        <h1 className={Styles.title}>Prescription</h1>
        <Box className={Styles.inputbox}>
          <TextField label="Medicine" variant="outlined" fullWidth onChange={(e) => setMedicine(e.target.value)} />
        </Box>
        <Box className={Styles.inputbox}>
          <TextField label="Quantity" variant="outlined" fullWidth onChange={(e) => setQty(e.target.value)} />
        </Box>
        <Box className={Styles.inputbox}>
          <Button className={Styles.uploadBtn} component="label" variant="contained" startIcon={<CloudUploadIcon />}>Upload Photo
            <VisuallyHiddenInput type="file" onChange={(event) => setPhoto(event.target.files[0])} />
          </Button>
        </Box>
        <Box className={Styles.inputbox}>
          <TextField label="Date" variant="outlined" value={currentDate} disabled fullWidth />
        </Box>
        <Box className={Styles.btnsub}>
          <Button type="submit" className={Styles.btn} variant="contained">Submit</Button>
        </Box>
      </Card>
    </div>
  );
};

export default Prescription;