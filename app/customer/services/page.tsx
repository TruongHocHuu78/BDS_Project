"use client";

import React, { useEffect, useState } from "react";
import { Check, Crown, Zap, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { useRouter } from 'next/navigation';

export default function PricingPage() {

  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState<number | null>(null);
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const router = useRouter();
  if (!token && typeof window !== "undefined") {
    router.push("/login");
  }
  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/plans")
      .then(res => res.json())
      .then(data => {
        setPlans(data);
        setLoading(false);
      });
  }, []);

  const handleSubscribe = async (planId: number) => {

    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Vui lòng đăng nhập");
      return;
    }

    setSubmittingId(planId);

    try {

      const res = await fetch("http://127.0.0.1:8000/api/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ plan_id: planId })
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Kích hoạt gói thành công");
      } else {
        toast.error(data.message || "Thanh toán thất bại");
      }

    } catch {
      toast.error("Lỗi kết nối");
    }

    setSubmittingId(null);
  };
  const buyPlan = async (planId: number) => {
    const token = localStorage.getItem("token");
    if (!token) return toast.error("Vui lòng đăng nhập");
    try {
      const res = await fetch("http://127.0.0.1:8000/api/payment/momo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ plan_id: planId })
      });

      const data = await res.json();
      if (data.payUrl) {
        window.location.href = data.payUrl; // Chuyển hướng đến trang thanh toán MoMo
      } else {
        toast.error("Không thể khởi tạo thanh toán");
      }
    } catch (err) {
      toast.error("Lỗi kết nối server");
    }
  };
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (

    <div className="min-h-screen bg-white py-10 px-3">

      {/* HEADER */}

      <div className="text-center mb-10">

        <h1 className="text-5xl md:text-6xl font-bold mb-6">
          Bảng Giá <span className="text-[#C5A059]">Dịch Vụ</span>
        </h1>

        <p className="text-gray-500 max-w-xl mx-auto">
          Chọn gói phù hợp để tăng hiệu quả kinh doanh bất động sản
        </p>

      </div>


      {/* PRICING */}

      <div className="grid md:grid-cols-3 gap-10 max-w-6xl mx-auto">

        {plans.map((plan, index) => {

          const isPopular = index === 1;

          return (

            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15 }}
              className={`relative rounded-3xl border p-8 bg-white transition
              hover:shadow-2xl hover:-translate-y-2
              ${isPopular ? "border-[#C5A059] shadow-xl" : "border-gray-200"}`}
            >

              {isPopular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#C5A059] text-white px-4 py-1 rounded-full text-xs font-bold">
                  Phổ biến nhất
                </div>
              )}

              {/* ICON */}

              <div className="mb-6">

                <div className={`w-14 h-14 rounded-xl flex items-center justify-center
                  ${isPopular ? "bg-blue-100 text-[#C5A059]" : "bg-gray-100 text-gray-600"}`}>

                  {isPopular ? <Crown size={28} /> : <Zap size={28} />}

                </div>

              </div>


              {/* PLAN NAME */}

              <h3 className="text-2xl font-bold mb-4 text-gray-900">
                {plan.name}
              </h3>


              {/* PRICE */}

              <div className="mb-8">

                <span className="text-5xl font-bold text-gray-900">
                  {new Intl.NumberFormat("vi-VN").format(plan.price)}
                </span>

                <span className="text-gray-500 ml-2">/ tháng</span>

              </div>


              {/* FEATURES */}

              <div className="space-y-4 mb-10">

                <Feature text={`Xem tối đa ${plan.property_limit} tuyệt tác`} />

                {(plan.features || []).map((f: string, i: number) => (
                  <Feature key={i} text={f} />
                ))}

              </div>


              {/* BUTTON */}

              <button
                onClick={() => buyPlan(plan.id)}
                disabled={submittingId !== null}
                className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition
                ${isPopular
                    ? "bg-[#C5A059] text-white hover:bg-[#bb7f0e]"
                    : "bg-gray-900 text-white hover:bg-black"
                  }`}
              >

                {submittingId === plan.id
                  ? "Đang xử lý..."
                  : <>
                    Mua ngay
                    <ArrowRight size={18} />
                  </>
                }

              </button>

            </motion.div>

          );

        })}

      </div>


      {/* FOOTER */}

      <p className="text-center mt-16 text-gray-400 text-sm">
        Bạn có thể nâng cấp hoặc hủy gói bất cứ lúc nào.
      </p>

    </div>

  );
}


function Feature({ text }: { text: string }) {

  return (
    <div className="flex items-center gap-3 text-gray-600">

      <Check size={16} className="text-blue-600" />

      <span className="text-sm">{text}</span>

    </div>
  );

}