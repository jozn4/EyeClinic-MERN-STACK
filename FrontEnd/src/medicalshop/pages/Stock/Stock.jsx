// import { Box, Button, Card, Paper, Stack, TextField } from '@mui/material'
// import React, { useEffect, useState } from 'react'
// import Styles from './Stock.module.css'
// import { useParams } from 'react-router-dom';
// import { Bounce,ToastContainer, toast } from 'react-toastify';
// import axios from 'axios'
// import { DataGrid } from '@mui/x-data-grid';



// const Stock = () => {
//     const { id } = useParams();
  




//   const columns = [
//     { field: 'id', headerName: 'ID', flex: 1 },
//     {
//       field: 'medicineName',
//       headerName: 'Medicine name',
//       flex: 1,
//       editable: true,
//     },
//     {
//       field: 'stockqty',
//       headerName: 'Stock Quantity',
//       flex: 1,
//       editable: true,
//     },
    
//   ];



//   const [stockDatas, setStockDatas] = useState([])
//   const stockDatasWithId = stockDatas.map((row, index) => ({ ...row, id: index + 1,medicineName: row.medicineId?.medicineName}));

 


//   const handleFetchAll = () => {
//     axios.get(`http://localhost:5000/MedicineStock/${id}`).then((res) => {
//       console.log(res.data.stock);
//       setStockDatas(res.data.stock)

//     })
//   }



//   useEffect(() => {
//     handleFetchAll()
//   }, [])


//     const notify = () => toast("Stock added Successfully");
    
    
    
    
//       const [qty, setQty] = useState("")
    
//       const handleSubmit = (e) => {
//         e.preventDefault()
    
//         const data = {
//             stockqty: qty,
//             medicineId:id,
//           }
    
    
//         axios.post("http://localhost:5000/Stock/", data).then((res) => {
//           console.log(res);
//           notify()
//         })
//       }

//       const setViewmedicine = () => {
//         navigate('/medicalshop/viewmedicine');
//       };
    
    
    



//     return (
//       <Stack>
//         <Card component={'form'} onSubmit={handleSubmit} className={Styles.wrapper}>
//             <ToastContainer
//                 position="top-right"
//                 autoClose={3000}
//                 hideProgressBar={false}
//                 newestOnTop={false}
//                 closeOnClick={false}
//                 rtl={false}
//                 pauseOnFocusLoss
//                 draggable
//                 pauseOnHover
//                 theme="light"
//                 transition={Bounce}
//             />

//             <h1>Medicine</h1>
//             <Box className={Styles.inputbox}>
//                 <TextField
//                     id="stock"
//                     color='black'
//                     label="Stock"
//                     type="number"
//                     autoComplete="Stock"
//                     onChange={(e) => setQty(e.target.value)}
//                 />
//             </Box>
//             <Box className={Styles.btnsub}>
//                 <Button onClick={setViewmedicine} type='submit' className={Styles.btn} sx={{ backgroundColor: 'rgb(55, 116, 76)' }} variant="contained">Submit</Button>
//             </Box>

//         </Card>
//         <Box className={Styles.SubDiv}>
//         <Paper sx={{ width: '59%', overflow: 'hidden', boxShadow: 3, borderRadius: 2 }}>
//           <DataGrid
//             rows={stockDatasWithId}
//             columns={columns}
//             sx={{
//               '& .MuiDataGrid-columnHeaders': { backgroundColor: 'blueviolet', color: 'blueviolet',fontSize:'large' },
//               '& .MuiDataGrid-footerContainer': { backgroundColor: 'rgba(0, 0, 0, 0.05)' },
//             }}
//             initialState={{
//               pagination: {
//                 paginationModel: {
//                   pageSize: 5,
//                 },
//               },
//             }}
//             pageSizeOptions={[5]}
//             disableRowSelectionOnClick
//           />
//         </Paper>
//         </Box>
//         </Stack>
//     )
// }

// export default Stock


