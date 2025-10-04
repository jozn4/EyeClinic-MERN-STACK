import React, { useEffect, useState } from 'react';
import { 
  Box, 
  Button, 
  Card, 
  Paper, 
  Stack, 
  TextField, 
  Typography, 
  IconButton 
} from '@mui/material';
import axios from 'axios';
import { DataGrid } from '@mui/x-data-grid';
import { 
  Delete as DeleteIcon, 
  Edit as EditIcon,
  Add as AddIcon,
  Cancel as CancelIcon 
} from '@mui/icons-material';
import { 
  Bounce, 
  ToastContainer, 
  toast 
} from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { 
  motion, 
  AnimatePresence 
} from 'framer-motion';
import { 
  Slide, 
  Fade, 
  Grow 
} from '@mui/material';

const Department = () => {
  // Enhanced Toast Notifications
  const notify = () => toast.success("Department Added Successfully", {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "colored",
  });
  
  const notifyup = () => toast.success("Department Updated Successfully", {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "colored",
  });
  
  const notifydel = () => toast.error("Department Deleted Successfully", {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "colored",
  });

  const columns = [
    { 
      field: 'id', 
      headerName: 'ID', 
      flex: 0.5,
      headerAlign: 'center',
      align: 'center'
    },
    {
      field: 'departmentName',
      headerName: 'Department Name',
      flex: 1,
      editable: true,
      headerAlign: 'center'
    },
    {
      field: 'action',
      headerName: "Actions",
      flex: 0.5,
      headerAlign: 'center',
      align: 'center',
      renderCell: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <IconButton 
              color="error" 
              onClick={() => handleDelete(params.row._id)}
              aria-label="delete"
            >
              <DeleteIcon />
            </IconButton>
          </motion.div>
          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
            <IconButton 
              color="primary" 
              onClick={() => handleFetchOne(params.row._id)}
              aria-label="edit"
            >
              <EditIcon />
            </IconButton>
          </motion.div>
        </Box>
      ),
    }
  ];

  const [department, setDepartment] = useState("");
  const [departmentId, setDepartmentId] = useState(null);
  const [show, setShow] = useState(false);
  const [departmentDatas, setDepartmentDatas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const departmentDatasWithId = departmentDatas.map((row, index) => ({ 
    ...row, 
    id: index + 1 
  }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = {
      departmentName: department,
    };

    if (departmentId) {
      axios.put(`http://localhost:5000/DepartmentPut/${departmentId}`, data)
        .then(() => {
          handleFetchAll();
          setDepartment("");
          setDepartmentId(null);
          notifyup();
        })
        .catch(error => {
          console.error("Error updating department:", error);
        });
    } else {
      axios.post("http://localhost:5000/Department/", data)
        .then(() => {
          handleFetchAll();
          setDepartment("");
          notify();
        })
        .catch(error => {
          console.error("Error adding department:", error);
        });
    }
  };

  const handleFetchAll = () => {
    setIsLoading(true);
    axios.get("http://localhost:5000/Department/")
      .then((res) => {
        setDepartmentDatas(res.data.department);
        setIsLoading(false);
      })
      .catch(error => {
        console.error("Error fetching departments:", error);
        setIsLoading(false);
      });
  };

  const handleFetchOne = (id) => {
    axios.get(`http://localhost:5000/Department/${id}`)
      .then((res) => {
        const { _id, departmentName } = res.data.department;
        setDepartmentId(_id);
        setDepartment(departmentName);
        setShow(true);
      })
      .catch(error => {
        console.error("Error fetching department:", error);
      });
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this department?")) {
      axios.delete(`http://localhost:5000/Department/${id}`)
        .then(() => {
          handleFetchAll();
          notifydel();
        })
        .catch(error => {
          console.error("Error deleting department:", error);
        });
    }
  };

  const handleShow = () => {
    setShow(!show);
    if (show) {
      setDepartment("");
      setDepartmentId(null);
    }
  };

  useEffect(() => {
    handleFetchAll();
  }, []);

  return (
    <Fade in={true} timeout={800}>
      <Box sx={{ 
        p: 4, 
        maxWidth: '900px', 
        margin: 'auto',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)',
        minHeight: '100vh'
      }}>
        <ToastContainer 
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
          transition={Bounce}
        />
        
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          mb: 4 
        }}>
          <Typography 
            variant="h4" 
            fontWeight="bold" 
            sx={{
              color: 'primary.main',
              textShadow: '1px 1px 2px rgba(0,0,0,0.1)',
              position: 'relative',
              '&::after': {
                content: '""',
                position: 'absolute',
                bottom: -8,
                left: 0,
                width: '100px',
                height: '4px',
                background: 'linear-gradient(90deg, #6a11cb 0%, #2575fc 100%)',
                borderRadius: '2px'
              }
            }}
          >
            Department Management
          </Typography>
          
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button 
              onClick={handleShow} 
              variant="contained" 
              startIcon={show ? <CancelIcon /> : <AddIcon />}
              sx={{ 
                background: show ? 'linear-gradient(90deg, #ff416c 0%, #ff4b2b 100%)' : 'linear-gradient(90deg, #6a11cb 0%, #2575fc 100%)',
                color: 'white',
                fontWeight: 'bold',
                padding: '10px 24px',
                borderRadius: '8px',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                minWidth: '160px'
              }}
            >
              {show ? "Cancel" : "Add Department"}
            </Button>
          </motion.div>
        </Box>

        <AnimatePresence>
          {show && (
            <Grow in={show} timeout={500}>
              <Card 
                component="form" 
                onSubmit={handleSubmit} 
                sx={{ 
                  p: 3, 
                  mb: 4,
                  boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
                  borderRadius: 3,
                  background: 'rgba(255, 255, 255, 0.8)',
                  backdropFilter: 'blur(4px)',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.25)'
                  }
                }}
              >
                <Typography variant="h6" fontWeight="bold" mb={2}>
                  {departmentId ? "Update Department" : "Create New Department"}
                </Typography>
                
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: 'center' }}>
                  <TextField 
                    fullWidth 
                    size="medium" 
                    value={department} 
                    onChange={(e) => setDepartment(e.target.value)} 
                    label="Department Name" 
                    variant="outlined" 
                    required
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': {
                          borderColor: 'rgba(0, 0, 0, 0.23)',
                        },
                        '&:hover fieldset': {
                          borderColor: 'primary.main',
                        }
                      }
                    }}
                  />
                  
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button 
                      type="submit" 
                      variant="contained" 
                      sx={{ 
                        background: 'linear-gradient(90deg, #6a11cb 0%, #2575fc 100%)',
                        color: 'white',
                        fontWeight: 'bold',
                        padding: '10px 24px',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                        minWidth: '120px',
                        height: '56px',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {departmentId ? "Update" : "Create"}
                    </Button>
                  </motion.div>
                </Stack>
              </Card>
            </Grow>
          )}
        </AnimatePresence>

        <Slide direction="up" in={true} timeout={1200}>
          <Paper sx={{ 
            width: '100%', 
            overflow: 'hidden', 
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
            borderRadius: 3,
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(4px)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.25)'
            }
          }}>
            <DataGrid
              rows={departmentDatasWithId}
              columns={columns}
              autoHeight
              loading={isLoading}
              sx={{
                '& .MuiDataGrid-columnHeaders': { 
                  background: 'linear-gradient(90deg, #6a11cb 0%, #2575fc 100%)',
                  color: 'white',
                  fontSize: '1rem',
                  borderTopLeftRadius: '12px',
                  borderTopRightRadius: '12px',
                },
                '& .MuiDataGrid-cell': {
                  borderBottom: '1px solid rgba(224, 224, 224, 0.5)',
                },
                '& .MuiDataGrid-footerContainer': { 
                  backgroundColor: 'rgba(0, 0, 0, 0.03)',
                  borderBottomLeftRadius: '12px',
                  borderBottomRightRadius: '12px',
                },
                '& .MuiDataGrid-row': {
                  '&:hover': {
                    backgroundColor: 'rgba(106, 17, 203, 0.08)',
                  },
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(106, 17, 203, 0.12)',
                    '&:hover': {
                      backgroundColor: 'rgba(106, 17, 203, 0.15)',
                    }
                  }
                }
              }}
              initialState={{ 
                pagination: { 
                  paginationModel: { 
                    pageSize: 5 
                  } 
                } 
              }}
              pageSizeOptions={[5, 10, 25]}
              disableRowSelectionOnClick
            />
          </Paper>
        </Slide>
      </Box>
    </Fade>
  );
};

export default Department;