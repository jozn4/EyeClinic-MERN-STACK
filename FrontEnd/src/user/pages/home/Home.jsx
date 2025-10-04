import React from 'react'
// import { Swiper, SwiperSlide } from 'swiper/react';
// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/autoplay';

// Import required modules
// import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import image from '../../../assets/userhome.png'
// import image1 from '../../../assets/doctor2.png'
// import image2 from '../../../assets/medicalreg1.png'
// import image3 from '../../../assets/hos.png'



import Styles from './Home.module.css'


const Home = () => {
  return (
    <div>
            <div className={Styles.image}>
                        <img src={image}></img></div>
        </div>
  //   <div className={Styles.image}>
  //   <div style={{ width: '100%', margin: 'auto' }}>
     
  //   <Swiper
  //     modules={[Autoplay, Navigation, Pagination]}
  //     spaceBetween={50}
  //     slidesPerView={1}
  //     navigation
  //     pagination={{ clickable: true }}
  //     autoplay={{ 
  //       delay: 2000,  // Slide change delay (3 seconds)
  //       disableOnInteraction: false // Keeps autoplay running after interaction
  //     }}
  //     loop={true} // Infinite loop mode
  //   >
  //     <SwiperSlide><img  src={image} alt="Slide 1" /></SwiperSlide>
  //     <SwiperSlide><img  src={image1} alt="Slide 1" /></SwiperSlide>
  //     <SwiperSlide><img  src={image2} alt="Slide 1"/></SwiperSlide>
  //     <SwiperSlide><img src={image3} alt="Slide 1"/></SwiperSlide>
    
  //   </Swiper>
  // </div>
  // </div>
  )
}

export default Home
