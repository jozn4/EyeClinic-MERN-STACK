import { Box, Button, Paper, Stack, Typography, Zoom, Fade, Grow } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
import Styles from './Viewcomplaints.module.css';
import axios from 'axios';
import { keyframes } from '@emotion/react';
import { useNavigate } from 'react-router-dom';



// Animation keyframes
const float = keyframes`
  0% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
  100% { transform: translateY(0px); }
`;

const gradientBackground = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const ViewComplaints = () => {
      const navigate = useNavigate();
    
    const columns = [
        { 
            field: 'id', 
            headerName: 'ID', 
            flex: 1,
            headerClassName: 'header-theme',
        },
        {
            field: 'complaintDate',
            headerName: 'Date',
            flex: 1,
            editable: true,
            headerClassName: 'header-theme',
            cellClassName: 'cell-theme',
        },
        
        {
            field: 'userName',
            headerName: 'User Name',
            flex: 1,
            editable: true,
            headerClassName: 'header-theme',
            cellClassName: 'cell-theme',
        },
        {
            field: 'complaintTitle',
            headerName: 'Title',
            flex: 1,
            editable: true,
            headerClassName: 'header-theme',
            cellClassName: 'cell-theme',
        },
        {
            field: 'complaintContent',
            headerName: 'Details',
            flex: 2,
            editable: true,
            headerClassName: 'header-theme',
            cellClassName: 'cell-theme',
            renderCell: (params) => (
                <div style={{ 
                    whiteSpace: 'normal', 
                    wordWrap: 'break-word',
                    lineHeight: '1.5',
                    padding: '8px 0'
                }}>
                    {params.value}
                </div>
            ),
        },
        {
            field: 'action',
            headerName: "Action",
            flex: 1,
            headerClassName: 'header-theme',
            renderCell: (params) => {
                return (
                    <Fade in={true} timeout={1000}>
                        <Button 
                            variant="contained" 
                            sx={{ 
                                background: 'linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)',
                                animation: `${float} 3s ease infinite`,
                                width: 'auto', 
                                px: 3,
                                fontWeight: 'bold',
                                boxShadow: '0 3px 5px 2px rgba(255, 105, 135, .3)',
                                '&:hover': {
                                    background: 'linear-gradient(45deg, #FF8E53 30%, #FE6B8B 90%)',
                                }
                            }}
                            onClick={() => setReplay(params.row._id)}
                        >
                            Reply
                        </Button>
                    </Fade>
                );
            },
        }
    ];

    const columnsr = [
        { 
            field: 'id', 
            headerName: 'ID', 
            flex: 1,
            headerClassName: 'header-theme',
        },
        {
            field: 'complaintDate',
            headerName: 'Date ',
            flex: 1,
            editable: true,
            headerClassName: 'header-theme',
            cellClassName: 'cell-theme',
        },
        
        {
            field: 'userName',
            headerName: 'User Name',
            flex: 1,
            editable: true,
            headerClassName: 'header-theme',
            cellClassName: 'cell-theme',
        },
        {
            field: 'complaintTitle',
            headerName: 'Title',
            flex: 1,
            editable: true,
            headerClassName: 'header-theme',
            cellClassName: 'cell-theme',
        },
        {
            field: 'complaintContent',
            headerName: 'Details',
            flex: 1,
            editable: true,
            headerClassName: 'header-theme',
            cellClassName: 'cell-theme',
        },
        {
            field: 'complaintReplay',
            headerName: 'Reply',
            flex: 1,
            editable: true,
            headerClassName: 'header-theme',
            cellClassName: 'cell-theme',
            renderCell: (params) => (
                <div style={{ 
                    whiteSpace: 'normal', 
                    wordWrap: 'break-word',
                    lineHeight: '1.5',
                    padding: '8px 0',
                    fontStyle: 'italic',
                    color: '#3a7bd5'
                }}>
                    {params.value}
                </div>
            ),
        },
    ];

    const [complaintDatas, setComplaintDatas] = useState([]);
    const [replaycomplaintDatas, setReplayComplaintDatas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingReplied, setLoadingReplied] = useState(true);

    const complaintDatasWithId = complaintDatas.map((row, index) => ({ 
        ...row, 
        id: index + 1,
        userName: row.userId?.userName 
    }));

    const replaycomplaintDatasWithId = replaycomplaintDatas.map((row, index) => ({ 
        ...row, 
        id: index + 1,
        userName: row.userId?.userName 
    }));

    const handleFetchAll = () => {
        setLoading(true);
        axios.get("http://localhost:5000/NewComplaint/")
            .then((res) => {
                setComplaintDatas(res.data.complaint);
                setLoading(false);
            })
            .catch(error => {
                console.error("Error fetching complaints:", error);
                setLoading(false);
            });
    };

    const handleFetchReplay = () => {
        setLoadingReplied(true);
        axios.get("http://localhost:5000/ReplayComplaint/")
            .then((res) => {
                setReplayComplaintDatas(res.data.complaint);
                setLoadingReplied(false);
            })
            .catch(error => {
                console.error("Error fetching replied complaints:", error);
                setLoadingReplied(false);
            });
    };

    const setReplay = (id) => {
        // Implement your reply logic here
        navigate(`/admin/replay/${id}`)
    };

    useEffect(() => {
        handleFetchAll();
        handleFetchReplay();
    }, []);

    return (
        <Box 
            sx={{
                background: 'linear-gradient(-45deg, #f5f7fa, #e4e8f0, #f5f7fa)',
                backgroundSize: '400% 400%',
                animation: `${gradientBackground} 10s ease infinite`,
                padding: 4,
                minHeight: '100vh',
            }}
        >
            <Stack spacing={4}>
                <Grow in={true} timeout={500}>
                    <Paper 
                        sx={{ 
                            width: '100%',
                            maxWidth: '1200px',
                            margin: '0 auto',
                            overflow: 'hidden', 
                            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
                            borderRadius: 3,
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                boxShadow: '0 15px 35px rgba(0, 0, 0, 0.25)',
                            }
                        }}
                    >
                        <Box 
                            sx={{
                                background: 'linear-gradient(to right, #3a7bd5, #00d2ff)',
                                color: 'white',
                                padding: '16px 24px',
                                textAlign: 'center',
                            }}
                        >
                            <Typography 
                                variant="h4" 
                                gutterBottom 
                                sx={{ 
                                    fontWeight: 'bold', 
                                    fontFamily: 'Poppins, sans-serif',
                                    textShadow: '1px 1px 3px rgba(0,0,0,0.2)',
                                }}
                            >
                                Pending Complaints
                            </Typography>
                            <Typography variant="subtitle1">
                                Review and respond to new complaints
                            </Typography>
                        </Box>
                        
                        <Box sx={{ height: 400, width: '100%', p: 2 }}>
                            <DataGrid
                                rows={complaintDatasWithId}
                                columns={columns}
                                loading={loading}
                                initialState={{
                                    pagination: {
                                        paginationModel: {
                                            pageSize: 5,
                                        },
                                    },
                                }}
                                pageSizeOptions={[5, 10]}
                                disableRowSelectionOnClick
                                sx={{
                                    '& .header-theme': {
                                        backgroundColor: 'rgba(58, 123, 213, 0.1)',
                                        fontWeight: 'bold',
                                        fontSize: '1rem',
                                        color: '#3a7bd5',
                                    },
                                    '& .cell-theme': {
                                        padding: '16px',
                                    },
                                    '& .MuiDataGrid-cell:hover': {
                                        backgroundColor: 'rgba(0, 210, 255, 0.08)',
                                    },
                                    '& .MuiDataGrid-row:hover': {
                                        backgroundColor: 'rgba(0, 210, 255, 0.04)',
                                    },
                                }}
                            />
                        </Box>
                    </Paper>
                </Grow>

                <Grow in={true} timeout={800}>
                    <Paper 
                        sx={{ 
                            width: '100%',
                            maxWidth: '1200px',
                            margin: '0 auto',
                            overflow: 'hidden', 
                            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.2)',
                            borderRadius: 3,
                            transition: 'all 0.3s ease',
                            '&:hover': {
                                boxShadow: '0 15px 35px rgba(0, 0, 0, 0.25)',
                            }
                        }}
                    >
                        <Box 
                            sx={{
                                background: 'linear-gradient(to right, #4CAF50, #8BC34A)',
                                color: 'white',
                                padding: '16px 24px',
                                textAlign: 'center',
                            }}
                        >
                            <Typography 
                                variant="h4" 
                                gutterBottom 
                                sx={{ 
                                    fontWeight: 'bold', 
                                    fontFamily: 'Poppins, sans-serif',
                                    textShadow: '1px 1px 3px rgba(0,0,0,0.2)',
                                }}
                            >
                                Replied Complaints
                            </Typography>
                            <Typography variant="subtitle1">
                                View all resolved complaints
                            </Typography>
                        </Box>
                        
                        <Box sx={{ height: 400, width: '100%', p: 2 }}>
                            <DataGrid
                                rows={replaycomplaintDatasWithId}
                                columns={columnsr}
                                loading={loadingReplied}
                                initialState={{
                                    pagination: {
                                        paginationModel: {
                                            pageSize: 5,
                                        },
                                    },
                                }}
                                pageSizeOptions={[5, 10]}
                                disableRowSelectionOnClick
                                sx={{
                                    '& .header-theme': {
                                        backgroundColor: 'rgba(76, 175, 80, 0.1)',
                                        fontWeight: 'bold',
                                        fontSize: '1rem',
                                        color: '#4CAF50',
                                    },
                                    '& .cell-theme': {
                                        padding: '16px',
                                    },
                                    '& .MuiDataGrid-cell:hover': {
                                        backgroundColor: 'rgba(139, 195, 74, 0.08)',
                                    },
                                    '& .MuiDataGrid-row:hover': {
                                        backgroundColor: 'rgba(139, 195, 74, 0.04)',
                                    },
                                }}
                            />
                        </Box>
                    </Paper>
                </Grow>
            </Stack>
        </Box>
    );
};

export default ViewComplaints;