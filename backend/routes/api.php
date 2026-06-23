<?php

use App\Http\Controllers\TransactionController;
use App\Http\Controllers\AIController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\CollaborationController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LeadController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\PlanController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\PropertyController;
use App\Http\Controllers\PropertyValuationController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Controllers\UserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\NotificationController;

Route::middleware('auth:sanctum')->group(function () {
    // Route cho Dashboard tổng quan
    Route::get('/dashboard/summary', [DashboardController::class, 'index']);
    
    // Route cho trang giao dịch
    Route::get('/transactions', [DashboardController::class, 'transactions']);
    
    // Route lấy thông tin cá nhân
    Route::get('/me', [DashboardController::class, 'me']);
});
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/verify-email', [AuthController::class, 'verifyEmail']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);
Route::post('/resend-otp', [AuthController::class, 'resendOtp']);
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [UserController::class, 'me']);
});
Route::middleware('auth:sanctum')->group(function () {
    Route::put('/user/update', [UserController::class, 'updateProfile']);
    Route::put('/user/change-password', [UserController::class, 'changePassword']);
});
Route::post(
    '/properties/{id}/images',
    [PropertyController::class, 'uploadImages']
)->middleware('auth:sanctum');
Route::middleware(['auth:sanctum', 'verified'])->group(function () {
    Route::apiResource('properties', PropertyController::class);
});

Route::middleware('auth:sanctum')->group(function () {

    Route::get('/users', [UserController::class, 'index']);

    Route::post('/users', [UserController::class, 'store']);

    Route::get('/users/{id}', [UserController::class, 'show']);

    Route::put('/users/{id}', [UserController::class, 'update']);

    Route::delete('/users/{id}', [UserController::class, 'destroy']);
});
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/mark-all-read', [NotificationController::class, 'markAllAsRead']);
    Route::put('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::delete('/notifications/{id}', [NotificationController::class, 'destroy']);
});
// Admin xem danh sách lời nhắn (Protected)
Route::middleware('auth:sanctum')->get('/admin/leads', [LeadController::class, 'index']);
Route::get('/posts', [PostController::class, 'index']);
Route::get('/posts/{id}', [PostController::class, 'show']);
Route::put('/posts/{id}', [PostController::class, 'update']);
// 2. Route để LƯU bài viết mới (Chỉ dành cho Admin đã đăng nhập)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/posts', [PostController::class, 'store']);
    Route::delete('/posts/{id}', [PostController::class, 'destroy']);
    // ... các route khác
});
Route::middleware('auth:sanctum')->group(function () {
    // ... các route khác
    Route::patch('/admin/leads/{id}/status', [LeadController::class, 'updateStatus']);
});
Route::middleware('auth:sanctum')->group(function () {
    // Các route CRUD cho Collaborations
    Route::get('/collaborations', [CollaborationController::class, 'index']);
    Route::post('/collaborations', [CollaborationController::class, 'store']);
    Route::get('/collaborations/{id}', [CollaborationController::class, 'show']);
    Route::put('/collaborations/{id}', [CollaborationController::class, 'update']); // Admin dùng
    Route::delete('/collaborations/{id}', [CollaborationController::class, 'destroy']);
    Route::get('/my-collaborations', [CollaborationController::class, 'myCollaborations']);
});
Route::post('/ai/chat', [AIController::class, 'chat']);
Route::post('/contacts', [ContactController::class, 'store']);
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/contacts', [ContactController::class, 'index']);
    Route::post('/contacts', [ContactController::class, 'store']);
    Route::patch('/contacts/{id}/status', [ContactController::class, 'updateStatus']);
    Route::delete('/contacts/{id}', [ContactController::class, 'destroy']);
});
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/transactions', [TransactionController::class, 'index']);
    Route::post('/transactions', [TransactionController::class, 'store']);
    Route::patch('/transactions/{id}/status', [TransactionController::class, 'updateStatus']);
    Route::delete('/transactions/{id}', [TransactionController::class, 'destroy']);
});
// Route cho User mua gói
Route::middleware('auth:sanctum')->post('/payment/create', [PaymentController::class, 'createPayment']);

// Route cho Admin quản lý gói
Route::get('/plans', [PlanController::class, 'index']);
Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/plans', [PlanController::class, 'store']);
    Route::put('/plans/{id}', [PlanController::class, 'update']);
    Route::delete('/plans/{id}', [PlanController::class, 'destroy']);
});
Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/subscribe', [SubscriptionController::class, 'subscribe']);
});
Route::middleware(['auth:sanctum'])->group(function () {
    Route::post('/payment/momo', [PaymentController::class, 'momoPayment']);
    Route::post('/payment/unlock-property', [PaymentController::class, 'payToUnlockProperty']);
});
Route::get(
    '/payment/momo/return',
    [PaymentController::class, 'momoReturn']
)->name('momo.return');

Route::post(
    '/payment/momo/ipn',
    [PaymentController::class, 'momoIPN']
)->name('momo.ipn');
/* API cho Widget khách hàng (Public) */
Route::post('/chat', [ChatController::class, 'store']);
Route::get('/chat-history-public/{userId}', [ChatController::class, 'getChatHistory']); // Để khách load lại lịch sử

/* API cho Admin Dashboard (Protected - Cần Token) */
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/customers', [ChatController::class, 'getCustomers']);
    Route::get('/chat-history/{userId}', [ChatController::class, 'getChatHistory']);
    Route::post('/reply', [ChatController::class, 'reply']);
});
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/properties/import-excel', [PropertyController::class, 'importExcel']);
});
Route::middleware('auth:sanctum')->group(function () {
    Route::post('properties/{propertyId}/valuations', [PropertyValuationController::class, 'store']);
    // Cập nhật và xóa theo ID của bản định giá
    Route::put('valuations/{id}', [PropertyValuationController::class, 'update']);
    Route::delete('valuations/{id}', [PropertyValuationController::class, 'destroy']);
});
