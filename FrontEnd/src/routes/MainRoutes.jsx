import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Admin from '../admin/App'
import Guest from '../guest/App'
import Hospital from '../hospital/App'
import MedicalShop from '../medicalshop/App'
import Delivary from '../delivary/App'
import Doctor from '../doctor/App'
import User from '../user/App'
import PaymentGateway from '../user/pages/medicinepayment/Pyment'
import DoctorPayment from '../user/pages/doctorpayment/Pyment'
import Payment from '../user/pages/appointmentpayment/Pyment'


const MainRoutes = () => {
  return (
    <Routes>
        <Route path='admin/*' element={<Admin/>}/>
        <Route path='*' element={<Guest/>}/>
        <Route path='hospital/*' element={<Hospital/>}/>
        <Route path='medicalshop/*' element={<MedicalShop/>}/>
        <Route path='delivary/*' element={<Delivary/>}/>
        <Route path='doctor/*' element={<Doctor/>}/>
        <Route path='User/*' element={<User/>}/>
        <Route path='medicinepayment/:bid' element={<PaymentGateway/>} />
        <Route path='doctorpayment/:pid' element={<DoctorPayment/>} />
        <Route path='payment/:pid' element={<Payment/>} />


        


        
        




        
    </Routes>
  )
}

export default MainRoutes