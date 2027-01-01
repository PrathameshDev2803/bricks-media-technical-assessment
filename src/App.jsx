import { Routes, Route } from 'react-router-dom'
import './App.css'
import Layout from './components/Layout/Layout.jsx'
import Home from './pages/Home.jsx'
import OurStory from './pages/OurStory.jsx'
import OurCollection from './pages/OurCollection.jsx'
import EnquireNow from './pages/EnquireNow.jsx'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/our-story" element={<OurStory />} />
        <Route path="/our-collection" element={<OurCollection />} />
        <Route path="/enquire-now" element={<EnquireNow />} />
      </Route>
    </Routes>
  )
}

export default App
