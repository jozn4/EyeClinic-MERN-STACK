import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Home from '../user/pages/home/Home'
import MyProfile from '../user/pages/profile/Myprofile/MyProfile'
import EditProfile from '../user/pages/profile/EditProfile/EditProfile'
import ChangePassword from '../user/pages/profile/ChangePassword/ChangePassword'
import ViewHospitals from '../user/pages/hospitals/ViewHospitals'
import ViewDoctors from '../user/pages/doctors/ViewDoctors'
import ViewMedicalShops from '../user/pages/medicalshops/ViewMedicalShops'
import HomeConsult from '../user/pages/appointments/HomeConsult/HomeConsult'
import DoctorsAppointment from '../user/pages/appointments/DoctorsAppointment/Doctors'
import ViewSlot from '../user/pages/viewslot/ViewSlot'
import ViewDoctorAppointment from '../user/pages/ViewAppointments/DoctorsAppointment/ViewDoctors'
import ViewHomeAppointment from '../user/pages/ViewAppointments/HomeConsult/HomeConsult'
// import Prescription from '../user/pages/prescription/Prescription'
import Viewprescription from '../user/pages/prescription/ViewPrescription'
import Uplaodprescription from '../user/pages/uploadprescription/Uplaodprescription'
import Complaint from '../user/pages/complaint/Complaint'
import PrivateChat from '../user/pages/chat/Chat'
import ViewBooking from '../user/pages/viewbooking/ViewBooking'
import Addreports from '../user/pages/Addreports/Addreports'
import ViewReports from '../user/pages/viewreports/Viewreports'
import PaymentGateway from '../user/pages/medicinepayment/Pyment'
import Invoice from '../user/pages/invoice/invoice'
// import DoctorPayment from '../user/pages/doctorpayment/Pyment'





const MedicalShopRoutes = () => {
  return (
    <div>
       
    <Routes>
        <Route path='/'></Route>
        <Route index element={ <Home/>} />  
        <Route path='User/' element={<Home/>} />
          <Route path='myprofile/' element={<MyProfile/>} />
          <Route path='editprofile/' element={<EditProfile/>} />
          <Route path='changepassword/' element={<ChangePassword/>} />
          <Route path='hospital/' element={<ViewHospitals/>} />
          <Route path='doctor/:id' element={<ViewDoctors/>} />
          <Route path='medicalshop/' element={<ViewMedicalShops/>} /> 
          <Route path='medicalshop/:id' element={<ViewMedicalShops/>} />
          <Route path='homeconsult/:id' element={<HomeConsult/>} />
          <Route path='Appointment/:id' element={<DoctorsAppointment/>} />
          <Route path='viewslot/:id' element={<ViewSlot/>} />
          <Route path='Viewdoctorappointment' element={<ViewDoctorAppointment/>} />
          <Route path='ViewhomeconsultAppo' element={<ViewHomeAppointment/>} />
          <Route path='prescription' element={<Viewprescription/>} />
          <Route path='uploadprescription/:id' element={<Uplaodprescription/>} />
          <Route path='complaint' element={<Complaint/>} />
          <Route path='chat/:id' element={<PrivateChat/>} />
          <Route path='booking/' element={<ViewBooking/>} />
          <Route path='addreports/' element={<Addreports/>} />
          <Route path='viewreports/' element={<ViewReports/>} />
          <Route path='invoice/:id' element={<Invoice/>} />

          
    


          
          





          

          






          

          







    </Routes>
    </div>
  )
}

export default MedicalShopRoutes