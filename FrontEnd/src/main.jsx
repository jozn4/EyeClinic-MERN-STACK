import { createRoot } from 'react-dom/client'
import MainRoutes from './routes/MainRoutes.jsx'
import { BrowserRouter } from 'react-router-dom'
import { SocketContext } from './socketConfig/socketContext.jsx'
import { socket } from './socketConfig/socket.js'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <SocketContext.Provider value={{ socket }}>
      <MainRoutes/>
    </SocketContext.Provider>
  </BrowserRouter>
)

