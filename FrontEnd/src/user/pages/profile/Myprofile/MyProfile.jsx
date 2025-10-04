import React, { useEffect, useState } from 'react';
import { Avatar, Box, Button, Card, IconButton, Modal, TextField, Typography } from '@mui/material';
import axios from 'axios';
import Styles from './MyProfile.module.css';

const MyProfile = () => {
  const uid = sessionStorage.getItem('uid');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [photo, setPhoto] = useState('');
  const [contact, setContact] = useState('');
  const [openEdit, setOpenEdit] = useState(false); // Modal state for editing profile
  const [openPhoto, setOpenPhoto] = useState(false); // Modal state for viewing photo
  const [originalData, setOriginalData] = useState({});

  // Fetch Hospital Data
  const handleFetchOne = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/User/${uid}`);
      const { userName, userAddress, userPhoto, userContact } = res.data.user;

      const fetchedData = {
        userName,
        userAddress,
        userPhoto,
        userContact,
      };

      setName(userName);
      setAddress(userAddress);
      setPhoto(userPhoto);
      setContact(userContact);
      setOriginalData(fetchedData); // Save original data for comparison
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  useEffect(() => {
    handleFetchOne();
  }, []);

  // Handle Profile Update
  const handleUpdate = async () => {
    try {
      await axios.put(`http://localhost:5000/UserEdit/${uid}`, {
        userName: name,
        userAddress: address,
        userPhoto: photo,
        userContact: contact,
      });

      alert('Profile updated successfully!');
      handleFetchOne(); // Refresh data
      setOpenEdit(false); // Close modal
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  // Check if any changes were made
  const isChanged =
    name !== originalData.userName ||
    address !== originalData.userAddress ||
    photo !== originalData.userPhoto ||
    contact !== originalData.userContact;

  return (
    <div>
      
      <Card sx={{ p: 3, boxShadow: 3, borderRadius: 2 }} className={Styles.card}>
      <h1>My Profile</h1>
        <Box className={Styles.box}>
          {/* Clickable Avatar to Open Image Modal */}
          <Avatar
            src={photo}
            className={Styles.avatar}
            sx={{ cursor: 'pointer', width: 100, height: 100 }}
            onClick={() => setOpenPhoto(true)}
          />

          <Typography className={Styles.text}>{name}</Typography>
          <Typography className={Styles.text}>{address}</Typography>
          <Typography className={Styles.contact}>{contact}</Typography>

          {/* Button to Open Edit Profile Modal */}
          <Button className={Styles.btn} variant="contained" sx={{backgroundColor:'rgb(134, 117, 2)'}} onClick={() => setOpenEdit(true)}>
            Edit Profile
          </Button>
        </Box>
      </Card>

      {/* Modal for Editing Profile */}
      <Modal open={openEdit} onClose={() => setOpenEdit(false)}>
        <Box className={Styles.modal}>
          <Typography variant="h6">Edit Profile</Typography>
          <TextField
            fullWidth
            label=" Name"
            color='black'
            value={name}
            onChange={(e) => setName(e.target.value)}
            margin="normal"
          />
          <TextField
            fullWidth
            label="Address"
            color='black'
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            margin="normal"
          />
          <TextField
            fullWidth
            color='black'
            label="Contact"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            margin="normal"
          />
          
          <Button
            variant="contained"
           
            onClick={handleUpdate}
            disabled={!isChanged} // Disable button if no changes
            sx={{ marginTop: 2,backgroundColor:'rgb(134, 117, 2)' }}
          >
            Save Changes
          </Button>
        </Box>
      </Modal>

      {/* Modal for Viewing Profile Picture */}
      <Modal open={openPhoto} onClose={() => setOpenPhoto(false)}>
        <Box className={Styles.imageModal}>
          <IconButton
            sx={{ position: "absolute", top: 10, right: 10, backgroundColor: "white" }}
            onClick={() => setOpenPhoto(false)}
          >
            ✕
          </IconButton>
          <img src={photo} alt="Profile" className={Styles.fullImage} />
        </Box>
      </Modal>
    </div>
  );
};

export default MyProfile;
