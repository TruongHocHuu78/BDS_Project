<?php
// app/Http/Controllers/PostController.php
namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PostController extends Controller
{
    public function index()
    {
        return response()->json(Post::latest()->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required',
            'content' => 'required',
            'image' => 'nullable|url' // Hoặc xử lý upload file tùy bạn
        ]);

        $post = Post::create([
            'title' => $request->title,
            'slug' => Str::slug($request->title) . '-' . time(),
            'content' => $request->content,
            'image' => $request->image,
            'category' => $request->category ?? 'Thị trường'
        ]);

        return response()->json($post, 201);
    }

    public function destroy($id)
    {
        Post::destroy($id);
        return response()->json(['message' => 'Deleted']);
    }
    // Xem chi tiết bài viết (Dùng cho Frontend)
    public function show($id)
    {
        return Post::findOrFail($id);
    }

    // Cập nhật bài viết (Dùng cho Admin)
    public function update(Request $request, $id)
    {
        $post = Post::findOrFail($id);

        // Validate dữ liệu trước khi lưu
        $request->validate([
            'title' => 'required',
            'content' => 'required',
        ]);

        $post->update([
            'title' => $request->title,
            'category' => $request->category,
            'content' => $request->content,
            'image' => $request->image,
            // Tạo slug mới từ title
            'slug' => Str::slug($request->title) . '-' . $post->id,
        ]);

        return response()->json($post);
    }
}
