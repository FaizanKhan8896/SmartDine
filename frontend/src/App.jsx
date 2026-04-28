import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/public/Home';
import Restaurants from './pages/public/Restaurants';
import RestaurantDetail from './pages/public/RestaurantDetail';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import PartnerWithUs from './pages/public/PartnerWithUs';
import AIRecommend from './pages/public/AIRecommend';
import AdminDashboard from './pages/admin/AdminDashboard';
import RestaurantDashboard from './pages/restaurant/RestaurantDashboard';
import UserDashboard from './pages/user/UserDashboard';
import AIChatbot from './components/AIChatbot';
import ScrollToTop from './components/ScrollToTop';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/restaurants" element={<Restaurants />} />
        <Route path="/restaurants/:id" element={<RestaurantDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/partner" element={<PartnerWithUs />} />
        <Route path="/ai-recommend" element={<AIRecommend />} />
        <Route path="/admin/*" element={<AdminDashboard />} />
        <Route path="/restaurant-dashboard/*" element={<RestaurantDashboard />} />
        <Route path="/my-bookings" element={<UserDashboard />} />
      </Routes>
      <AIChatbot />
      <ScrollToTop />
    </BrowserRouter>
  );
}

export default App;
