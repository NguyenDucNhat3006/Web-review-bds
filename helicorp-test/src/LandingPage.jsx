import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import {
    Sun, Moon, Home, Building2, MapPin, DollarSign,
    Bed, Bath, Maximize, CheckCircle, Phone, Mail,
    User, Calendar, X, ArrowUpRight, Search, ShieldCheck, Star
} from 'lucide-react';
import API_URL from './config/api';

export default function LandingPage() {
    // State dữ liệu API
    const [projects, setProjects] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const [darkMode, setDarkMode] = useState(false);
    const [filterType, setFilterType] = useState('all'); // all, sale, rent
    const [selectedProject, setSelectedProject] = useState(null);

    // State xử lý Form đăng ký tư vấn
    const [formData, setFormData] = useState({ name: '', phone: '', email: '', projectInterest: 'Tất cả dự án', note: '' });
    const [formStatus, setFormStatus] = useState({ type: '', msg: '' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // LẤY DỮ LIỆU TỪ API KHI TRANG VỪA LOAD
    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const res = await fetch(`${API_URL}/api/projects`);
                if (res.ok) {
                    const data = await res.json();
                    setProjects(data);
                }
            } catch (error) {
                console.error("Lỗi lấy dữ liệu dự án:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProjects();
    }, []);

    useEffect(() => {
        if (darkMode) document.documentElement.classList.add('dark');
        else document.documentElement.classList.remove('dark');
    }, [darkMode]);

    // Bộ lọc danh sách dự án dựa trên nút bấm (Mua bán / Cho thuê)
    const filteredProjects = projects.filter(project => {
        if (filterType === 'all') return true;
        return project.type === filterType;
    });

    // Xử lý nộp Form đăng ký tư vấn
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.phone) {
            setFormStatus({ type: 'error', msg: 'Vui lòng điền Họ tên và Số điện thoại chính xác.' });
            return;
        }

        setIsSubmitting(true);
        setFormStatus({ type: '', msg: '' });

        try {
            const response = await fetch(`${API_URL}/api/subscribe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    phone: formData.phone,
                    email: formData.email || `${formData.phone}@realestate.com`,
                    note: `SĐT: ${formData.phone} | Quan tâm: ${formData.projectInterest} | Lời nhắn: ${formData.note}`
                })
            });

            const data = await response.json();
            if (response.ok || data.success) {
                setFormStatus({ type: 'success', msg: 'Đăng ký thành công! Chuyên viên tư vấn sẽ liên hệ lại Nhật trong 5 phút nữa.' });
                setFormData({ name: '', phone: '', email: '', projectInterest: 'Tất cả dự án', note: '' });
            } else {
                setFormStatus({ type: 'error', msg: data.message || 'Hệ thống đang bận, vui lòng thử lại sau.' });
            }
        } catch (error) {
            setFormStatus({ type: 'error', msg: 'Lỗi kết nối máy chủ.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const openConsultationWithProject = (projectTitle) => {
        setFormData(prev => ({ ...prev, projectInterest: projectTitle }));
        setSelectedProject(null);
        const contactSection = document.getElementById('consultation-form');
        if (contactSection) contactSection.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 font-sans transition-colors duration-300">
            <Helmet>
                <title>NguyenThamHomes - Tư Vấn Căn Hộ Chung Cư Cao Cấp & Cho Thuê Giá Tốt</title>
                <meta name="description" content="Hệ thống phân phối, chuyển nhượng và cho thuê căn hộ chung cư cao cấp hàng đầu. Hỗ trợ xem nhà mẫu 24/7, pháp lý chuẩn chỉnh." />
            </Helmet>

            {/* HEADER & THAY ĐỔI CHẾ ĐỘ SÁNG TỐI */}
            <header className="sticky top-0 z-40 backdrop-blur-md bg-white/70 dark:bg-neutral-950/70 border-b border-neutral-200 dark:border-neutral-900 transition-colors">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex justify-between items-center">
                    <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-blue-600 dark:text-blue-400">
                        <Building2 className="w-6 h-6 text-amber-500" />
                        NGUYENTHAM<span className="text-neutral-900 dark:text-white">HOMES</span>
                    </div>

                    <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
                        <a href="#hero" className="hover:text-blue-500 transition-colors">Giới Thiệu</a>
                        <a href="#projects-section" className="hover:text-blue-500 transition-colors">Dự Án Nổi Bật</a>
                        <a href="#consultation-form" className="hover:text-blue-500 transition-colors">Đăng Ký Tư Vấn</a>
                    </nav>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setDarkMode(!darkMode)}
                            aria-label="Chuyển đổi giao diện sáng tối"
                            className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:scale-105 transition-all text-amber-500 dark:text-yellow-400"
                        >
                            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                        </button>
                        <a
                            href="#consultation-form"
                            className="hidden sm:inline-flex bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-blue-500/20 dark:shadow-none"
                        >
                            Đặt Lịch Hẹn
                        </a>
                    </div>
                </div>
            </header>

            {/* BANNER MỞ ĐẦU VÀ GIỚI THIỆU (HERO SECTION) */}
            <section id="hero" className="relative pt-10 pb-20 md:py-28 overflow-hidden bg-gradient-to-b from-blue-50/50 via-transparent to-transparent dark:from-neutral-900/40 dark:to-transparent">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

                    {/* Cột chữ giới thiệu */}
                    <div className="lg:col-span-7 text-center lg:text-left space-y-6">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            Đơn vị phân phối chiến lược F1 uy tín
                        </div>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight max-w-2xl mx-auto lg:mx-0">
                            Tìm Kiếm Không Gian Sống <br className="hidden sm:inline" />
                            <span className="bg-gradient-to-r from-blue-600 to-amber-500 bg-clip-text text-transparent">Lý Tưởng & Thịnh Vượng</span>
                        </h1>
                        <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-400 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                            Chào mừng quý khách đến với dịch vụ tư vấn bất động sản chuyên nghiệp của NguyenThamHomes. Chúng tôi hỗ trợ tìm kiếm, mua bán chuyển nhượng và cho thuê căn hộ chung cư cao cấp tại các vị trí đắc địa với giỏ hàng độc quyền, pháp lý minh bạch và ưu đãi chiết khấu tốt nhất thị trường.
                        </p>

                        {/* Khối cam kết nhanh */}
                        <div className="grid grid-cols-3 gap-4 pt-4 max-w-md mx-auto lg:mx-0 text-left">
                            <div className="space-y-1 border-l-2 border-blue-500 pl-3">
                                <div className="text-xl font-bold">100%</div>
                                <div className="text-[11px] text-neutral-500 font-medium">Giỏ hàng sạch pháp lý</div>
                            </div>
                            <div className="space-y-1 border-l-2 border-amber-500 pl-3">
                                <div className="text-xl font-bold">24/7</div>
                                <div className="text-[11px] text-neutral-500 font-medium">Hỗ trợ xem căn hộ mẫu</div>
                            </div>
                            <div className="space-y-1 border-l-2 border-emerald-500 pl-3">
                                <div className="text-xl font-bold">0 Đ</div>
                                <div className="text-[11px] text-neutral-500 font-medium">Miễn phí môi giới thuê</div>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-4 justify-center lg:justify-start pt-4">
                            <a href="#projects-section" className="bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 font-semibold text-sm px-6 py-3 rounded-xl transition-all shadow-md">
                                Xem Giỏ Hàng Căn Hộ
                            </a>
                            <a href="#consultation-form" className="border border-neutral-300 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-900 font-semibold text-sm px-6 py-3 rounded-xl transition-all flex items-center gap-1.5">
                                Nhận Bảng Giá Chi Tiết
                                <ArrowUpRight className="w-4 h-4" />
                            </a>
                        </div>
                    </div>

                    {/* Cột hình ảnh minh họa banner sang trọng */}
                    <div className="lg:col-span-5 relative">
                        <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 to-amber-500/20 blur-3xl -z-10 rounded-full scale-95" />
                        <div className="border border-neutral-200 dark:border-neutral-800 p-2.5 rounded-3xl bg-white dark:bg-neutral-900 shadow-2xl">
                            <img
                                src="https://cdn.phototourl.com/free/2026-07-06-df01e6fb-d660-47e6-b8f7-36946f190ba3.jpg"
                                alt="Căn hộ chung cư cao cấp hiện đại"
                                className="w-full h-[320px] sm:h-[380px] object-cover rounded-2xl"
                            />
                        </div>
                        {/* Card nhỏ trang trí nổi lên */}
                        <div className="absolute -bottom-6 -left-6 bg-white dark:bg-neutral-900 p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-xl hidden sm:flex items-center gap-3">
                            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
                                <ShieldCheck className="w-6 h-6" />
                            </div>
                            <div>
                                <h4 className="text-xs font-bold">Cam kết từ Chuyên Viên</h4>
                                <p className="text-[10px] text-neutral-500">Thông tin chuẩn xác, bảo mật</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* DANH SÁCH CÁC DỰ ÁN CHUNG CƯ */}
            <section id="projects-section" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-t border-neutral-200 dark:border-neutral-900">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
                    <div className="space-y-2">
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Dự Án Căn Hộ Nổi Bật</h2>
                        <p className="text-sm text-neutral-500 max-w-xl">
                            Bấm vào từng căn hộ để xem chi tiết thông số bàn giao, hình ảnh thực tế, tiện ích đi kèm và chính sách thanh toán cụ thể.
                        </p>
                    </div>

                    {/* Bộ lọc dự án tab */}
                    <div className="inline-flex p-1 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl self-start md:self-end">
                        <button
                            onClick={() => setFilterType('all')}
                            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${filterType === 'all' ? 'bg-white dark:bg-neutral-800 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200'}`}
                        >
                            Tất Cả
                        </button>
                        <button
                            onClick={() => setFilterType('sale')}
                            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${filterType === 'sale' ? 'bg-white dark:bg-neutral-800 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200'}`}
                        >
                            Mua Bán
                        </button>
                        <button
                            onClick={() => setFilterType('rent')}
                            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${filterType === 'rent' ? 'bg-white dark:bg-neutral-800 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200'}`}
                        >
                            Cho Thuê
                        </button>
                    </div>
                </div>

                {/* Grid hiển thị danh sách căn hộ */}
                {isLoading ? (
                    <div className="text-center py-12 text-sm text-neutral-500">Đang tải dữ liệu từ máy chủ...</div>
                ) : filteredProjects.length === 0 ? (
                    <div className="text-center py-12 text-sm text-neutral-500 border border-dashed border-neutral-300 dark:border-neutral-700 rounded-2xl">
                        Hiện chưa có dự án nào trong mục này.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {filteredProjects.map((project) => (
                            <div
                                key={project.id}
                                className="group bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-300 flex flex-col"
                            >
                                <div className="relative overflow-hidden h-52 sm:h-60 bg-neutral-200 dark:bg-neutral-800 shrink-0">
                                    <img
                                        src={project.image}
                                        alt={project.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        loading="lazy"
                                    />
                                    <div className="absolute top-4 left-4 flex gap-2">
                                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md text-white ${project.type === 'sale' ? 'bg-amber-600' : 'bg-blue-600'}`}>
                                            {project.type === 'sale' ? 'Mua Bán' : 'Cho Thuê'}
                                        </span>
                                        {project.statusText && (
                                            <span className="text-[10px] font-bold px-2.5 py-1 rounded-md bg-neutral-900/80 backdrop-blur-sm text-white">
                                                {project.statusText}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex items-center text-xs text-neutral-400 dark:text-neutral-500 gap-1">
                                            <MapPin className="w-3.5 h-3.5 shrink-0 text-neutral-400" />
                                            <span className="truncate">{project.location}</span>
                                        </div>
                                        <h3 className="font-bold text-lg leading-snug group-hover:text-blue-500 transition-colors line-clamp-1">
                                            {project.title}
                                        </h3>
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                                            {project.tagline}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-3 gap-2 border-t border-b border-neutral-100 dark:border-neutral-800/60 py-3 text-xs font-medium text-neutral-500 dark:text-neutral-400">
                                        <div className="flex items-center gap-1">
                                            <Maximize className="w-3.5 h-3.5 text-neutral-400" />
                                            <span>{project.area}</span>
                                        </div>
                                        <div className="flex items-center gap-1 justify-center">
                                            <Bed className="w-3.5 h-3.5 text-neutral-400" />
                                            <span>{project.bedrooms} PN</span>
                                        </div>
                                        <div className="flex items-center gap-1 justify-end">
                                            <Bath className="w-3.5 h-3.5 text-neutral-400" />
                                            <span>{project.bathrooms} WC</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-2">
                                        <div>
                                            <div className="text-[10px] text-neutral-400 dark:text-neutral-500 uppercase font-bold tracking-wider">Mức giá</div>
                                            <div className="text-lg font-extrabold text-blue-600 dark:text-blue-400">{project.price}</div>
                                        </div>
                                        <button
                                            onClick={() => setSelectedProject(project)}
                                            className="text-xs font-bold bg-neutral-100 dark:bg-neutral-800 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 dark:hover:text-white px-4 py-2.5 rounded-xl transition-all"
                                        >
                                            Xem Chi Tiết
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* POPUP CHI TIẾT DỰ ÁN KHI NHẤN VÀO (MODAL VIEW) */}
            {selectedProject && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto shadow-2xl relative">

                        <button
                            onClick={() => setSelectedProject(null)}
                            className="absolute top-4 right-4 z-10 p-1.5 rounded-lg bg-neutral-100/80 dark:bg-neutral-800/80 hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors text-neutral-700 dark:text-neutral-300"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        <div className="h-48 sm:h-64 relative bg-neutral-100 dark:bg-neutral-800">
                            <img
                                src={selectedProject.image}
                                alt={selectedProject.title}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                            <div className="absolute bottom-4 left-5 right-5 text-white">
                                <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-600 text-white mb-1 inline-block`}>
                                    {selectedProject.type === 'sale' ? 'Mua Bán Căn Hộ' : 'Căn Hộ Cho Thuê'}
                                </span>
                                <h4 className="text-base sm:text-xl font-bold leading-tight">{selectedProject.title}</h4>
                            </div>
                        </div>

                        <div className="p-5 sm:p-6 space-y-6">

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-neutral-50 dark:bg-neutral-800/40 p-3.5 rounded-xl text-center text-xs">
                                <div>
                                    <div className="text-neutral-400 dark:text-neutral-500 font-medium mb-0.5">Mức Giá</div>
                                    <div className="font-bold text-blue-600 dark:text-blue-400 text-sm">{selectedProject.price}</div>
                                </div>
                                <div>
                                    <div className="text-neutral-400 dark:text-neutral-500 font-medium mb-0.5">Diện Tích</div>
                                    <div className="font-bold text-neutral-800 dark:text-neutral-200 text-sm">{selectedProject.area}</div>
                                </div>
                                <div>
                                    <div className="text-neutral-400 dark:text-neutral-500 font-medium mb-0.5">Thiết Kế</div>
                                    <div className="font-bold text-neutral-800 dark:text-neutral-200 text-sm">{selectedProject.bedrooms} PN / {selectedProject.bathrooms} WC</div>
                                </div>
                                <div>
                                    <div className="text-neutral-400 dark:text-neutral-500 font-medium mb-0.5">Pháp Lý</div>
                                    <div className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">{selectedProject.legal}</div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h5 className="text-sm font-bold border-l-3 border-blue-500 pl-2">Tổng Quan Dự Án</h5>
                                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed text-justify whitespace-pre-line">
                                    {selectedProject.description}
                                </p>
                            </div>

                            {selectedProject.amenities && (
                                <div className="space-y-2">
                                    <h5 className="text-sm font-bold border-l-3 border-amber-500 pl-2">Tiện Ích Đặc Quyền</h5>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                        {/* Tách chuỗi tiện ích thành mảng dựa trên dấu phẩy */}
                                        {(typeof selectedProject.amenities === 'string' ? selectedProject.amenities.split(',') : []).map((amenity, index) => (
                                            <div key={index} className="flex items-center gap-1.5 text-xs text-neutral-600 dark:text-neutral-400">
                                                <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                                <span>{amenity.trim()}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="text-xs text-neutral-500 dark:text-neutral-400 border-t border-neutral-100 dark:border-neutral-800 pt-4 flex flex-col sm:flex-row justify-between gap-2">
                                <div><strong>Thời gian bàn giao:</strong> {selectedProject.handover}</div>
                                <div><strong>Vị trí:</strong> {selectedProject.location}</div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setSelectedProject(null)}
                                    className="flex-1 text-xs font-semibold py-3 border border-neutral-200 dark:border-neutral-800 rounded-xl hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
                                >
                                    Đóng Lại
                                </button>
                                <button
                                    onClick={() => openConsultationWithProject(selectedProject.title)}
                                    className="flex-1 text-xs font-bold py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition-all text-center"
                                >
                                    Nhận Báo Giá & Xem Nhà Mẫu
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            )}

            {/* CUỐI CÙNG LÀ FORM ĐĂNG KÝ TƯ VẤN NHẬN BẢNG GIÁ (REGISTRATION FORM) */}
            <section id="consultation-form" className="max-w-xl mx-auto px-4 sm:px-6 py-16 scroll-mt-10">
                <div className="border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 sm:p-8 bg-white dark:bg-neutral-900 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-500 via-amber-500 to-emerald-500" />

                    <div className="text-center space-y-2 mb-6">
                        <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Đăng Ký Tư Vấn & Nhận Ưu Đãi</h2>
                        <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                            Để lại thông tin chính xác, Nhật sẽ gửi bảng giá gốc kèm danh sách căn hộ cắt lỗ tốt nhất qua Zalo trong ít phút.
                        </p>
                    </div>

                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label htmlFor="name-input" className="text-xs font-bold text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                                <User className="w-3.5 h-3.5 text-neutral-400" />
                                Họ và Tên quý khách <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="name-input"
                                type="text"
                                name="name"
                                required
                                value={formData.name}
                                onChange={handleInputChange}
                                placeholder="Ví dụ: Nguyễn Văn A"
                                className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:border-blue-500 text-neutral-900 dark:text-white placeholder-neutral-400"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label htmlFor="phone-input" className="text-xs font-bold text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                                    <Phone className="w-3.5 h-3.5 text-neutral-400" />
                                    Số điện thoại (Zalo) <span className="text-red-500">*</span>
                                </label>
                                <input
                                    id="phone-input"
                                    type="tel"
                                    name="phone"
                                    required
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    placeholder="Ví dụ: 0987xxxxxx"
                                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:border-blue-500 text-neutral-900 dark:text-white placeholder-neutral-400"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="email-input" className="text-xs font-bold text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                                    <Mail className="w-3.5 h-3.5 text-neutral-400" />
                                    Địa chỉ Email
                                </label>
                                <input
                                    id="email-input"
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    placeholder="name@example.com"
                                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:border-blue-500 text-neutral-900 dark:text-white placeholder-neutral-400"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="interest-select" className="text-xs font-bold text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                                <Home className="w-3.5 h-3.5 text-neutral-400" />
                                Căn hộ quý khách đang quan tâm
                            </label>
                            <select
                                id="interest-select"
                                name="projectInterest"
                                value={formData.projectInterest}
                                onChange={handleInputChange}
                                className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:border-blue-500 text-neutral-900 dark:text-white cursor-pointer"
                            >
                                <option value="Tất cả dự án">Tất cả dự án (Nhận bảng giá tổng hợp)</option>
                                {/* Dữ liệu được duyệt từ API (projects) thay vì mảng tĩnh */}
                                {projects.map(p => (
                                    <option key={p.id} value={p.title}>{p.title}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="note-input" className="text-xs font-bold text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                                Yêu cầu cụ thể hoặc Thời gian muốn xem nhà
                            </label>
                            <textarea
                                id="note-input"
                                name="note"
                                rows={3}
                                value={formData.note}
                                onChange={handleInputChange}
                                placeholder="Ví dụ: Muốn xem nhà mẫu vào sáng Thứ Bảy tuần này, cần tìm căn tầng cao hướng mát..."
                                className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 focus:outline-none focus:border-blue-500 text-neutral-900 dark:text-white placeholder-neutral-400 resize-none"
                            />
                        </div>

                        {formStatus.msg && (
                            <div className={`p-3 rounded-xl text-xs font-semibold text-center ${formStatus.type === 'success'
                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                    : 'bg-red-500/10 text-red-600 dark:text-red-400'
                                }`}>
                                {formStatus.msg}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                        >
                            {isSubmitting ? 'Đang gửi thông tin...' : 'Gửi Yêu Cầu Tư Vấn Ngay'}
                        </button>

                        <a
                            href="https://www.facebook.com/xam.bepco"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                        >
                            Liên hệ qua Facebook
                        </a>
                    </form>
                </div>
            </section>

            {/* FOOTER BẤT ĐỘNG SẢN CHUYÊN NGHIỆP */}
            <footer className="max-w-6xl mx-auto px-4 sm:px-6 py-8 text-[11px] text-neutral-400 dark:text-neutral-500 font-normal border-t border-neutral-200 dark:border-neutral-900 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
                    <div>
                        <div className="font-bold text-neutral-700 dark:text-neutral-300">Hệ thống phân phối Bất Động Sản NguyenThamHomes</div>
                        <p className="mt-1 text-neutral-500">VP Đại Diện: 100 đường N3A , khu đô thị The Global , Đỗ Xuân Hợp, Bình Trưng , TP. Hồ Chí Minh.</p>
                    </div>
                    <div className="flex gap-4 font-medium text-neutral-500">
                        <span>Hotline: 0968 948 664</span>
                        <span>Email: nguyenthihongtham1196@gmail.com</span>
                    </div>
                </div>
                <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800 text-center text-[10px] text-neutral-500">
                    Bản quyền © 2026 NGUYENTHAMHOMES. Toàn bộ thông tin, hình ảnh dự án được cập nhật chính xác trực tiếp từ chủ đầu tư.
                </div>
            </footer>
        </div>
    );
}