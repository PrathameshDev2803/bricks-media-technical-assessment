import { Routes, Route } from 'react-router-dom'
import './App.css'
import Header from './components/Header.jsx'
import Home from './pages/Home.jsx'
import OurStory from './pages/OurStory.jsx'
import OurCollection from './pages/OurCollection.jsx'
import EnquireNow from './pages/EnquireNow.jsx'

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/our-story" element={<OurStory />} />
        <Route path="/our-collection" element={<OurCollection />} />
        <Route path="/enquire-now" element={<EnquireNow />} />
      </Routes>
    </>
  )
}

export default App
