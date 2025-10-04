import { Box, Button, Card, FormControl, IconButton, InputAdornment, InputLabel, OutlinedInput } from '@mui/material'
import React from 'react'
import Styles from './ChangePassword.module.css'
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useState } from 'react';
import axios from 'axios'



const ChangePassword = () => {


  const [showPassword, setShowPassword] = React.useState(false);
  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };
  const handleMouseUpPassword = (event) => {
    event.preventDefault();
  };


  const [currentPass,setCurrentPass]=useState('');
  const [newPass,setNewPass]=useState('');
  const [rePass,setRePass]=useState('');

  


  const mid = sessionStorage.getItem("mid");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (newPass == rePass) {
      const data = {
        medicalshopPassword: currentPass,
        medicalshopNewPassword: newPass,
      };
      axios.put("http://localhost:5000/Medicalshopchangepassword/" + mid, data).then((res) => {
        console.log(res.data);
        setCurrentPass('');
        setNewPass('');
        setRePass('');
        alert('Password Changed successfully!');

      })
    }
    else {
      alert('Passwords do not match!');
    }

  }


  return (
    <Card className={Styles.wrapper}component={'form'} onSubmit={handleSubmit}>

      <h1>Change Password</h1>
      <Box className={Styles.inputbox}>
        <FormControl sx={{ m: 1, width: '25ch' }} variant="outlined" color='black'>
          <InputLabel htmlFor="currentpassword">Current Password</InputLabel>
          <OutlinedInput
            id="password"
            onChange={(e) => setCurrentPass(e.target.value)}
            value={currentPass}
            color='black'
            type={showPassword ? 'text' : 'password'}
            endAdornment={
              <InputAdornment position="end">
                <IconButton
                  aria-label={
                    showPassword ? 'hide the password' : 'display the password'
                  }
                  onClick={handleClickShowPassword}
                  onMouseDown={handleMouseDownPassword}
                  onMouseUp={handleMouseUpPassword}
                  edge="end"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            }
            label="Current Password"
          />
        </FormControl>
      </Box>
      <Box className={Styles.inputbox}>
        <FormControl sx={{ m: 1, width: '25ch' }} variant="outlined" color='black'>
          <InputLabel htmlFor="newpassword">New Password</InputLabel>
          <OutlinedInput
            id="newpassword"
            color='black'
            onChange={(e) => setNewPass(e.target.value)} 
            value={newPass}
            type={showPassword ? 'text' : 'password'}
            endAdornment={
              <InputAdornment position="end">
                <IconButton
                  aria-label={
                    showPassword ? 'hide the password' : 'display the password'
                  }
                  onClick={handleClickShowPassword}
                  onMouseDown={handleMouseDownPassword}
                  onMouseUp={handleMouseUpPassword}
                  edge="end"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            }
            label="New Password"
          />
        </FormControl>
      </Box>
      <Box className={Styles.inputbox}>
        <FormControl sx={{ m: 1, width: '25ch' }} variant="outlined" color='black'>
          <InputLabel htmlFor="repassword">Retype Password</InputLabel>
          <OutlinedInput
            id="repassword"
            color='black'
            onChange={(e) => setRePass(e.target.value)}
             value={rePass}
            type={showPassword ? 'text' : 'password'}
            endAdornment={
              <InputAdornment position="end">
                <IconButton
                  aria-label={
                    showPassword ? 'hide the password' : 'display the password'
                  }
                  onClick={handleClickShowPassword}
                  onMouseDown={handleMouseDownPassword}
                  onMouseUp={handleMouseUpPassword}
                  edge="end"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            }
            label="Retype Password"
          />
        </FormControl>
      </Box>
      <Box className={Styles.btnsub}>
        <Button type='submit' className={Styles.btn} sx={{ backgroundColor: '#22676c' }} variant="contained">Submit</Button>
      </Box>

    </Card>
  )
}

export default ChangePassword
