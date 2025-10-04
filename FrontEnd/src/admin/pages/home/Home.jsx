import React from 'react'
import Styles from './Home.module.css'

import Widget from '../../components/widget/Widget'

const Home = () => {
  return (
    
        <div className={Styles.widgets}>
        <Widget />
        <Widget />
        <Widget />
        <Widget />

        </div>
       
  )
}

export default Home