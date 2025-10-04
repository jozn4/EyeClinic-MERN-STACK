import { Avatar, Box, Button, Card, Typography, Grid, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';



const ViewMedicalShops = () => {

  const navigate = useNavigate();



  const [medicalshops, setMedicalshops] = useState([]);


  const handleFetchAll = () => {
    axios.get("http://localhost:5000/Medicalshop/").then((res) => {
      setMedicalshops(res.data.medicalshop);
    });
  };


  useEffect(() => {
    handleFetchAll();
    handleFetchDistrict()
  }, []);


  const [placeDatas, setPlaceDatas] = useState([])
  const [distractDatas, setDistrictDatas] = useState([])
  const [districtid, setDistrictId] = useState("")
  const [placeid, setPlaceId] = useState("")

  const handleFetchPlace = (id) => {

    setDistrictId(id)
    axios.get(`http://localhost:5000/PlaceFilter/${id}`).then((res) => {
      console.log(res.data.place);
      const allPlace = res.data.place

      setPlaceDatas(allPlace)

    })
  }

  const handleFetchDistrict = () => {
    axios.get("http://localhost:5000/District/").then((res) => {
      console.log(res.data.district);
      const allDistrict = res.data.district

      setDistrictDatas(allDistrict)

    })
  }


  const setAddprescription = (id) => {
    navigate(`/User/uploadprescription/${id}`);
  };

  return (
    <Box sx={{ p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', bgcolor: '#eef2f3', minHeight: '100vh' }}>
       
      <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 3, color: 'rgb(134, 117, 2)' }}>
        Available Medical Shops
      </Typography>
      {/* <Box sx={{ width: '66%', paddingInlineStart: '83px', mb: 4, paddingLeft: '50%' }}>
        <FormControl sx={{ width: '250px' }}>
          <InputLabel id="districtid" color='black'>District</InputLabel>
          <Select
            labelId="placeid"
            id="districtid"
            value={districtid}
            label="district"
            color='black'
            onChange={(e) => handleFetchPlace(e.target.value)}
          >
            {
              distractDatas && distractDatas.map((row, index) => (
                <MenuItem key={index} value={row._id}>{row.districtName}</MenuItem>

              ))
            }

          </Select>
        </FormControl>
      </Box>
      <Box sx={{ width: '66%', paddingInlineStart: '83px', mb: 4, paddingLeft: '50%' }}>
        <FormControl sx={{ width: '250px' }}>
          <InputLabel id="placeid" color='black'>Place</InputLabel>
          <Select
            labelId="placeid"
            id="placeid"
            value={placeid}
            label="place"
            color='black'
            onChange={(e) => setPlaceId(e.target.value)}
          >
            {
              placeDatas && placeDatas.map((row, index) => (
                <MenuItem key={index} value={row._id}>{row.placeName}</MenuItem>

              ))
            }

          </Select>
        </FormControl>
      </Box> */}
      <Grid container spacing={4} justifyContent="center" maxWidth="1200px">
        {medicalshops.map((item, key) => (
          <Grid item key={key} xs={12} sm={6} md={4} lg={3}>
            <Card
              sx={{
                p: 3,
                textAlign: 'center',
                boxShadow: 5,
                borderRadius: 3,
                transition: '0.3s',
                '&:hover': { boxShadow: 8, transform: 'scale(1.05)' },
                backgroundColor: 'white',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <Avatar src={item.medicalshopPhoto} sx={{ width: 110, height: 110, mb: 2, border: '3px solid #3f51b5' }} />
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#2c387e' }}>{item.medicalshopName}</Typography>
              <Typography variant="body2" color="textSecondary" sx={{ mt: 1, textAlign: 'center' }}>{item.medicalshopAddress}</Typography>
              <Typography variant="body2" sx={{ color: '#16a085', fontWeight: 'bold' }}>{item.medicalshopContact}</Typography>
              <Typography variant="body2" sx={{ color: '#2980b9', fontWeight: 'bold', mb: 2 }}>{item.medicalshopEmail}</Typography>
              <Button
                             variant="contained"
                             color="primary"
                             sx={{ mt: 2, borderRadius: 2, fontWeight: 'bold', boxShadow: 2 }}
                             onClick={() => setAddprescription(item._id)}
                           >
                             Add Prescription
                           </Button>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default ViewMedicalShops;