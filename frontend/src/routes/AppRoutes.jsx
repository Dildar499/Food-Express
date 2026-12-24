import { Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from '../layouts/PublicLayout'
import DashboardLayout from '../layouts/DashboardLayout'
import ProtectedRoute from './ProtectedRoute'
import Home from '../pages/Home'
import About from '../pages/About'
import Menu from '../pages/Menu'
import Cart from '../pages/Cart'
import Checkout from '../pages/Checkout'
import Contact from '../pages/Contact'
import OrderDetails from '../pages/OrderDetails'
import Login from '../pages/Login'
import NotFound from '../pages/NotFound'
import Overview from '../pages/dashboard/Overview'
import Orders from '../pages/dashboard/Orders'
import MenuManagement from '../pages/dashboard/MenuManagement'
import Categories from '../pages/dashboard/Categories'
import Customers from '../pages/dashboard/Customers'
import Carts from '../pages/dashboard/Carts'
import Settings from '../pages/dashboard/Settings'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/order-details" element={<OrderDetails />} />
        <Route path="/order-details/:orderId" element={<OrderDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Overview />} />
        <Route path="orders" element={<Orders />} />
        <Route path="menu" element={<MenuManagement />} />
        <Route path="categories" element={<Categories />} />
        <Route path="customers" element={<Customers />} />
        <Route path="carts" element={<Carts />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  )
}
