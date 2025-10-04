import {  Person2Outlined, Visibility, VisibilityOff } from '@mui/icons-material'
import { Box, Card, FormControl, IconButton, InputAdornment, InputLabel, OutlinedInput } from '@mui/material'
import React from 'react'
import Styles from './Login.module.css'

const LoginPage = () => {


    const [showPassword, setShowPassword] = React.useState(false);

    const handleClickShowPassword = () => setShowPassword((show) => !show);
  
    const handleMouseDownPassword = (event) => {
      event.preventDefault();
    };
  
    const handleMouseUpPassword = (event) => {
      event.preventDefault();
    };


  return (
    <Card className={Styles.wrapper}>
        <Box className={Styles.inputbox}>
        <FormControl sx={{ m: 1, width: '25ch' }} variant="outlined">
          <InputLabel >UserName</InputLabel>
          <OutlinedInput
            id="username"
            type='text'
            endAdornment={
              <InputAdornment position="end">
                <Person2Outlined/>
              </InputAdornment>
            }
            label="Password"
          />
        </FormControl>
        </Box>
        <Box className={Styles.inputbox}>
        <FormControl sx={{ m: 1, width: '25ch' }} variant="outlined">
          <InputLabel htmlFor="outlined-adornment-password">Password</InputLabel>
          <OutlinedInput
            id="outlined-adornment-password"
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
            label="Password"
          />
        </FormControl>
        </Box>
    </Card>
  )
}

export default LoginPage