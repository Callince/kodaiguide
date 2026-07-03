import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter, Routes, Route } from 'react-router-dom'
import './styles.css'
import Home from './pages/Home.jsx'
import Places from './pages/Places.jsx'
import Stay from './pages/Stay.jsx'
import Food from './pages/Food.jsx'
import Drivers from './pages/Drivers.jsx'
import Services from './pages/Services.jsx'
import Planner from './pages/Planner.jsx'
import Profile from './pages/Profile.jsx'
import Login from './pages/Login.jsx'
import PartnerStay from './pages/PartnerStay.jsx'
import PartnerDriver from './pages/PartnerDriver.jsx'
import Admin from './pages/Admin.jsx'

/* HashRouter so the build also works from file:// and any static host with zero config */
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/places" element={<Places />} />
        <Route path="/stay" element={<Stay />} />
        <Route path="/food" element={<Food />} />
        <Route path="/drivers" element={<Drivers />} />
        <Route path="/services" element={<Services />} />
        <Route path="/planner" element={<Planner />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/login" element={<Login />} />
        <Route path="/partner/stay" element={<PartnerStay />} />
        <Route path="/partner/driver" element={<PartnerDriver />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </HashRouter>
  </React.StrictMode>,
)
