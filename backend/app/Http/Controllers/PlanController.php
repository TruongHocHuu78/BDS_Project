<?php

namespace App\Http\Controllers;

use App\Models\Plan;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PlanController extends Controller
{
    public function index()
    {
        return response()->json(Plan::all());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string',
            'price' => 'required|numeric',
            'property_limit' => 'required|integer',
            'features' => 'nullable|array'
        ]);

        // tạo slug
        $data['slug'] = Str::slug($data['name']);

        return Plan::create($data);
    }

    public function update(Request $request, $id)
    {
        $plan = Plan::findOrFail($id);
        $plan->update($request->all());
        return $plan;
    }
    public function destroy($id)
{
    $plan = Plan::findOrFail($id);

    if ($plan->avatar && file_exists(public_path($plan->avatar))) {
        unlink(public_path($plan->avatar));
    }

    $plan->delete();

    return response()->json([
        'message' => 'Xóa gói thành công'
    ]);
}
}
