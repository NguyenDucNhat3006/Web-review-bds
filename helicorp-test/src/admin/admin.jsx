import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Save, X, Building2, LayoutDashboard, ListFilter, User, Lock, LogOut, Users, Mail, Phone, MessageSquare } from 'lucide-react';

import API_URL from '../config/api';

export default function RealEstateAdmin() {
    // State xác thực (Authentication)
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loginForm, setLoginForm] = useState({ username: '', password: '' });
    const [loginError, setLoginError] = useState('');
    const [isLoggingIn, setIsLoggingIn] = useState(false);

    // State điều hướng Menu: 'projects' hoặc 'subscribers'
    const [activeTab, setActiveTab] = useState('projects');

    // State quản lý dự án
    const [projects, setProjects] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState({ type: '', text: '' });

    // State quản lý khách hàng đăng ký
    const [subscribers, setSubscribers] = useState([]);
    const [isLoadingSubscribers, setIsLoadingSubscribers] = useState(false);

    const initialFormState = {
        title: '', location: '', price: '', type: 'sale', statusText: 'Đang Mở Bán',
        area: '', bedrooms: 2, bathrooms: 2, tagline: '',
        image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
        description: '', amenities: '', handover: '', legal: ''
    };
    const [formData, setFormData] = useState(initialFormState);

    // Kiểm tra trạng thái đăng nhập từ localStorage khi load trang
    useEffect(() => {
        const loggedIn = localStorage.getItem('admin_logged_in');
        if (loggedIn === 'true') {
            setIsAuthenticated(true);
        }
    }, []);

    // Fetch dữ liệu tương ứng khi thay đổi tab hoặc khi vừa đăng nhập
    useEffect(() => {
        if (isAuthenticated) {
            if (activeTab === 'projects') {
                fetchProjects();
            } else if (activeTab === 'subscribers') {
                fetchSubscribers();
            }
        }
    }, [isAuthenticated, activeTab]);

    // Lấy danh sách dự án
    const fetchProjects = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_URL}/api/projects`);
            if (response.ok) {
                const data = await response.json();
                setProjects(data);
            }
        } catch (error) {
            console.error("Lỗi fetch dự án:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // Lấy danh sách khách hàng đăng ký
    const fetchSubscribers = async () => {
        setIsLoadingSubscribers(true);
        try {
            const response = await fetch(`${API_URL}/api/subscribers`);
            if (response.ok) {
                const data = await response.json();
                setSubscribers(data);
            }
        } catch (error) {
            console.error("Lỗi fetch dữ liệu khách hàng:", error);
        } finally {
            setIsLoadingSubscribers(false);
        }
    };

    // Xử lý Đăng nhập
    const handleLogin = async (e) => {
        e.preventDefault();
        setLoginError('');
        setIsLoggingIn(true);

        try {
            const response = await fetch(`${API_URL}/api/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(loginForm)
            });
            const data = await response.json();

            if (response.ok && data.success) {
                setIsAuthenticated(true);
                localStorage.setItem('admin_logged_in', 'true');
            } else {
                setLoginError(data.message || 'Tài khoản hoặc mật khẩu không chính xác.');
            }
        } catch (error) {
            setLoginError('Không thể kết nối đến máy chủ.');
        } finally {
            setIsLoggingIn(false);
        }
    };

    // Xử lý Đăng xuất
    const handleLogout = () => {
        setIsAuthenticated(false);
        localStorage.removeItem('admin_logged_in');
        setLoginForm({ username: '', password: '' });
    };

    // Thêm hoặc Cập nhật Dự án
    const handleSubmitProject = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        const method = editingId ? 'PUT' : 'POST';
        const endpoint = editingId ? `${API_URL}/api/projects/${editingId}` : `${API_URL}/api/projects`;

        try {
            const response = await fetch(endpoint, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await response.json();

            if (response.ok && data.success) {
                setMessage({ type: 'success', text: editingId ? 'Cập nhật thành công!' : 'Thêm dự án mới thành công!' });
                setFormData(initialFormState);
                setIsModalOpen(false);
                setEditingId(null);
                fetchProjects();
            } else {
                setMessage({ type: 'error', text: data.message || 'Có lỗi xảy ra, vui lòng thử lại.' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Lỗi kết nối máy chủ.' });
        }
    };

    // Xóa dự án
    const handleDeleteProject = async (id) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa bài đăng dự án này không?')) return;

        try {
            const response = await fetch(`${API_URL}/api/projects/${id}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (response.ok && data.success) {
                alert('Xóa dự án thành công!');
                fetchProjects();
            } else {
                alert(data.message || 'Không thể xóa dự án.');
            }
        } catch (error) {
            alert('Lỗi kết nối máy chủ khi thực hiện xóa.');
        }
    };

    const openEditModal = (project) => {
        setEditingId(project.id);
        setFormData(project);
        setIsModalOpen(true);
    };

    const openAddModal = () => {
        setEditingId(null);
        setFormData(initialFormState);
        setIsModalOpen(true);
    };

    // --- GIAO DIỆN MÀN HÌNH ĐĂNG NHẬP ---
    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-neutral-100 dark:bg-neutral-950 p-4 font-sans selection:bg-blue-500/30">
                <div className="w-full max-w-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
                    <div className="text-center space-y-2">
                        <div className="inline-flex p-3 bg-blue-600/10 text-blue-600 rounded-2xl">
                            <Building2 className="w-8 h-8" />
                        </div>
                        <h1 className="text-xl sm:text-2xl font-black text-neutral-900 dark:text-white tracking-tight">HeliHomes Admin</h1>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 font-medium">Hệ thống quản lý thông tin nội bộ sàn BĐS</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                                <User className="w-3.5 h-3.5" /> Tài khoản Admin
                            </label>
                            <input
                                type="text" required
                                value={loginForm.username}
                                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                                placeholder="Nhập tên đăng nhập..."
                                className="w-full px-4 py-3 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-sm focus:outline-none focus:border-blue-500 text-neutral-900 dark:text-white transition-all"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                                <Lock className="w-3.5 h-3.5" /> Mật mã truy cập
                            </label>
                            <input
                                type="password" required
                                value={loginForm.password}
                                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                                placeholder="••••••••"
                                className="w-full px-4 py-3 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-sm focus:outline-none focus:border-blue-500 text-neutral-900 dark:text-white transition-all"
                            />
                        </div>

                        {loginError && (
                            <div className="p-3 text-xs font-semibold bg-red-500/10 text-red-600 dark:text-red-400 rounded-xl text-center">
                                {loginError}
                            </div>
                        )}

                        <button
                            type="submit" disabled={isLoggingIn}
                            className="w-full py-3.5 font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-2xl shadow-lg shadow-blue-600/20 active:scale-[0.99] transition-all disabled:opacity-50 text-sm"
                        >
                            {isLoggingIn ? 'Đang xác thực hệ thống...' : 'Đăng Nhập Quản Trị'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // --- GIAO DIỆN TRANG DASHBOARD CHÍNH ---
    return (
        <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 font-sans text-neutral-900 dark:text-neutral-100 flex flex-col md:flex-row">

            {/* THANH SIDEBAR BÊN TRÁI */}
            <aside className="w-full md:w-64 bg-white dark:bg-neutral-900 border-b md:border-b-0 md:border-r border-neutral-200 dark:border-neutral-800 p-5 flex flex-col justify-between shrink-0">
                <div className="space-y-6">
                    <div className="flex items-center gap-2.5 px-2">
                        <div className="p-2 bg-blue-600 text-white rounded-xl">
                            <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="font-black text-sm tracking-tight text-neutral-900 dark:text-white">HeliHomes Admin</h2>
                            <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Đang hoạt động</p>
                        </div>
                    </div>

                    <nav className="space-y-1">
                        <button
                            onClick={() => setActiveTab('projects')}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold rounded-xl transition-all ${activeTab === 'projects' ? 'bg-blue-600 text-white shadow-md' : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'}`}
                        >
                            <LayoutDashboard className="w-4 h-4" /> Quản Lý Bài Đăng BĐS
                        </button>
                        <button
                            onClick={() => setActiveTab('subscribers')}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold rounded-xl transition-all ${activeTab === 'subscribers' ? 'bg-blue-600 text-white shadow-md' : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'}`}
                        >
                            <Users className="w-4 h-4" /> Khách Hàng Đăng Ký
                        </button>
                    </nav>
                </div>

                <div className="pt-4 mt-4 border-t border-neutral-200 dark:border-neutral-800">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold text-red-600 hover:bg-red-500/10 rounded-xl transition-all"
                    >
                        <LogOut className="w-4 h-4" /> Đăng Xuất Hệ Thống
                    </button>
                </div>
            </aside>

            {/* VÙNG NỘI DUNG CHÍNH BÊN PHẢI */}
            <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 overflow-x-hidden">

                {/* TAB 1: QUẢN LÝ DỰ ÁN BẤT ĐỘNG SẢN */}
                {activeTab === 'projects' && (
                    <>
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-4">
                            <div>
                                <h1 className="text-xl font-black tracking-tight text-neutral-900 dark:text-white">Quản Lý Bài Đăng Dự Án</h1>
                                <p className="text-xs text-neutral-500 dark:text-neutral-400">Thêm, sửa, hoặc gỡ bỏ các căn hộ/dự án đang mở bán trên Landing Page.</p>
                            </div>
                            <button
                                onClick={openAddModal}
                                className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition-all flex items-center gap-1.5 shrink-0"
                            >
                                <Plus className="w-4 h-4" /> Thêm Bài Đăng Mới
                            </button>
                        </div>

                        {/* Danh sách các căn hộ hiển thị dạng bảng gọn gàng */}
                        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                                            <th className="px-4 py-3">Hình ảnh</th>
                                            <th className="px-4 py-3">Tên dự án / Vị trí</th>
                                            <th className="px-4 py-3">Mức giá</th>
                                            <th className="px-4 py-3">Thông số</th>
                                            <th className="px-4 py-3 text-right">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800 text-xs font-medium">
                                        {isLoading ? (
                                            <tr>
                                                <td colSpan="5" className="text-center py-8 text-neutral-500">Đang tải dữ liệu dự án từ máy chủ...</td>
                                            </tr>
                                        ) : projects.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" className="text-center py-8 text-neutral-500">Chưa có dự án nào được đăng tải. Hãy nhấn Thêm mới!</td>
                                            </tr>
                                        ) : (
                                            projects.map((project) => (
                                                <tr key={project.id} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-950/30 transition-colors">
                                                    <td className="px-4 py-3">
                                                        <img src={project.image} alt="" className="w-16 h-12 object-cover rounded-lg bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-800" />
                                                    </td>
                                                    <td className="px-4 py-3 space-y-0.5 max-w-[250px]">
                                                        <div className="font-bold text-neutral-900 dark:text-white truncate">{project.title}</div>
                                                        <div className="text-neutral-500 text-[11px] truncate">{project.location}</div>
                                                        <span className={`inline-block text-[9px] px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider ${project.type === 'sale' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
                                                            {project.type === 'sale' ? 'Mua Bán' : 'Cho Thuê'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 font-bold text-blue-600 dark:text-blue-400">{project.price}</td>
                                                    <td className="px-4 py-3 text-neutral-500 space-y-0.5">
                                                        <div>Diện tích: <span className="text-neutral-800 dark:text-neutral-200 font-semibold">{project.area}</span></div>
                                                        <div>Cấu trúc: <span className="text-neutral-800 dark:text-neutral-200 font-semibold">{project.bedrooms}PN - {project.bathrooms}WC</span></div>
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            <button onClick={() => openEditModal(project)} className="p-2 text-neutral-500 hover:text-blue-600 bg-neutral-100 hover:bg-blue-500/10 dark:bg-neutral-800 rounded-xl transition-all">
                                                                <Edit className="w-3.5 h-3.5" />
                                                            </button>
                                                            <button onClick={() => handleDeleteProject(project.id)} className="p-2 text-neutral-500 hover:text-red-600 bg-neutral-100 hover:bg-red-500/10 dark:bg-neutral-800 rounded-xl transition-all">
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}

                {/* TAB 2: QUẢN LÝ KHÁCH HÀNG ĐĂNG KÝ NHẬN TIN */}
                {activeTab === 'subscribers' && (
                    <>
                        <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
                            <h1 className="text-xl font-black tracking-tight text-neutral-900 dark:text-white">Danh Sách Khách Hàng Đăng Ký</h1>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">Xem đầy đủ thông tin chi tiết của khách hàng để lại từ Form liên hệ chân trang.</p>
                        </div>

                        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-sm mt-4">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-neutral-50 dark:bg-neutral-950 border-b border-neutral-200 dark:border-neutral-800 text-[10px] font-bold text-neutral-500 uppercase tracking-wider">
                                            <th className="px-6 py-3.5 w-12 text-center">STT</th>
                                            <th className="px-6 py-3.5">Họ và Tên</th>
                                            <th className="px-6 py-3.5">Số điện thoại</th>
                                            <th className="px-6 py-3.5">Địa chỉ Email</th>
                                            <th className="px-6 py-3.5">Dự án quan tâm</th>
                                            <th className="px-6 py-3.5">Lời nhắn / Ghi chú</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800 text-xs font-medium">
                                        {isLoadingSubscribers ? (
                                            <tr>
                                                <td colSpan="6" className="text-center py-8 text-neutral-500">Đang đồng bộ danh sách khách hàng...</td>
                                            </tr>
                                        ) : subscribers.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="text-center py-8 text-neutral-500">Chưa có khách hàng nào điền form đăng ký tư vấn.</td>
                                            </tr>
                                        ) : (
                                            subscribers.map((sub, index) => (
                                                <tr key={sub.id || index} className="hover:bg-neutral-50/50 dark:hover:bg-neutral-950/30 transition-colors">
                                                    {/* Số thứ tự */}
                                                    <td className="px-6 py-4 text-center text-neutral-400 font-bold">{index + 1}</td>

                                                    {/* Họ Tên */}
                                                    <td className="px-6 py-4">
                                                        <div className="font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                                                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                                            {sub.name}
                                                        </div>
                                                    </td>

                                                    {/* Số điện thoại */}
                                                    <td className="px-6 py-4">
                                                        {sub.phone ? (
                                                            <a href={`tel:${sub.phone}`} className="text-neutral-800 dark:text-neutral-200 font-semibold hover:text-blue-600 flex items-center gap-1">
                                                                <Phone className="w-3.5 h-3.5 text-neutral-400" /> {sub.phone}
                                                            </a>
                                                        ) : (
                                                            <span className="text-neutral-400 italic">Chưa cung cấp</span>
                                                        )}
                                                    </td>

                                                    {/* Email */}
                                                    <td className="px-6 py-4">
                                                        <a href={`mailto:${sub.email}`} className="text-neutral-500 dark:text-neutral-400 hover:text-blue-600 flex items-center gap-1.5 underline underline-offset-4 decoration-neutral-300 dark:decoration-neutral-700">
                                                            <Mail className="w-3.5 h-3.5 shrink-0 text-neutral-400" /> {sub.email}
                                                        </a>
                                                    </td>

                                                    {/* Dự án quan tâm */}
                                                    <td className="px-6 py-4">
                                                        <span className="inline-flex items-center text-[10px] font-bold px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 max-w-[200px] truncate">
                                                            {sub.project_interest || "Tất cả dự án"}
                                                        </span>
                                                    </td>

                                                    {/* Lời nhắn từ khách hàng */}
                                                    <td className="px-6 py-4 max-w-[280px]">
                                                        {sub.note ? (
                                                            <p className="text-neutral-600 dark:text-neutral-400 break-words italic flex items-start gap-1.5 line-clamp-2 hover:line-clamp-none transition-all duration-300">
                                                                <MessageSquare className="w-3.5 h-3.5 shrink-0 mt-0.5 text-neutral-400" />
                                                                "{sub.note}"
                                                            </p>
                                                        ) : (
                                                            <span className="text-neutral-400 italic">Không có ghi chú</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}
            </main>

            {/* MODAL POPUP THÊM / SỬA DỰ ÁN */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl p-6 shadow-2xl space-y-4">
                        <div className="flex justify-between items-center border-b border-neutral-200 dark:border-neutral-800 pb-3">
                            <h3 className="text-base font-black text-neutral-900 dark:text-white">
                                {editingId ? 'Chỉnh sửa thông tin bài viết' : 'Đăng tải dự án BĐS mới'}
                            </h3>
                            <button onClick={() => setIsModalOpen(false)} className="p-1.5 text-neutral-400 hover:text-neutral-600 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-xl transition-all">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmitProject} className="space-y-4 text-xs font-semibold">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-neutral-600 dark:text-neutral-400">Tên dự án / Căn hộ</label>
                                    <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-neutral-600 dark:text-neutral-400">Vị trí địa lý</label>
                                    <input type="text" required value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-neutral-600 dark:text-neutral-400">Mức giá hiển thị</label>
                                    <input type="text" required placeholder="Ví dụ: Từ 3.2 Tỷ" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-neutral-600 dark:text-neutral-400">Hình thức giao dịch</label>
                                    <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white focus:outline-none">
                                        <option value="sale">Mua bán</option>
                                        <option value="rent">Cho thuê</option>
                                    </select>
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-neutral-600 dark:text-neutral-400">Trạng thái bán</label>
                                    <input type="text" required value={formData.statusText} onChange={(e) => setFormData({ ...formData, statusText: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-neutral-600 dark:text-neutral-400">Diện tích khuyên dùng</label>
                                    <input type="text" required placeholder="Ví dụ: 68m² - 95m²" value={formData.area} onChange={(e) => setFormData({ ...formData, area: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-neutral-600 dark:text-neutral-400">Số phòng ngủ</label>
                                    <input type="number" required value={formData.bedrooms} onChange={(e) => setFormData({ ...formData, bedrooms: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-neutral-600 dark:text-neutral-400">Số phòng tắm/WC</label>
                                    <input type="number" required value={formData.bathrooms} onChange={(e) => setFormData({ ...formData, bathrooms: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white" />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-neutral-600 dark:text-neutral-400">Link hình ảnh sản phẩm</label>
                                <input type="url" required value={formData.image} onChange={(e) => setFormData({ ...formData, image: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white" />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-neutral-600 dark:text-neutral-400">Khẩu hiệu quảng cáo (Tagline ngắn)</label>
                                <input type="text" value={formData.tagline} onChange={(e) => setFormData({ ...formData, tagline: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white" />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-neutral-600 dark:text-neutral-400">Mô tả chi tiết dự án</label>
                                <textarea rows="3" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white" />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="space-y-1.5">
                                    <label className="text-neutral-600 dark:text-neutral-400">Tiện ích nội khu</label>
                                    <input type="text" placeholder="Hồ bơi, Công viên..." value={formData.amenities} onChange={(e) => setFormData({ ...formData, amenities: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-neutral-600 dark:text-neutral-400">Tình trạng bàn giao</label>
                                    <input type="text" placeholder="Hoàn thiện cơ bản" value={formData.handover} onChange={(e) => setFormData({ ...formData, handover: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white" />
                                </div>
                                <div className="space-y-1.5">
                                    <label className="text-neutral-600 dark:text-neutral-400">Pháp lý dự án</label>
                                    <input type="text" placeholder="Sổ hồng lâu dài" value={formData.legal} onChange={(e) => setFormData({ ...formData, legal: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-neutral-900 dark:text-white" />
                                </div>
                            </div>

                            {message.text && (
                                <div className={`p-3 rounded-xl font-semibold text-center ${message.type === 'success' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'}`}>
                                    {message.text
                                    }</div>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 font-semibold bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 text-neutral-700 dark:text-neutral-300 rounded-xl transition-colors">
                                    Hủy Bỏ
                                </button>
                                <button type="submit" className="flex-1 py-2.5 font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5">
                                    <Save className="w-4 h-4" /> Lưu thông tin
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}