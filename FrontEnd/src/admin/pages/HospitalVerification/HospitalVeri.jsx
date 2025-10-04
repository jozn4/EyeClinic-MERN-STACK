
import React, { useEffect, useState } from 'react'
import { Avatar, Box, Button, Paper, Stack, Modal, IconButton } from '@mui/material';
import { Close } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import axios from 'axios'
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const HospitalVeri = () => {

  const [open, setOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
  
    const handleOpen = (image) => {
      setSelectedImage(image);
      setOpen(true);
    };
  
    const handleClose = () => setOpen(false);

  const columns = [
    { field: 'id', headerName: 'ID', flex: 1},
    {
      field: 'hospitalName',
      headerName: 'Hospital Name',
      flex: 1,
      editable: true,
    },
    {
      field: 'hospitalAddress',
      headerName: 'Hospital Address',
      flex: 1,
      editable: true,
    },
    {
      field: 'hospitalContact',
      headerName: 'Hospital Contact',
      flex: 1,
      editable: true,
    },
    {
      field: 'hospitalPhoto',
      headerName: 'Hospital Photo',
      flex: 1,
      editable: true,
      renderCell: (params) => {
        return (
          <>
          
            <Avatar src={params.row.hospitalPhoto} onClick={() => handleOpen(params.row.hospitalPhoto)}
          style={{ cursor: 'pointer' }} />
          {/* {  console.log(params.row?.hospitalProof)} */}
            
          </>
        );
      },
    },
    {
      field: 'hospitalProof',
      headerName: 'Hospital Proof',
      flex: 1,
      editable: true,
      renderCell: (params) => {
        return (
          <>
          
            <Avatar src={params.row.hospitalProof} 
            onClick={() => handleOpen(params.row.hospitalProof)}
          style={{ cursor: 'pointer' }} />
          {  console.log(params.row?.hospitalProof)}
            
          </>
        );
      },
      
    },
    {
      field: 'action',
      headerName: "Action",
      flex: 1,

      renderCell: (params) => {
        return (
          <>
          <Stack direction='row' gap='10px' paddingTop='8px'>
            <Button type='submit' sx={{ backgroundColor: "green" }} variant="contained" className="Accept"
            onClick={() => handleFetchAccept(params.row._id)}>Accept
            </Button>

            <Button type='submit' sx={{ backgroundColor: "red" }} variant="contained" className="Accept"
            onClick={() => handleFetchReject(params.row._id)}>Reject
            
            </Button>
            </Stack>
            
          </>
        );
      },
    }
  ];

// accepted 
  const columnsa = [
    { field: 'id', headerName: 'ID', flex: 1},
    {
      field: 'hospitalName',
      headerName: 'Hospital Name',
      flex: 1,
      editable: true,
    },
    {
      field: 'hospitalAddress',
      headerName: 'Hospital Address',
      flex: 1,
      editable: true,
    },
    {
      field: 'hospitalContact',
      headerName: 'Hospital Contact',
      flex: 1,
      editable: true,
    },
    {
      field: 'hospitalPhoto',
      headerName: 'Hospital Photo',
      flex: 1,
      editable: true,
      renderCell: (params) => {
        return (
          <>
          
            <Avatar src={params.row.hospitalPhoto} 
            onClick={() => handleOpen(params.row.hospitalPhoto)}
            style={{ cursor: 'pointer' }} />
          {/* {  console.log(params.row?.hospitalProof)} */}
            
          </>
        );
      },
    },
    {
      field: 'hospitalProof',
      headerName: 'Hospital Proof',
      flex: 1,
      editable: true,
      renderCell: (params) => {
        return (
          <>
          
            <Avatar src={params.row.hospitalProof} 
            onClick={() => handleOpen(params.row.hospitalProof)}
            style={{ cursor: 'pointer' }} />
          {  console.log(params.row?.hospitalProof)}
            
          </>
        );
      },
      
    },
    {
      field: 'action',
      headerName: "Action",
      flex: 1,

      renderCell: (params) => {
        return (
          <>
          <Stack direction='row' gap='10px' paddingTop='8px'>
            <Button type='submit' sx={{ backgroundColor: "red" }} variant="contained" className="Accept"
            onClick={() => handleFetchReject(params.row._id)}>Reject
            
            </Button>
            </Stack>
            
          </>
        );
      },
    }
  ];

// rejected
const columnsr = [
  { field: 'id', headerName: 'ID', flex: 1},
  {
    field: 'hospitalName',
    headerName: 'Hospital Name',
    flex: 1,
    editable: true,
  },
  {
    field: 'hospitalAddress',
    headerName: 'Hospital Address',
    flex: 1,
    editable: true,
  },
  {
    field: 'hospitalContact',
    headerName: 'Hospital Contact',
    flex: 1,
    editable: true,
  },
  {
    field: 'hospitalPhoto',
    headerName: 'Hospital Photo',
    flex: 1,
    editable: true,
    renderCell: (params) => {
      return (
        <>
        
          <Avatar src={params.row.hospitalPhoto} 
          onClick={() => handleOpen(params.row.hospitalPhoto)}
          style={{ cursor: 'pointer' }} 
          />
        {/* {  console.log(params.row?.hospitalProof)} */}
          
        </>
      );
    },
  },
  {
    field: 'hospitalProof',
    headerName: 'Hospital Proof',
    flex: 1,
    editable: true,
    renderCell: (params) => {
      return (
        <>
        
          <Avatar src={params.row.hospitalProof} 
          onClick={() => handleOpen(params.row.hospitalProof)}
          style={{ cursor: 'pointer' }} />
          
        {  console.log(params.row?.hospitalProof)}
          
        </>
      );
    },
    
  },
  {
    field: 'action',
    headerName: "Action",
    flex: 1,

    renderCell: (params) => {
      return (
        <>
        <Stack direction='row' gap='10px' paddingTop='8px'>
          <Button type='submit' sx={{ backgroundColor: "green" }} variant="contained" className="Accept"
          onClick={() => handleFetchAccept(params.row._id)}>Accept
          </Button>
          </Stack>
          
        </>
      );
    },
  }
];


  const handleFetchAccept = (id) => {
    axios.put(`http://localhost:5000/HospitalAccept/${id}`).then((res) => {
      console.log(res.data.hospital);
       toast.success(" hospital  Accepted Successfully!");
      handleFetchAll()
      handleFetchAcceptedHospital()
      handleFetchRejectedHospital()
    })
     .catch(() => {
            toast.error("Error Accepting Hospital");
          });
  };

  const handleFetchReject = (id) => {
    axios.put(`http://localhost:5000/HospitalReject/${id}`).then((res) => {
      console.log(res.data.hospital);
      toast.error("Hospital Rejected Successfully!", { 
       
      });
      handleFetchAll();
      handleFetchAcceptedHospital();
      handleFetchRejectedHospital();
    })
    .catch(() => {
      toast.error("Error Rejecting Hospital", {
       
      });
    });
};
const [hospitalDatas, setHospitalDatas] = useState([])
const hospitalDatasWithId = hospitalDatas.map((row, index) => ({ ...row, id: index + 1 }));

const handleFetchAll = () => {
    axios.get("http://localhost:5000/NewHospital/").then((res) => {
      console.log(res.data.hospital);
      setHospitalDatas(res.data.hospital);

    })
  }
  


const [acceptedhospitalDatas, setAcceptedHospitalDatas] = useState([])
const acceptedhospitalDatasWithId = acceptedhospitalDatas.map((row, index) => ({ ...row, id: index + 1 }));

const handleFetchAcceptedHospital = () => {
    axios.get("http://localhost:5000/AcceptedHospital/").then((res) => {
      console.log(res.data.hospital);
      setAcceptedHospitalDatas(res.data.hospital);

    })
  }

const [rejectedhospitalDatas, setRejectedHospitalDatas] = useState([])
const rejectedhospitalDatasWithId = rejectedhospitalDatas.map((row, index) => ({ ...row, id: index + 1 }));

const handleFetchRejectedHospital = () => {
    axios.get("http://localhost:5000/RejectedHospital/").then((res) => {
      console.log(res.data.hospital);
      setRejectedHospitalDatas(res.data.hospital);

    })
  }
  
    useEffect(() => {
      handleFetchAll()
      handleFetchAcceptedHospital()
      handleFetchRejectedHospital()
    }, [])


  return (
    <Stack direction={'column'} gap={3}>
       <ToastContainer position="top-center" autoClose={3000} />
      <h1>Hospital Verifications</h1>
    <Box sx={{ display: 'flex', justifyContent: 'center', alignContent: 'center', alignItems: 'center' }}>
        <Paper sx={{ hwight: 400, width: '95%', }}>
          <DataGrid
            rows={hospitalDatasWithId}
            columns={columns}
            sx={{ '& .MuiDataGrid-columnHeaders': { fontSize:'large', fontWeight:'700px'}}}

            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 5,
                },
              },
            }}
            pageSizeOptions={[5]}
            disableRowSelectionOnClick
          />
        </Paper>
      </Box>

      
