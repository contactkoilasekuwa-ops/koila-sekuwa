import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AuthProvider } from './lib/auth'
import { SiteStoreProvider } from './lib/siteStore'
import Layout from './components/Layout'
import Home from './pages/Home'
import About from './pages/About'
import Outlets from './pages/Outlets'
import MenuPage from './pages/Menu'
import Gallery from './pages/Gallery'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'
import Contact from './pages/Contact'
import Franchise from './pages/Franchise'
import Catering from './pages/Catering'
import HappyMembers from './pages/HappyMembers'
import NotFound from './pages/NotFound'

const LoginPage = lazy(() => import('./admin/LoginPage'))
const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const DashboardPage = lazy(() => import('./admin/pages/DashboardPage'))
const HomepagePage = lazy(() => import('./admin/pages/HomepagePage'))
const AdminMenuPage = lazy(() => import('./admin/pages/MenuPage'))
const CategoriesPage = lazy(() => import('./admin/pages/CategoriesPage'))
const PopularItemsPage = lazy(() => import('./admin/pages/PopularItemsPage'))
const AboutUsPage = lazy(() => import('./admin/pages/AboutUsPage'))
const LocationsPage = lazy(() => import('./admin/pages/LocationsPage'))
const ReviewsPage = lazy(() => import('./admin/pages/ReviewsPage'))
const HappyMembersAdminPage = lazy(() => import('./admin/pages/HappyMembersPage'))
const ArticlesPage = lazy(() => import('./admin/pages/ArticlesPage'))
const GalleryAdminPage = lazy(() => import('./admin/pages/GalleryPage'))
const OffersPage = lazy(() => import('./admin/pages/OffersPage'))
const MessagesPage = lazy(() => import('./admin/pages/MessagesPage'))
const SettingsPage = lazy(() => import('./admin/pages/SettingsPage'))

export default function App() {
  return (
    <AuthProvider>
      <SiteStoreProvider>
        <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#F4F5F7] text-sm font-semibold text-black">Loading...</div>}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route path="outlets" element={<Outlets />} />
              <Route path="menu" element={<MenuPage />} />
              <Route path="gallery" element={<Gallery />} />
              <Route path="happy-members" element={<HappyMembers />} />
              <Route path="blog" element={<Blog />} />
              <Route path="blog/:slug" element={<BlogPost />} />
              <Route path="contact" element={<Contact />} />
              <Route path="franchise" element={<Franchise />} />
              <Route path="catering" element={<Catering />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route path="/admin/login" element={<LoginPage />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="homepage" element={<HomepagePage />} />
              <Route path="menu" element={<AdminMenuPage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="popular" element={<PopularItemsPage />} />
              <Route path="about" element={<AboutUsPage />} />
              <Route path="locations" element={<LocationsPage />} />
              <Route path="reviews" element={<ReviewsPage />} />
              <Route path="happy-members" element={<HappyMembersAdminPage />} />
              <Route path="articles" element={<ArticlesPage />} />
              <Route path="gallery" element={<GalleryAdminPage />} />
              <Route path="offers" element={<OffersPage />} />
              <Route path="messages" element={<MessagesPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Routes>
        </Suspense>
      </SiteStoreProvider>
    </AuthProvider>
  )
}
