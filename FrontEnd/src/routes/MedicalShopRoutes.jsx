import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from '../medicalshop/pages/home/Home'
import Orders from '../medicalshop/pages/orders/Orders'
import Prescription from '../medicalshop/pages/prescription/ViewPrescription'
import AddMedicine from '../medicalshop/pages/Addmedicine/AddMedicine'
import MyProfile from '../medicalshop/pages/profile/Myprofile/MyProfile'

import ChangePassword from '../medicalshop/pages/profile/ChangePassword/ChangePassword'
import ViewMedicine from '../medicalshop/pages/Addmedicine/ViewMedicine'
import Stock from '../medicalshop/pages/Stock/Stock'
import Medicine from '../medicalshop/pages/medicine/ViewMedicine'
import MedicineCartPage from '../medicalshop/pages/Mycart/Mycart'
import ViewBooking from '../medicalshop/pages/viewbooking/ViewBooking'

const MedicalShopRoutes = () => {
  return (
    <div>
       
    <Routes>
        <Route path='/'></Route>
        <Route index element={ <Home/>} />  
        <Route path='medicalshop/' element={<Home/>} />
          <Route path='myprofile/' element={<MyProfile/>} />
         
          <Route path='changepassword/' element={<ChangePassword/>} />
          <Route path='addmedicine/' element={<AddMedicine/>} />
          <Route path='prescription/' element={<Prescription/>} />
          <Route path='orders' element={<Orders/>} />
          <Route path='viewmedicine' element={<ViewMedicine/>} />
          <Route path='medicine/:id' element={<Medicine/>} />
          <Route path='medicine' element={<Medicine/>} />

          <Route path='mycart/:id' element={<MedicineCartPage/>} />
          
          <Route path='stock/:id' element={<Stock/>} />
          <Route path='viewbooking' element={<ViewBooking/>} />


        


    </Routes>
    </div>
  )
}

export default MedicalShopRoutes