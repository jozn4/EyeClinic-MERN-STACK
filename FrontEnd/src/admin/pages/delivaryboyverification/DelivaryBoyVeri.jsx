import React, { useEffect, useState } from 'react';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import axios from 'axios';
import { ToastContainer, toast, Bounce } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const DelivaryBoyVeri = () => {
  const [delivaryboyDatas, setDelivaryBoyDatas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const columns = [
    { field: 'id', headerName: 'ID', flex: 0.5 },
    {
      field: 'delivaryboyName',
      headerName: 'Delivery Boy Name',
      flex: 1,
      editable: true,
    },
    {
      field: 'delivaryboyContact',
      headerName: 'Delivery Boy Contact',
      flex: 1,
      editable: true,
    },
    {
      field: 'delivaryboyAddress',
      headerName: 'Delivery Boy Address ',
      flex: 1,
      editable: true,
    },
    {
      field: 'delivaryboyPhoto',
      headerName: 'Delivery Boy Photo',
      flex: 1,
      editable: true,
      renderCell: (params) => (
        <img
          src={params.value || 'placeholder.jpg'}
          alt="Delivery Boy"
          style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: '4px' }}
        />
      ),
    },
    {
      field: 'action',
      headerName: 'Action',
      flex: 1,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          {params.row.delivaryboyStatus === 'accepted' ? (
            <Button
              type="submit"
              sx={{ backgroundColor: '#f44336' }}
              variant="contained"
              className="Reject"
              onClick={() => handleReject(params.row._id)}
            >
              Reject
            </Button>
          ) : params.row.delivaryboyStatus === 'rejected' ? (
            <Button
              type="submit"
              sx={{ backgroundColor: '#4caf50' }}
              variant="contained"
              className="Accept"
              onClick={() => handleAccept(params.row._id)}
            >
              Accept
            </Button>
          ) : (
            <>
              <Button
                type="submit"
                sx={{ backgroundColor: '#4caf50' }}
                variant="contained"
                className="Accept"
                onClick={() => handleAccept(params.row._id)}
              >
                Accept
              </Button>
              <Button
                type="submit"
                sx={{ backgroundColor: '#f44336' }}
                variant="contained"
                className="Reject"
                onClick={() => handleReject(params.row._id)}
              >
                Reject
              </Button>
            </>
          )}
        </Box>
      ),
    },
  ];

  const delivaryboyDatasWithId = delivaryboyDatas.map((row, index) => ({
    ...row,
    id: index + 1,
  }));

  const notify = (message, type = 'error') => {
    toast(message, {
      type,
      position: 'top-right',
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: 'light',
      transition: Bounce,
    });
  };

  const handleFetchAll = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/Delivaryboy/');
      console.log('Delivery Boy Response:', res.data);
      setDelivaryBoyDatas(res.data.delivaryboy || []);
    } catch (err) {
      console.error('Error fetching delivery boys:', err);
      setError('Failed to fetch delivery boys');
      notify('Failed to fetch delivery boys');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id) => {
    try {
      await axios.patch(`http://localhost:5000/Delivaryboy/${id}/accept`);
      notify('Delivery boy accepted successfully', 'success');
      handleFetchAll(); // Refresh the list
    } catch (err) {
      console.error('Error accepting delivery boy:', err);
      notify('Failed to accept delivery boy');
    }
  };

  const handleReject = async (id) => {
    try {
      await axios.patch(`http://localhost:5000/Delivaryboy/${id}/reject`);
      notify('Delivery boy rejected successfully', 'success');
      handleFetchAll(); // Refresh the list
    } catch (err) {
      console.error('Error rejecting delivery boy:', err);
      notify('Failed to reject delivery boy');
    }
  };

  useEffect(() => {
    handleFetchAll();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <Typography variant="error">
          {error}
        </Typography>
      </Box>
    );
  }

  return (
    <Stack direction="column" gap={4}>
      <ToastContainer />
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Paper sx={{ height: 400, width: '80%' }}>
          <DataGrid
            rows={delivaryboyDatasWithId}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 5,
                },
              },
            }}
            pageSizeOptions={[5, 10, 25]}
            disableRowSelectionOnClick
            sx={{
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: '#f5f5f5',
              },
              '& .MuiDataGrid-cell': {
                borderBottom: '1px solid #e0e0e0',
              },
            }}
          />
        </Paper>
      </Box>
    </Stack>
  );
};

export default DelivaryBoyVeri;