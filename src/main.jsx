import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import SciFiHUD from './SciFiHud.jsx'
import Disc from './Disc.jsx'
// import Loader from "./loader.jsx";



createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/explore" element={<SciFiHUD />} />
      <Route path="/disc" element={<Disc />} />
     
    </Routes>
    {/* <Loader /> */}
    
  </BrowserRouter>
)
