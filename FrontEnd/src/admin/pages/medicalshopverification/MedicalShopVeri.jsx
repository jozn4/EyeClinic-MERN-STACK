import React, { useEffect, useState } from 'react'
import { Avatar, Box, Button, Paper, Stack, Modal, IconButton } from '@mui/material';
import { Close } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import axios from 'axios'
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
const MedicalShopVeri = () => {

  const [open, setOpen] = useState(false);
      const [selectedImage, setSelectedImage] = useState(null);
    
      const handleOpen = (image) => {
        setSelectedImage(image);
        setOpen(true);
      };
    
      const handleClose = () => setOpen(false);

  const columns = [
    { field: 'id', headerName: 'ID', flex: 1 },
    {
      field: 'medicalshopName',
      headerName: 'Name',
      flex: 1,
      editable: true,
    },
    {
      field: 'medicalshopAddress',
      headerName: ' Address',
      flex: 1,
      editable: true,
    },
    {
      field: 'medicalshopContact',
      headerName: ' Contact',
      flex: 1,
      editable: true,
    },
    {
      field: 'medicalshopPhoto',
      headerName: ' Photo',
      flex: 1,
      editable: true,
      renderCell: (params) => {
        return (
          <>

            <Avatar src={params.row.medicalshopPhoto} 
            onClick={() => handleOpen(params.row.medicalshopPhoto)}
            style={{ cursor: 'pointer' }}  />
           

          </>
        );
      },
    },
    {
      field: 'medicalshopProof',
      headerName: ' Proof',
      flex: 1,
      editable: true,
      renderCell: (params) => {
        return (
          <>

            <Avatar src={params.row.medicalshopProof} 
            onClick={() => handleOpen(params.row.medicalshopProof)}
            style={{ cursor: 'pointer' }}  />
            {console.log(params.row?.medicalshopProof)}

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
            <Stack direction='row' gap='10px'>
              <Button type='submit'sx={{ backgroundColor: "green" }} variant="contained" className="Accept"
                onClick={() => handleFetchAccept(params.row._id)}>Accept
              </Button>

              <Button type='submit'sx={{ backgroundColor: "red" }}variant="contained" className="Accept"
                onClick={() => handleFetchReject(params.row._id)}>Reject

              </Button>
            </Stack>

          </>
        );
      },
    }
  ];

  const columnsa = [
    { field: 'id', headerName: 'ID', flex: 1 },
    {
      field: 'medicalshopName',
      headerName: ' Name',
      flex: 1,
      editable: true,
    },
    {
      field: 'medicalshopAddress',
      headerName: ' Address',
      flex: 1,
      editable: true,
    },
    {
      field: 'medicalshopContact',
      headerName: ' Contact',
      flex: 1,
      editable: true,
    },
    {
      field: 'medicalshopPhoto',
      headerName: ' Photo',
      flex: 1,
      editable: true,
      renderCell: (params) => {
        return (
          <>

            <Avatar src={params.row.medicalshopPhoto} 
            onClick={() => handleOpen(params.row.medicalshopPhoto)}
            style={{ cursor: 'pointer' }}  />
            

          </>
        );
      },
    },
    {
      field: 'medicalshopProof',
      headerName: 'Proof',
      flex: 1,
      editable: true,
      renderCell: (params) => {
        return (
          <>

            <Avatar src={params.row.medicalshopProof} 
            onClick={() => handleOpen(params.row.medicalshopProof)}
            style={{ cursor: 'pointer' }}  />
           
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
            <Stack direction='row' gap='10px'>
              <Button type='submit' sx={{ backgroundColor: "red" }} variant="contained" className="Accept"
                onClick={() => handleFetchReject(params.row._id)}>Reject

              </Button>
            </Stack>

          </>
        );
      },
    }
  ];

  const columnsb = [
    { field: 'id', headerName: 'ID', flex: 1 },
    {
      field: 'medicalshopName',
      headerName: ' Name',
      flex: 1,
      editable: true,
    },
    {
      field: 'medicalshopAddress',
      headerName: ' Address',
      flex: 1,
      editable: true,
    },
    {
      field: 'medicalshopContact',
      headerName: ' Contact',
      flex: 1,
      editable: true,
    },
    {
      field: 'medicalshopPhoto',
      headerName: 'Photo',
      flex: 1,
      editable: true,
      renderCell: (params) => {
        return (
          <>

            <Avatar src={params.row.medicalshopPhoto} 
            onClick={() => handleOpen(params.row.medicalshopPhoto)}
            style={{ cursor: 'pointer' }}  />
           

          </>
        );
      },
    },
    {
      field: 'medicalshopProof',
      headerName: 'Proof',
      flex: 1,
      editable: true,
      renderCell: (params) => {
        return (
          <>

            <Avatar src={params.row.medicalshopProof} 
            onClick={() => handleOpen(params.row.medicalshopProof)}
            style={{ cursor: 'pointer' }}  />
            {console.log(params.row?.medicalshopProof)}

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
            <Stack direction='row' gap='10px'>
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
    axios.put(`http://localhost:5000/MedicalshopAccept/${id}`)
      .then((res) => {
        console.log(res.data.medicalshop);
        toast.success("Medical Shop Accepted Successfully!");
        handleFetchAll();
        handleFetchAcceptedMedicalshop();
        handleFetchRejectedMedicalshop();
      })
      .catch(() => {
        toast.error("Error Accepting Medical Shop");
      });
};

  const handleFetchReject = (id) => {
    axios.put(`http://localhost:5000/MedicalshopReject/${id}`).then((res) => {
      console.log(res.data.medicalshop);
      toast.error("Medical Shop Rejected Successfully!");
      handleFetchAll()
      handleFetchAcceptedMedicalshop()
      handleFetchRejectedMedicalshop()
    })
    .catch(() => {
      toast.error("Error Rejecting Medical Shop");
    });
  };



  const [medicalshopDatas, setMedicalshopDatas] = useState([])
  const medicalshopDatasWithId = medicalshopDatas.map((row, index) => ({ ...row, id: index + 1 }));

  const handleFetchAll = () => {
    axios.get("http://localhost:5000/NewMedicalshop/").then((res) => {
      console.log(res.data.medicalshop);
      setMedicalshopDatas(res.data.medicalshop);

    })
  }

  const [acceptedmedicalshopDatas, setAcceptedMedicalshopDatas] = useState([])
  const acceptedmedicalshopDatasWithId = acceptedmedicalshopDatas.map((row, index) => ({ ...row, id: index + 1 }));

  const handleFetchAcceptedMedicalshop = () => {
    axios.get("http://localhost:5000/AcceptedMedicalshop/").then((res) => {
      console.log(res.data.medicalshop);
      setAcceptedMedicalshopDatas(res.data.medicalshop);

    })
  }

  const [rejectedmedicalshopDatas, setRejectedMedicalshopDatas] = useState([])
  const rejectedmedicalshopDatasWithId = rejectedmedicalshopDatas.map((row, index) => ({ ...row, id: index + 1 }));

  const handleFetchRejectedMedicalshop = () => {
    axios.get("http://localhost:5000/RejectedMedicalshop/").then((res) => {
      console.log(res.data.medicalshop);
      setRejectedMedicalshopDatas(res.data.medicalshop);

    })
  }

  useEffect(() => {
    handleFetchAll()
    handleFetchAcceptedMedicalshop()
    handleFetchRejectedMedicalshop()
  }, [])

  return (
    <Stack direction={'column'} gap={4}>
      <ToastContainer position="top-center" autoClose={3000} />
      <h1>Medical Shops Verification</h1>
      <Box sx={{ display: 'flex', justifyContent: 'center', alignContent: 'center', alignItems: 'center' }}>
        <Paper sx={{ hwight: 400, width: '95%', }}>
          <DataGrid
            rows={medicalshopDatasWithId}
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
            rows={acceptedmedicalshopDatasWithId}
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
            rows={rejectedmedicalshopDatasWithId}
            columns={columnsb}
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
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh', position: 'relative' }}>
                <IconButton sx={{ position: 'absolute', top: 20, right: 20, backgroundColor: 'white' }} onClick={handleClose}>
                  <Close />
                </IconButton>
                <img src={selectedImage} alt='Preview' style={{ maxWidth: '90%', maxHeight: '90%' }} />
              </Box>
            </Modal>
      </Stack>

  
  )
}


export default MedicalShopVeri