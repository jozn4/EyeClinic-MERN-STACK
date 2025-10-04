import React, { useEffect } from 'react'
import Navbar from './components/navbar/Navbar'
import { useLocation, useNavigate } from 'react-router-dom'
import UserRoutes from '../routes/UserRoutes'


const User = () => {
    let {pathname} = useLocation()


    const navigate = useNavigate();
    useEffect(() => {
      if(!sessionStorage.getItem('uid')){
        navigate("/")
      }
    }, [])
  
  return (
    <div>
      <div><Navbar pathname={pathname}/></div>
        <div><UserRoutes/></div>
    </div>
  )
}

export default User