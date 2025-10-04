import React from 'react'
import DelivaryRoutes from '../routes/DelivaryRoutes'
import Navbar from './components/navbar/Navbar'
import { useLocation } from 'react-router'

const Delivary = () => {
    let {pathname} = useLocation()
  return (
    <div>
        <div><Navbar pathname={pathname}/></div>
        <div><DelivaryRoutes /></div>

   </div>
 
  )
}

export default Delivary