import { Box, Button, Card, Paper, Stack, TextField } from '@mui/material'
import React, { useEffect, useState } from 'react'
import Styles from './Stock.module.css'
import { useParams, useNavigate } from 'react-router-dom';
import { Bounce, ToastContainer, toast } from 'react-toastify';
import axios from 'axios'
import { DataGrid } from '@mui/x-data-grid';

const Stock = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const columns = [
        { field: 'id', headerName: 'ID', width: 70 },
        { 
            field: 'medicineName', 
            headerName: 'Medicine Name', 
            width: 200,
            editable: true 
        },
        { 
            field: 'stockqty', 
            headerName: 'Stock Quantity', 
            width: 150,
            editable: true 
        },
    ];

    const [stockDatas, setStockDatas] = useState([]);
    
    const stockDatasWithId = stockDatas.map((row, index) => ({
        id: index + 1,
        medicineName: row.medicineId?.medicineName || 'N/A',
        stockqty: row.stockqty
    }));

    const handleFetchAll = () => {
        axios.get(`http://localhost:5000/MedicineStock/${id}`)
            .then((res) => {
                console.log(res.data.stock);
                setStockDatas(res.data.stock);
            })
            .catch((error) => {
                console.error('Error fetching stock:', error);
            });
    };

    useEffect(() => {
        handleFetchAll();
    }, []);

    const notify = () => toast.success("Stock added Successfully");

    const [qty, setQty] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        const data = {
            stockqty: qty,
            medicineId: id,
        };

        axios.post("http://localhost:5000/Stock/", data)
            .then((res) => {
                console.log(res);
                notify();
                handleFetchAll(); // Refresh the table after adding new stock
                setQty(""); // Clear the input field
            })
            .catch((error) => {
                console.error('Error adding stock:', error);
            });
    };

    const handleViewMedicine = () => {
        navigate('/medicalshop/viewmedicine');
    };

    return (
        <Stack spacing={2}>
            <Card component={'form'} onSubmit={handleSubmit} className={Styles.wrapper}>
                <ToastContainer
                    position="top-right"
                    autoClose={3000}
                    hideProgressBar={false}
                    newestOnTop={false}
                    closeOnClick={false}
                    rtl={false}
                    pauseOnFocusLoss
                    draggable
                    pauseOnHover
                    theme="light"
                    transition={Bounce}
                />

                <h1>Medicine Stock</h1>
                <Box className={Styles.inputbox}>
                    <TextField
                        id="stock"
                        label="Stock Quantity"
                        type="number"
                        value={qty}
                        onChange={(e) => setQty(e.target.value)}
                        fullWidth
                        required
                    />
                </Box>
                <Box className={Styles.btnsub}>
                    <Button 
                        type='submit' 
                        className={Styles.btn} 
                        sx={{ backgroundColor: 'rgb(55, 116, 76)', marginRight: 2 }} 
                        variant="contained"
                    >
                        Add Stock
                    </Button>
                    <Button 
                        onClick={handleViewMedicine} 
                        className={Styles.btn} 
                        sx={{ backgroundColor: 'rgb(55, 116, 76)' }} 
                        variant="contained"
                    >
                        View Medicine
                    </Button>
                </Box>
            </Card>

            <Box className={Styles.SubDiv}>
                <Paper sx={{ width: '60%', margin: '0 auto', boxShadow: 3, borderRadius: 2 }}>
                    <DataGrid
                        rows={stockDatasWithId}
                        columns={columns}
                        sx={{
                            '& .MuiDataGrid-columnHeaders': { 
                                backgroundColor: 'blueviolet', 
                                color: 'black',
                                fontSize: 'large' 
                            },
                            '& .MuiDataGrid-footerContainer': { 
                                backgroundColor: 'rgba(0, 0, 0, 0.05)' 
                            },
                        }}
                        initialState={{
                            pagination: {
                                paginationModel: {
                                    pageSize: 5,
                                },
                            },
                        }}
                        pageSizeOptions={[5, 10, 20]}
                        disableRowSelectionOnClick
                        autoHeight
                    />
                </Paper>
            </Box>
        </Stack>
    );
};

export default Stock;