<h2>Accepted List</h2>
      <Box sx={{ display: 'flex', justifyContent: 'center', alignContent: 'center', alignItems: 'center' }}>
        <Paper sx={{ hwight: 400, width: '95%', }}>
          <DataGrid
            rows={acceptedhospitalDatasWithId}
            columns={columnsa}
            sx={{ '& .MuiDataGrid-columnHeaders': { fontSize:'large', fontWeight:'700px'}}}
            
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 5,
                },
              },
            }}
            pageSizeOptions={[5]}
            disableRowSelectionOnClick
          />
        </Paper>
      </Box>

     
<h2 >Rejected List</h2>
      <Box sx={{ display: 'flex', justifyContent: 'center', alignContent: 'center', alignItems: 'center' }}>
        <Paper sx={{ hwight: 400, width: '95%', }}>
          <DataGrid
            rows={rejectedhospitalDatasWithId}
            columns={columnsr}
            sx={{ '& .MuiDataGrid-columnHeaders': { fontSize:'large', fontWeight:'700px'}}}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 5,
                },
              },
            }}
            pageSizeOptions={[5]}
            disableRowSelectionOnClick
          />
        </Paper>
      </Box>
      <Modal open={open} onClose={handleClose}>
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', position: 'relative' }}>
                <IconButton sx={{ position: 'absolute', top: 20, right: 20, backgroundColor: 'white' }} onClick={handleClose}>
                  <Close />
                </IconButton>
                <img src={selectedImage} alt='Preview' style={{ maxWidth: '90%', maxHeight: '90%' }} />
              </Box>
            </Modal>
      </Stack>

      
  )
}

export default HospitalVeri