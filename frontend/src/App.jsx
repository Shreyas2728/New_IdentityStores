import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'
import Nav from './component/nav'
import Dashboard from './component/dashboard'
import RegisterCustomer from './component/registerCustomer'
import AddressDetails from './component/addressDetails'
import Homepage from './component/homepage'
import { AppProvider } from './AppContext'
import { UserProvider } from './UserContext'
import { UserProfileProvider } from './UserProfileContext'

function App() {
  return (  
    <AppProvider>
      <UserProvider>
        <UserProfileProvider>
          <Router>
      <div className="flex flex-col min-h-screen bg-zinc-950 text-zinc-100 font-sans overflow-hidden">
        <Nav />
        <div className="flex-grow flex flex-col relative overflow-hidden">
          <Routes>
            <Route path="/" element={<Homepage />} />
            <Route path="/dashboard/*" element={<Dashboard />} />
            <Route path="/register" element={<RegisterCustomer />} />
            <Route path="/address" element={<AddressDetails />} />
          </Routes>
        </div>
      </div>
          </Router>
        </UserProfileProvider>
      </UserProvider>
    </AppProvider>
  );
}
export default App
