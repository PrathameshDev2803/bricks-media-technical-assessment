import { Routes, Route } from 'react-router-dom'
import './App.css'
import Layout from './components/Layout/Layout.jsx'
import Home from './pages/Home.jsx'
import OurStory from './pages/OurStory.jsx'
import OurCollection from './pages/OurCollection.jsx'
import EnquireNow from './pages/EnquireNow.jsx'
import { CollectionAccessProvider } from './context/CollectionAccessContext.jsx'
import CollectionAccessModal from './components/CollectionAccessModal/CollectionAccessModal.jsx'
import { AdminAuthProvider } from './admin/AdminAuthContext.jsx'
import {
  AdminProtectedLayout,
  AdminRootRedirect,
} from './admin/AdminLayout.jsx'
import AdminLogin from './admin/AdminLogin.jsx'
import AdminDashboard from './admin/AdminDashboard.jsx'
import AdminEnquiries from './admin/AdminEnquiries.jsx'
import AdminCatalogueAccess from './admin/AdminCatalogueAccess.jsx'
import AdminChangePassword from './admin/AdminChangePassword.jsx'

function App() {
  return (
    <Routes>
      {/* Dedicated Admin Panel routes (isolated from public navbar/footer) */}
      <Route
        path="/admin/*"
        element={
          <AdminAuthProvider>
            <Routes>
              <Route index element={<AdminRootRedirect />} />
              <Route path="login" element={<AdminLogin />} />
              <Route element={<AdminProtectedLayout />}>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="enquiries" element={<AdminEnquiries />} />
                <Route
                  path="catalogue-access"
                  element={<AdminCatalogueAccess />}
                />
                <Route
                  path="change-password"
                  element={<AdminChangePassword />}
                />
              </Route>
            </Routes>
          </AdminAuthProvider>
        }
      />

      {/* Public website routes */}
      <Route
        path="/*"
        element={
          <CollectionAccessProvider>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/our-story" element={<OurStory />} />
                <Route path="/our-collection" element={<OurCollection />} />
                <Route path="/enquire-now" element={<EnquireNow />} />
              </Route>
            </Routes>
            <CollectionAccessModal />
          </CollectionAccessProvider>
        }
      />
    </Routes>
  )
}

export default App
