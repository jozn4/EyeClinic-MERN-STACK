import React from 'react'
import { Route, Routes } from 'react-router-dom'
import MyProfile from '../delivary/pages/profile/Myprofile/MyProfile'
import EditProfile from '../delivary/pages/profile/EditProfile/EditProfile'
import ChangePassword from '../delivary/pages/profile/ChangePassword/ChangePassword'
import Home from '../delivary/pages/homepage/Home'
import ViewBooking from '../delivary/pages/viewbooking/Viewbooking'
import MyBooking from '../delivary/pages/mybookings/Mybookings'



const DelivaryRoutes = () => {
  return (
    <Routes>
          <Route path='/'>
          <Route index element={ <Home/>} />
          <Route path='delivary/' element={<Home/>} />
          <Route path='myprofile/' element={<MyProfile/>} />
          <Route path='editprofile/' element={<EditProfile/>} />
          <Route path='changepassword/' element={<ChangePassword/>} />
          <Route path='viewbooking/' element={<ViewBooking/>} />
          <Route path='mybooking/' element={<MyBooking/>} />


          
          </Route>
        </Routes>
  )
}

export default DelivaryRoutes