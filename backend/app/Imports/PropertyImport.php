<?php

namespace App\Imports;

use App\Models\Property;
use Illuminate\Support\Facades\Auth;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

class PropertyImport implements ToModel, WithHeadingRow
{
    private $userId;

    // Nhận userId khi khởi tạo class
    public function __construct($userId)
    {
        $this->userId = $userId;
    }
    public function model(array $row)
    {
        // Trả về model Property với đầy đủ các trường từ Schema
        return new Property([
            'user_id' => $this->userId, // Gán ID người dùng đang đăng nhập

            // --- Thông tin cơ bản ---
            'title'              => $row['tieu_de'] ?? 'Chưa có tiêu đề',
            'description'        => $row['mo_ta'] ?? null,
            'price'              => (float)($row['gia_ban'] ?? 0),
            'internal_price'     => (float)($row['gia_noi_bo'] ?? 0),
            'desired_price'      => (float)($row['gia_mong_muon'] ?? 0),
            'commission_percent' => (float)($row['hoa_hong'] ?? 0),
            // --- Địa chỉ chi tiết ---
            'city_province'      => $row['tinh_thanh'] ?? 'Thành phố Hồ Chí Minh',
            'district'           => $row['quan_huyen'] ?? null,
            'ward_commune'       => $row['phuong_xa'] ?? null,
            'street'             => $row['ten_duong'] ?? null,
            'old_address'        => $row['dia_chi_cu'] ?? null,

            // --- Pháp lý ---
            'map_sheet_number'   => $row['so_to'] ?? null,
            'lot_number'         => $row['so_thua'] ?? null,
            'land_type'          => $row['loai_dat'] ?? 'Đất ở đô thị',
            'ownership_type'     => $row['hinh_thuc_so_huu'] ?? 'Cá nhân',
            'legal_status'       => $row['phap_ly'] ?? 'Sổ hồng riêng',
            'planning_info'      => $row['quy_hoach'] ?? 'Không dính quy hoạch',
            'road_limit'         => $row['lo_gioi'] ?? null,

            // --- Kích thước & Kết cấu ---
            'total_area'         => (float)($row['dien_tich_tong'] ?? 0),
            'floor_area'         => (float)($row['dien_tich_san'] ?? 0),
            'width'              => (float)($row['ngang'] ?? 0),
            'length'             => (float)($row['dai'] ?? 0),
            'beds'               => (int)($row['phong_ngu'] ?? 0),
            'baths'              => (int)($row['phong_tam'] ?? 0),
            'total_rooms'        => (int)($row['tong_so_phong'] ?? 0),
            'floors'             => (int)($row['so_tang'] ?? 0),
            'build_year'         => $row['nam_xay_dung'] ?? date('Y'),
            'furniture_status'   => $row['noi_that'] ?? 'Chưa cập nhật',
            'current_condition'  => $row['hien_trang'] ?? 'Nhà trống',
            'frontage'           => $row['mat_tien'] ?? null,
            'position'           => $row['vi_tri'] ?? 'Khu dân cư',

            // --- Trạng thái & Phân loại ---
            'status'             => $row['trang_thai'] ?? 'available',
            'type'               => ($row['loai_hinh'] == 'Đất' || $row['loai_hinh'] == 'land') ? 'land' : 'house',
            'sale_urgency'       => $row['dong_luc_ban'] ?? 'market_price',
            'urgency_reason'     => $row['ly_do_ban'] ?? null,
            'view_price'         => (float)($row['phi_xem_nha'] ?? 0),
        ]);
    }
}
