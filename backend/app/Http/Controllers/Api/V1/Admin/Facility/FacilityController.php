<?php

namespace App\Http\Controllers\Api\V1\Admin\Facility;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

// Model Imports
use App\Models\Facility;

// Request Imports
use App\Http\Requests\Api\V1\Admin\Facility\FacilityAddRequest;

class FacilityController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    Name        :   add
    Summary     :   Create a new facility
    Description :   This endpoint allows administrators to create a new facility with
                    name, icon name, and information.
    |--------------------------------------------------------------------------
    */
    public function add(FacilityAddRequest $request)
    {
        $payload = $request->validated();

        $facility = DB::transaction(function () use ($payload) {
            $facility = Facility::query()->create([
                'name'        => $payload['name'],
                'icon_name'   => $payload['icon_name'],
                'information' => $payload['information']

            ]);

            return $facility;
        });

        return response()->json([
            'message' => 'Facility Created.'
        ], 201);
    }
}
