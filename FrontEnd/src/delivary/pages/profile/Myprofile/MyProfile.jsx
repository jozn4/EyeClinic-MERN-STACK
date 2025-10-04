import { Avatar, Box, Button, Card, Modal, TextField, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import Styles from './MyProfile.module.css';
import axios from 'axios';

const MyProfile = () => {
  const hid = sessionStorage.getItem('dbid');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [photo, setPhoto] = useState('');
  const [contact, setContact] = useState('');
  const [open, setOpen] = useState(false); // Modal state
  const [originalData, setOriginalData] = useState({}); // Store initial data

  // Fetch Hospital Data
  const handleFetchOne = () => {
    axios.get(`http://localhost:5000/deliveryBoypro/${hid}`).then((res) => {
      
      const { delivaryboyName,delivaryboyEmail, delivaryboyAddress, delivaryboyPhoto, delivaryboyContact } = res.data.delivery;
      const fetchedData = {
        delivaryboyName,
        delivaryboyEmail,
        delivaryboyAddress,
        delivaryboyPhoto,
        delivaryboyContact,
      };
      console.log(res.data)

      setName(delivaryboyName);
      setAddress(delivaryboyAddress);
      setPhoto(delivaryboyPhoto);
      setContact(delivaryboyContact);
      setOriginalData(fetchedData); // Save original data for comparison
    });
  };

  useEffect(() => {
    handleFetchOne();
  }, []);

  // Handle Profile Update
  const handleUpdate = () => {
    axios.put(`http://localhost:5000/DeliveryEdit/${hid}`, {
      delivaryboyName: name,
      delivaryboyAddress: address,
      // delivaryboyPhoto: photo,
        delivaryboyContact: contact,
      })
      .then(() => {
        alert('Profile updated successfully!');
        handleFetchOne(); // Refresh data
        setOpen(false); // Close modal
      })
      .catch((err) => console.log(err));
  };

  // Check if any changes were made
  const isChanged =
    name !== originalData.hospitalName ||
    address !== originalData.hospitalAddress ||
    photo !== originalData.hospitalPhoto ||
    contact !== originalData.hospitalContact;

  return (
    <div>
      <Card className={Styles.card}>
        <Box className={Styles.box}>
          <Avatar src={photo} className={Styles.avatar} />
          <Typography className={Styles.text}>{name}</Typography>
          <Typography className={Styles.text}>{address}</Typography>
          <Typography className={Styles.contact}>{contact}</Typography>
          <Button variant="contained" color="primary" onClick={() => setOpen(true)}>
            Edit Profile
          </Button>
        </Box>
      </Card>

      {/* Modal for Editing Profile */}
      <Modal open={open} onClose={() => setOpen(false)}>
        <Box className={Styles.modal}>
          <Typography variant="h6">Edit Profile</Typography>
          <TextField
            fullWidth
            label="Hospital Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Contact"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            margin="normal"
          />
          {/* <TextField
            fullWidth
            label="Photo URL"
            value={photo}
            onChange={(e) => setPhoto(e.target.value)}
            margin="normal"
          /> */}
          <Button
            variant="contained"
            color="primary"
            onClick={handleUpdate}
            disabled={!isChanged} // Disable button if no changes
            sx={{ marginTop: 2 }}
          >
            Save Changes
          </Button>
        </Box>
      </Modal>
    </div>
  );
};

export default MyProfile;
