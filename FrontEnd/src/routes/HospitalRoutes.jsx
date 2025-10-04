import React from 'react'
import { Route, Routes } from 'react-router-dom'
import MyProfile from '../hospital/pages/profile/Myprofile/MyProfile'

import ChangePassword from '../hospital/pages/profile/ChangePassword/ChangePassword'
import Home from '../hospital/pages/home/Home'


import DoctorRegistration from '../hospital/pages/doctors/DoctorRegistration'
import Slot from '../hospital/pages/slot/Slot'
import EditProfilePhoto from '../hospital/pages/profile/EditProfilePhoto/EditProfilePhoto'
import ViewDoctors from '../hospital/pages/doctors/ViewDoctors'
import Doctorslots from '../hospital/pages/doctorslot/DoctorSlots'
import ViewAppointment from '../hospital/pages/appointments/ViewAppointment'
import ViewHomeConsultAppo from '../hospital/pages/appointments/ViewHomeConsultAppo'
import Replay from '../hospital/pages/replay/Replay'
import Department from '../hospital/pages/department/Department'

const HospitalRoutes = () => {
  return (
    <Routes>
          <Route path='/'>
          <Route index element={ <Home/>} />
          <Route path='hospital/' element={<Home/>} />
          <Route path='myprofile/' element={<MyProfile/>} />
          <Route path='editprofile/' element={<EditProfilePhoto/>} />
          <Route path='changepassword/' element={<ChangePassword/>} />
          <Route path='doctorregistrtion' element={<DoctorRegistration/>} />
          <Route path='viewdoctors/' element={<ViewDoctors/>} />
          <Route path='slot/' element={<Slot/>} />
          <Route path='doctorslot/:id/' element={<Doctorslots/>} />
          <Route path='Viewappointment/' element={<ViewAppointment/>} />
          <Route path='ViewHomeConsultAppo/' element={<ViewHomeConsultAppo/>} />
          <Route path='replay/:id' element={<Replay/>} />
          <Route path='department/' element={<Department/>} />



          

          
          
          </Route>
        </Routes>
  )
}

export default HospitalRoutes