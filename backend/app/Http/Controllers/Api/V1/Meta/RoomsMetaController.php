<?php

namespace App\Http\Controllers\Api\V1\Meta;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

// Model Imports
use App\Models\RoomType;
use App\Models\Facility;
use App\Models\Utility;
use App\Models\Room;
use App\Models\Issue;

// Resource Imports
use App\Http\Resources\Api\V1\Meta\RoomsMetaResource;
use App\Models\RoomBill;

class RoomsMetaController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    Name        :   meta
    Summary     :   Get metadata for rooms including types, facilities, and utilities
    Description :   This endpoint returns comprehensive metadata needed for room-related
                    operations. It provides lists of room types, facilities, utilities,
                    and all available rooms to support features like room creation forms,
                    filters, and selection interfaces in the admin panel.
    |--------------------------------------------------------------------------
    */
    public function meta() 
    {
        $rooms  = Room::query()
            ->select('id', 'name')
            ->get();
        $roomTypes  = RoomType::query()
            ->select('id', 'name')
            ->get();
        $facilities = Facility::query()
            ->select('id', 'name', 'information', 'icon_name')
            ->get();
        $utilities  = Utility::query()
            ->select('id', 'name', 'information', 'icon_name')
            ->get();

        return (new RoomsMetaResource([
            'roomTypes'  => $roomTypes,
            'facilities' => $facilities,
            'utilities'  => $utilities,
            'rooms'      => $rooms,
        ]))->additional([
            'message' => 'Meta data successfully returned'
        ]);
    }
}
