import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from '../doctor/pages/home/Home'
import ChangePassword from '../doctor/pages/profile/ChangePassword/ChangePassword'
import MyProfile from '../doctor/pages/profile/Myprofile/MyProfile'
import EditProfile from '../doctor/pages/profile/EditProfile/EditProfile'
import Chat from '../doctor/pages/chat/Chat'
import Prescription from '../doctor/pages/prescription/Prescription'
import ViewSlot from '../doctor/pages/viewslots/ViewSlot'
import ViewAppointment from '../doctor/pages/viewappointments/ViewAppointments'
import PrivateChat from '../doctor/pages/chat/Chat'
import Addreports from '../doctor/pages/Addreports/Addreports'
import ViewReports from '../doctor/pages/viewreports/Viewreports'

const DoctorRoutes = () => {
  return (
    <Routes>
          <Route path='/'>
          <Route index element={ <Home/>} />
          <Route path='doctor/' element={<Home/>} />
          <Route path='myprofile/' element={<MyProfile/>} />
          <Route path='editprofile/' element={<EditProfile/>} />
          <Route path='changepassword/' element={<ChangePassword/>} />
          <Route path='prescription' element={<Prescription/>} />
          <Route path='chat/' element={<Chat/>} />
          <Route path='slot/' element={<ViewSlot/>} />
          <Route path='viewappointment/' element={<ViewAppointment/>} />
          <Route path='prescription/:id' element={<Prescription/>} />
          <Route path='chat/:id' element={<PrivateChat/>} />
          <Route path='addreports/:id' element={<Addreports/>} />
          <Route path='viewreports/:id' element={<ViewReports/>} />


          

          PrivateChat

          


          </Route>
        </Routes>
  )
}

export default DoctorRoutes