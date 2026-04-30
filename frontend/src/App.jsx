import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import Home from './pages/public/Home';
import AIChatbot from './components/AIChatbot';
import ScrollToTop from './components/ScrollToTop';

// Lazy load pages that aren't needed on first paint
const Restaurants = lazy(() => import('./pages/public/Restaurants'));
const RestaurantDetail = lazy(() => import('./pages/public/RestaurantDetail'));
const Login = lazy(() => import('./pages/public/Login'));
const Register = lazy(() => import('./pages/public/Register'));
const PartnerWithUs = lazy(() => import('./pages/public/PartnerWithUs'));
const AIRecommend = lazy(() => import('./pages/public/AIRecommend'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'));
const RestaurantDashboard = lazy(() => import('./pages/restaurant/RestaurantDashboard'));
const UserDashboard = lazy(() => import('./pages/user/UserDashboard'));

const PageLoader = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="w-10 h-10 border-4 border-accent/20 border-t-accent rounded-full animate-spin" />
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/restaurants" element={<Restaurants />} />
          <Route path="/restaurants/:id" element={<RestaurantDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/partner" element={<PartnerWithUs />} />
          <Route path="/ai-recommend" element={<AIRecommend />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin/*" element={<AdminDashboard />} />
          <Route path="/restaurant-dashboard/*" element={<RestaurantDashboard />} />
          <Route path="/my-bookings" element={<UserDashboard />} />
        </Routes>
      </Suspense>
      <AIChatbot />
      <ScrollToTop />
    </BrowserRouter>
  );
}

export default App;
