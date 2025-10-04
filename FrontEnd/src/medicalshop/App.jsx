import React from 'react'
import MedicalShopRoutes from '../routes/MedicalShopRoutes'
import Navbar from './components/navbar/Navbar'
import { useLocation } from 'react-router'


const MedicalShop = () => {
    let {pathname} = useLocation()
  
  return (
    <div>
      <div><Navbar pathname={pathname}/></div>
        <div><MedicalShopRoutes/></div>
    </div>
  )
}

export default MedicalShop