import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './LandingPage';
import RealEstateAdmin from './admin/admin'; // Đảm bảo tên file Admin của bạn lưu đúng tên này

function App() {
  return (
    <Router>
      <Routes>
        {/* Đường dẫn mặc định (Trang chủ Bất Động Sản cho khách hàng) */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Đường dẫn vào trang Quản trị (Dành cho Admin đăng nhập thêm sửa xóa) */}
        <Route path="/admin" element={<RealEstateAdmin />} />
      </Routes>
    </Router>
  );
}

export default App;