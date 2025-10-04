import React from 'react'
import Home from '../admin/pages/home/Home'
import { Route, Routes } from 'react-router-dom'
import District from '../admin/pages/district/District'
import Place from '../admin/pages/place/Place'
import HospitalVeri from '../admin/pages/HospitalVerification/HospitalVeri'
import Department from '../admin/pages/department/Department'
import MedicalShopVeri from '../admin/pages/medicalshopverification/MedicalShopVeri'
import DelivaryBoyVeri from '../admin/pages/delivaryboyverification/DelivaryBoyVeri'
import ViewComplaints from '../admin/pages/viewcomplaint/Viewcomplaints'
import Replay from '../admin/pages/replay/Replay'


const AdminRoutes = () => {
  return (
    <Routes>
          <Route path='/'>
          <Route index element={ <Home/>} />
          <Route path='district/' element={<District/>} />
          <Route path='place/' element={<Place/>} />
          <Route path='department/' element={<Department/>} />
          <Route path='HospitalVerification/' element={<HospitalVeri/>} />
          <Route path='MedicalShopVerification/' element={<MedicalShopVeri/>} />
          <Route path='DelivaryBoyVerification/' element={<DelivaryBoyVeri/>} />
          <Route path='DelivaryBoyVerification/' element={<DelivaryBoyVeri/>} />
          <Route path='viewcomplaints/' element={<ViewComplaints/>} />
          <Route path='replay/:id/' element={<Replay/>} />



        


          </Route>
        </Routes>
  )
}

export default AdminRoutes