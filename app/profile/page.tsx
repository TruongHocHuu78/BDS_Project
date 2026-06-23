"use client";
import React, { useState, useEffect } from 'react';
import {
  User, Mail, Phone, Shield, Package,
  ChevronRight, LogOut, CheckCircle2, Clock,
  MapPin, CircleDollarSign, Loader2, Home,
  Bell
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('portfolio');
  const [user, setUser] = useState<any>(null);
  const [myCollabs, setMyCollabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: ''
  });
  const [isChangingPass, setIsChangingPass] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isFetchingNoti, setIsFetchingNoti] = useState(false);
  const fetchNotifications = async () => {
    setIsFetchingNoti(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://127.0.0.1:8000/api/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setNotifications(data);
    } catch (error) {
      toast.error("Không thể tải thông báo");
    } finally {
      setIsFetchingNoti(false);
    }
  };

  // Hàm đánh dấu 1 thông báo là đã đọc
  const markSingleAsRead = async (id: number) => {
    try {
      const token = localStorage.getItem('token');
      await fetch(`http://127.0.0.1:8000/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
    } catch (error) {
      console.error("Lỗi cập nhật thông báo");
    }
  };

  // Gọi fetch khi chuyển sang tab thông báo
  useEffect(() => {
    if (activeTab === 'notifications') {
      fetchNotifications();
    }
  }, [activeTab]);
  // State cho form chỉnh sửa
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    gender: 'Nam',
    province: '',
    district: '',
    ward: '',
    address: ''
  });

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [userRes, collabRes] = await Promise.all([
        fetch('http://127.0.0.1:8000/api/me', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('http://127.0.0.1:8000/api/my-collaborations', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      const userData = await userRes.json();
      const collabData = await collabRes.json();

      setUser(userData);
      setMyCollabs(collabData.data || []);
      console.log({ userData });
      // Khởi tạo form data từ dữ liệu user
      setFormData({
        name: userData.name || '',
        phone: userData.phone || '',
        gender: userData.gender || 'Nam',
        province: userData.province_id || '',
        district: userData.district_id || '',
        ward: userData.ward_id || '',
        address: userData.address || ''
      });
    } catch (error) {
      toast.error("Không thể tải thông tin profile");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    setIsUpdating(true);
    try {
      const token = localStorage.getItem('token');

      // Lọc bỏ các trường rỗng ở client trước khi gửi đi
      const cleanData = Object.fromEntries(
        Object.entries(formData).filter(([_, value]) => value !== "" && value !== null)
      );

      const res = await fetch('http://127.0.0.1:8000/api/user/update', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(cleanData)
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        // Cập nhật lại form với data mới từ server để đồng bộ
        setFormData({
          name: data.user.name || '',
          phone: data.user.phone || '',
          gender: data.user.gender || 'Nam',
          province: data.user.province || '',
          district: data.user.district || '',
          ward: data.user.ward || '',
          address: data.user.address || ''
        });
        toast.success("Cập nhật hồ sơ thành công!");
      } else {
        toast.error("Cập nhật thất bại");
      }
    } catch (error) {
      toast.error("Lỗi kết nối server");
    } finally {
      setIsUpdating(false);
    }
  };
  const handleChangePassword = async () => {
    if (!passwordData.new_password || passwordData.new_password !== passwordData.new_password_confirmation) {
      toast.error("Mật khẩu mới không khớp!");
      return;
    }

    setIsChangingPass(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://127.0.0.1:8000/api/user/change-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(passwordData)
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Đổi mật khẩu thành công!");
        setPasswordData({ current_password: '', new_password: '', new_password_confirmation: '' });
        setActiveTab('info'); // Chuyển về tab thông tin sau khi xong
      } else {
        if (res.status === 422 && data.errors) {
          const firstError = Object.values(data.errors)[0] as string[];
          toast.error(firstError[0]);
        } else {
          toast.error(data.message || "Đổi mật khẩu thất bại");
        }
      }
    } catch (error) {
      toast.error("Lỗi kết nối server");
    } finally {
      setIsChangingPass(false);
    }
  };
  const handleLogout = () => {
    localStorage.removeItem("token");
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    document.cookie = "role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    window.location.href = "/login";
  };
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <Loader2 className="animate-spin text-blue-600" size={40} />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* CỘT TRÁI: SIDEBAR */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100">
              <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 bg-gradient-to-tr from-[#0f172a] to-blue-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mb-4 shadow-xl">
                  {user?.name?.charAt(0)}
                </div>
                <h2 className="text-xl font-bold text-slate-800">{user?.name}</h2>
                <p className="text-sm text-slate-400 font-medium uppercase tracking-widest mt-1">
                  {user?.role === 'admin' ? 'Quản trị viên' : 'Cộng tác viên'}
                </p>

                <div className="mt-6 flex gap-2">
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded-full border border-emerald-100 flex items-center gap-1">
                    <Shield size={10} /> Đã xác thực
                  </span>
                </div>
              </div>

              <div className="mt-10 space-y-2">
                <MenuBtn
                  active={activeTab === 'portfolio'}
                  onClick={() => setActiveTab('portfolio')}
                  icon={<Package size={18} />}
                  label="Giỏ hàng đối tác"
                />
                <MenuBtn
                  active={activeTab === 'info'}
                  onClick={() => setActiveTab('info')}
                  icon={<User size={18} />}
                  label="Thông tin cá nhân"
                />
                <MenuBtn
                  active={activeTab === 'password'}
                  onClick={() => setActiveTab('password')}
                  icon={<Shield size={18} />}
                  label="Đổi mật khẩu"
                />
                <MenuBtn
                  active={activeTab === 'notifications'}
                  onClick={() => setActiveTab('notifications')}
                  icon={<Bell size={18} />}
                  label="Thông báo"
                />
                <button onClick={handleLogout} className="w-full flex items-center justify-between p-4 rounded-2xl text-red-500 hover:bg-red-50 transition-all font-bold text-sm">
                  <div className="flex items-center gap-3"><LogOut size={18} /> Đăng xuất</div>
                </button>
              </div>
            </div>
          </div>

          {/* CỘT PHẢI: NỘI DUNG */}
          <div className="lg:col-span-8">
            {activeTab === 'portfolio' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between px-2">
                  <h3 className="text-2xl font-bold text-slate-800 uppercase tracking-tight">Giỏ hàng của bạn</h3>
                  <span className="text-xs font-bold text-slate-400 bg-white px-4 py-2 rounded-full border border-slate-100 shadow-sm">
                    {myCollabs.filter((c: any) => c.status === 'success').length} Sản phẩm đã chốt
                  </span>
                </div>

                {myCollabs.length === 0 ? (
                  <div className="bg-white rounded-[32px] p-20 text-center border-2 border-dashed border-slate-200">
                    <Package className="mx-auto text-slate-200 mb-4" size={48} />
                    <p className="text-slate-400 font-medium">Bạn chưa có sản phẩm nào trong giỏ hàng.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {myCollabs.map((collab: any) => (
                      <CollabCard key={collab.id} collab={collab} />
                    ))}
                  </div>
                )}
              </div>
            )}
            {activeTab === 'info' && (
              <div className="bg-white rounded-[32px] p-8 md:p-10 shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-bold text-slate-800">Cập nhật hồ sơ</h3>
                  <button
                    onClick={handleUpdateProfile}
                    disabled={isUpdating}
                    className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center gap-2 disabled:opacity-50"
                  >
                    {isUpdating ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                    Lưu thay đổi
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputGroup
                    label="Họ và tên"
                    value={formData.name}
                    onChange={(e: any) => setFormData({ ...formData, name: e.target.value })}
                    icon={<User size={18} />}
                  />
                  <div className="space-y-2">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">Giới tính</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm font-semibold text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition-all appearance-none"
                    >
                      <option value="Nam">Nam</option>
                      <option value="Nữ">Nữ</option>
                      <option value="Khác">Khác</option>
                    </select>
                  </div>
                  <InputGroup
                    label="Số điện thoại"
                    value={formData.phone}
                    onChange={(e: any) => setFormData({ ...formData, phone: e.target.value })}
                    icon={<Phone size={18} />}
                  />
                  <InputGroup
                    label="Email"
                    value={user?.email}
                    disabled={true}
                    icon={<Mail size={18} />}
                  />
                </div>

                <div className="mt-10 pt-10 border-t border-slate-50">
                  <h4 className="text-sm font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <MapPin size={18} className="text-blue-600" /> Địa chỉ liên hệ
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <InputGroup
                      label="Tỉnh/Thành"
                      value={formData.province}
                      onChange={(e: any) => setFormData({ ...formData, province: e.target.value })}
                    />
                    <InputGroup
                      label="Quận/Huyện"
                      value={formData.district}
                      onChange={(e: any) => setFormData({ ...formData, district: e.target.value })}
                    />
                    <InputGroup
                      label="Phường/Xã"
                      value={formData.ward}
                      onChange={(e: any) => setFormData({ ...formData, ward: e.target.value })}
                    />
                  </div>
                  <div className="mt-4">
                    <InputGroup
                      label="Địa chỉ cụ thể"
                      value={formData.address}
                      onChange={(e: any) => setFormData({ ...formData, address: e.target.value })}
                      icon={<Home size={18} />}
                    />
                  </div>
                </div>
              </div>
            )}
            {/* THÊM TAB ĐỔI MẬT KHẨU */}
            {activeTab === 'password' && (
              <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-bold text-slate-800">Thiết lập mật khẩu</h3>
                  <button
                    onClick={handleChangePassword}
                    disabled={isChangingPass}
                    className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-black transition-all disabled:opacity-50 flex items-center gap-2"
                  >
                    {isChangingPass ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                    Cập nhật mật khẩu
                  </button>
                </div>

                <div className="space-y-6 max-w-md">
                  <InputGroup
                    label="Mật khẩu hiện tại"
                    type="password"
                    value={passwordData.current_password}
                    onChange={(e: any) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                    icon={<Shield size={18} />}
                  />
                  <InputGroup
                    label="Mật khẩu mới"
                    type="password"
                    value={passwordData.new_password}
                    onChange={(e: any) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                    icon={<Shield size={18} />}
                  />
                  <InputGroup
                    label="Xác nhận mật khẩu mới"
                    type="password"
                    value={passwordData.new_password_confirmation}
                    onChange={(e: any) => setPasswordData({ ...passwordData, new_password_confirmation: e.target.value })}
                    icon={<Shield size={18} />}
                  />
                </div>
              </div>
            )}
            {activeTab === 'notifications' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between px-2">
                  <h3 className="text-2xl font-bold text-slate-800 uppercase tracking-tight">Thông báo của bạn</h3>
                  <button
                    onClick={fetchNotifications}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    Làm mới
                  </button>
                </div>

                <div className="bg-white rounded-[32px] overflow-hidden shadow-sm border border-slate-100">
                  {isFetchingNoti ? (
                    <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-blue-600" /></div>
                  ) : notifications.length === 0 ? (
                    <div className="p-20 text-center">
                      <Bell className="mx-auto text-slate-200 mb-4" size={48} />
                      <p className="text-slate-400 font-medium">Bạn chưa có thông báo nào.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-50">
                      {notifications.map((noti) => (
                        <div
                          key={noti.id}
                          onClick={() => !noti.is_read && markSingleAsRead(noti.id)}
                          className={`p-6 hover:bg-slate-50 transition-all cursor-pointer flex gap-4 ${!noti.is_read ? 'bg-blue-50/20' : ''}`}
                        >
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${noti.type === 'success' ? 'bg-emerald-100 text-emerald-600' :
                              noti.type === 'warning' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'
                            }`}>
                            <Bell size={20} />
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between items-start mb-1">
                              <h4 className={`text-sm font-bold ${!noti.is_read ? 'text-slate-900' : 'text-slate-600'}`}>
                                {noti.title}
                              </h4>
                              <span className="text-[10px] font-bold text-slate-400">
                                {new Date(noti.created_at).toLocaleDateString('vi-VN')}
                              </span>
                            </div>
                            <p className="text-sm text-slate-500 leading-relaxed mb-2">{noti.message}</p>
                            {!noti.is_read && (
                              <span className="inline-block w-2 h-2 bg-blue-600 rounded-full"></span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

// Sub-components
function MenuBtn({ active, onClick, icon, label }: any) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all font-bold text-sm ${active ? 'bg-[#0f172a] text-white shadow-lg' : 'hover:bg-slate-100 text-slate-500'}`}
    >
      <div className="flex items-center gap-3">{icon} {label}</div>
      <ChevronRight size={16} className={active ? 'opacity-100' : 'opacity-0'} />
    </button>
  );
}

function CollabCard({ collab }: any) {
  const isSuccess = collab.status === 'success';
  return (
    <div className={`bg-white p-6 rounded-[28px] border-2 transition-all flex flex-col md:flex-row gap-6 items-center ${isSuccess ? 'border-emerald-100 shadow-md' : 'border-slate-50 opacity-70'}`}>
      <div className="h-24 w-32 rounded-2xl overflow-hidden shrink-0 shadow-inner bg-slate-100">
        <img src={collab.property?.images?.[0]?.image_url} alt="" className="w-full h-full object-cover" />
      </div>

      <div className="flex-1 space-y-2">
        <div className="flex items-center gap-2">
          <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase ${isSuccess ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
            {isSuccess ? 'Đã duyệt thành công' : 'Đang chờ duyệt'}
          </span>
          <span className="text-[10px] text-slate-400 font-bold">Mã: #{collab.property_id}</span>
        </div>
        <h4 className="font-bold text-slate-800 text-lg line-clamp-1">{collab.property?.title}</h4>
        <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
          <span className="flex items-center gap-1"><MapPin size={12} /> {collab.property?.district}</span>
          <span className="flex items-center gap-1 text-blue-600 font-bold">
            <CircleDollarSign size={12} /> Hoa hồng: {collab.property?.commission_percent}%
          </span>
        </div>
      </div>

      <div className="shrink-0 text-right w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0">
        {isSuccess ? (
          <div className="flex flex-col items-end">
            <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600 mb-2">
              <CheckCircle2 size={24} />
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase">Trạng thái giỏ hàng</p>
            <p className="text-sm font-bold text-emerald-600">Sẵn sàng nhận phí</p>
          </div>
        ) : (
          <div className="flex flex-col items-end opacity-50">
            <Clock size={24} className="text-slate-400 mb-2" />
            <p className="text-[10px] font-bold text-slate-400 uppercase">Đang thẩm định</p>
          </div>
        )}
      </div>
    </div>
  );
}

function InputGroup({ icon, label, value, onChange, disabled = false }: any) {
  return (
    <div className="space-y-2 flex-1">
      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest ml-1">{label}</label>
      <div className="relative group">
        {icon && <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors">{icon}</div>}
        <input
          disabled={disabled}
          value={value}
          onChange={onChange}
          placeholder={`Nhập ${label.toLowerCase()}...`}
          className={`w-full ${icon ? 'pl-12' : 'px-5'} pr-4 py-4 border rounded-2xl text-sm font-semibold outline-none transition-all
            ${disabled
              ? 'bg-slate-50 border-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-white border-slate-200 text-slate-700 focus:border-blue-500 focus:ring-4 focus:ring-blue-50'
            }`}
        />
      </div>
    </div>
  );
}