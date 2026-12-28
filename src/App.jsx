import { Routes, Route, useLocation } from "react-router-dom";
import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";
import HomePage from "./pages/Home/HomePage";
import CatalogPage from "./pages/Catalog/CatalogPage";
import ProductDetails from "./components/ProductDetails/ProductDetails";
import Checkout from "./pages/Checkout/Checkout";
import ScrollToTop from "./components/ScrollToTop";
import { CartProvider } from "./contexts/CartContext";
import SEO from "./components/SEO";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import AccountPage from "./pages/Account/AccountPage";
import "./styles/layout.css";
import FloatingWhatsApp from "./components/FloatingWhatsApp/FloatingWhatsApp";

function AppRoutes() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  if (isAdmin) return <Routes><Route path="/admin" element={<AdminDashboard />} /><Route path="/admin/*" element={<AdminDashboard />} /></Routes>;
  return <div className="App">
    <SEO title="SHEIN | Fashion & Lifestyle" description="Refresh your everyday style with clothing, homewear, shoes, bags and accessories at SHEIN." keywords="SHEIN, women fashion, clothing, homewear, shoes, bags, accessories, mobile accessories" />
    <Routes>
      <Route path="/" element={<><HomePage /><Footer /></>} />
      <Route path="/account" element={<><Header /><AccountPage /><Footer /></>} />
      <Route path="/products" element={<><Header /><CatalogPage mode="products" /><Footer /></>} />
      <Route path="/categories" element={<><Header /><CatalogPage mode="categories" /><Footer /></>} />
      <Route path="/product/:id" element={<><Header /><main className="container"><ProductDetails /></main><Footer /></>} />
      <Route path="/checkout" element={<><Header /><Checkout /><Footer /></>} />
      <Route path="*" element={<main className="container" style={{padding:"60px 20px",textAlign:"center"}}><h1>Page not found</h1><p>Looks like this page has gone out of style.</p><a href="/">Back to SHEIN</a></main>} />
    </Routes>
    <FloatingWhatsApp />
  </div>;
}

export default function App() {
  return <CartProvider><ScrollToTop /><AppRoutes /></CartProvider>;
}
