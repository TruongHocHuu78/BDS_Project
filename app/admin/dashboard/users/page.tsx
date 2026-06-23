"use client";

import React from 'react';
import {
  Search,
  UserPlus,
  MoreVertical,
  Mail,
  ShieldCheck,
  Shield,
  UserCircle,
  CheckCircle2,
  Clock,
  User,
  Edit3,
  Trash2
} from 'lucide-react';
import { useEffect, useState } from "react";
import AddUserModal from '@/components/AddUserModal';
import toast from 'react-hot-toast';
import EditUserModal from '@/components/EditUserModal';


export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [ctvCount, setCtvCount] = useState(0);
  const [adminCount, setAdminCount] = useState(0);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:8000/api/users", {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      const data = await res.json();
      console.log("User data:", data);
      setUsers(data.data);
      const ctv = data.data.filter((user: any) => user.role === "ctv");
      const admin = data.data.filter((user: any) => user.role === "admin");
      setCtvCount(ctv.length);
      setAdminCount(admin.length);
    } catch (error) {
      console.error("Lỗi load user", error);
    }
  };
  const handleDeleteUser = async (id: number, name: string) => {
    if (!window.confirm(`Bạn có chắc muốn xóa thành viên ${name}?`)) return;

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:8000/api/users/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        toast.success("Đã xóa thành viên");
        fetchUsers(); // Tải lại danh sách
      } else {
        toast.error("Không thể xóa");
      }
    } catch (error) {
      toast.error("Lỗi kết nối");
    }
  };
  useEffect(() => {
    fetchUsers();
  }, []);
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Thành viên hệ thống</h1>
          <p className="text-gray-500 mt-1 font-medium">Quản lý phân quyền và thông tin đội ngũ nhân sự.</p>
        </div>
        <button onClick={() => setIsAddModalOpen(true)} className="flex items-center justify-center gap-2 px-6 py-3 bg-[#1A1A1A] text-white rounded-2xl font-bold hover:bg-gray-800 transition shadow-xl shadow-gray-200">
          <UserPlus size={20} />
          Thêm thành viên
        </button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
            <User size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-bold">Cộng tác viên</p>
            <p className="text-2xl font-bold text-gray-900">{ctvCount}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-[#C5A059]/10 text-[#C5A059] rounded-xl flex items-center justify-center">
            <ShieldCheck size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 font-bold">Quản trị viên</p>
            <p className="text-2xl font-bold text-gray-900">{adminCount}</p>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Tìm tên hoặc email..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[#C5A059]/20"
            />
          </div>
          <button className="p-2 text-gray-400 hover:text-gray-600">
            <MoreVertical size={20} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[11px] font-bold uppercase tracking-[0.1em] text-gray-400 border-b border-gray-50">
                <th className="px-8 py-5">Người dùng</th>
                <th className="px-6 py-5">Vai trò</th>
                <th className="px-6 py-5">Trạng thái</th>
                <th className="px-6 py-5">Hoạt động cuối</th>
                <th className="px-8 py-5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-sm font-bold text-slate-600">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{user.name}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <Mail size={12} /> {user.phone}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-5">
                    <span className="text-sm font-bold text-gray-700">
                      {user.role}
                    </span>
                  </td>

                  <td className="px-6 py-5">
                    <span className="text-sm text-gray-500">
                      Active
                    </span>
                  </td>

                  <td className="px-6 py-5">
                    <span className="text-sm text-gray-500">
                      {new Date(user.created_at).toLocaleDateString()}
                    </span>
                  </td>

                  <td className="px-8 py-5 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setIsEditModalOpen(true);
                        }}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Sửa"
                      >
                        <Edit3 size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id, user.name)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Xóa"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <AddUserModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onRefresh={fetchUsers}
      />
      <EditUserModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        userData={selectedUser}
        onRefresh={fetchUsers}
      />
    </div>
  );
}