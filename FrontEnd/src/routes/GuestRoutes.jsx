import React from 'react'

import { Route, Routes } from 'react-router-dom'
import Login from '../guest/pages/Login/Login'
import HospitalRegistration from '../guest/pages/Hospitalregistration/HospitalRegistration'
import LandingPage from '../guest/pages/LandingPage/LandingPage'
import UserRegistration from '../guest/pages/UserRegistration/Registration'
import MedicalshopRegistration from '../guest/pages/MedicalShopRegistration/MedicalShopReg'
import LoginPage from '../guest/pages/Login/LoginPage'
import DelivaryBoyRegistration from '../guest/pages/Delivaryboyregistration/DelivaryBoyRegistration'


const GuestRoutes = () => {
  return (
    <Routes>

      <Route path='*' element={<LandingPage />} />
      <Route path='login' element={<Login />} />
      <Route path='loginpage' element={<LoginPage />} />

      <Route path='UserRegistration' element={<UserRegistration />} />
      <Route path='HospitalRegistration' element={<HospitalRegistration />} />
      <Route path='MedicalshopeRegistration' element={<MedicalshopRegistration />} />
      <Route path='DelivaryBoyRegistration' element={<DelivaryBoyRegistration />} />




    </Routes>
  )
}

export default GuestRoutes