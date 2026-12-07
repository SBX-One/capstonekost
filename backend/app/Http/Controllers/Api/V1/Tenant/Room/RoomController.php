<?php

namespace App\Http\Controllers\Api\V1\Tenant\Room;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

// Request Imports
use App\Http\Requests\Api\V1\Tenant\Room\RoomIndexRequest;
use App\Http\Requests\Api\V1\Tenant\Room\RoomShowRequest;

// Resource Imports
use App\Http\Resources\Api\V1\Tenant\Room\RoomIndexResource;
use App\Http\Resources\Api\V1\Tenant\Room\RoomShowResource;

// Model Imports
use App\Models\Room;

class RoomController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    Name        :   showList
    Summary     :   Get a paginated list of rooms with filtering and search capabilities
    Description :   This endpoint returns a paginated list of rooms with optional filtering
                    by price range, facilities, search term, room type, and floor. 
                    Results are ordered by availability status.
    |--------------------------------------------------------------------------
    */
    public function showList(RoomIndexRequest $request)
    {
        $requestQuery = $request->validated();

        $rooms = Room::query()
            ->select([
                'id', 'name', 'room_type_id',
                'price', 'floor', 'status',
                'overview', 'description', 'rules'
            ])
            ->with([
                'roomType'   => fn ($q) => $q->select(
                    'id', 'name'
                ),
                'facilities' => fn ($q) => $q->select(
                    'facilities.id', 'facilities.name', 'facilities.information', 'facilities.icon_name'
                ),
                'utilities'  => fn ($q) => $q->select(
                    'utilities.id', 'utilities.name', 'utilities.information', 'utilities.icon_name'
                ),
                'imagePaths' => fn ($q) => $q->select(
                    'id', 'room_id', 'image_path', 'sort_order'
                )
            ])
            ->when(
                isset($requestQuery['search']),
                function ($query) use ($requestQuery) {
                    $query->where('name', 'like', '%' . $requestQuery['search'] . '%');
                }
            )
            ->when(
                isset($requestQuery['min_price'], $requestQuery['max_price']),
                function ($query) use ($requestQuery) {
                    $query->whereBetween('price', [
                        $requestQuery['min_price'],
                        $requestQuery['max_price'],
                    ]);
                }
            )
            ->when(
                isset($requestQuery['room_type']),
                function ($query) use ($requestQuery) {
                    $query->where('room_type_id', $requestQuery['room_type']);
                }
            )
            ->when(
                isset($requestQuery['floor']),
                function ($query) use ($requestQuery) {
                    $query->where('floor', $requestQuery['floor']);
                }
            )
            ->when(
                isset($requestQuery['facilities']),
                function ($query) use ($requestQuery) {
                    $query->whereHas(
                        'facilities', function ($query) use ($requestQuery) {
                            $query->whereIn('facilities.id', $requestQuery['facilities']);
                        }
                    );
                }
            )
            ->orderByRaw("CASE WHEN status = 'available' THEN 0 ELSE 1 END")
            ->paginate(9);

        return RoomIndexResource::collection($rooms);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   showRoom
    Summary     :   Get details of a specific room by ID
    Description :   This endpoint returns detailed information about a specific room including
                    its type, facilities, utilities, images, and associated booking records
                    with statuses of pending, approved, or active.
    |--------------------------------------------------------------------------
    */
    public function showRoom(RoomShowRequest $request, string $id)
    {
        $room = Room::query()
            ->select([
                'id', 'name', 'room_type_id',
                'price', 'floor', 'status',
                'overview', 'description', 'rules'
            ])
            ->with([
                'roomType'   => fn ($q) => $q->select(
                    'id', 'name'
                ),
                'facilities' => fn ($q) => $q->select(
                    'facilities.id', 'facilities.name', 'facilities.information', 'facilities.icon_name'
                ),
                'utilities'  => fn ($q) => $q->select(
                    'utilities.id', 'utilities.name', 'utilities.information', 'utilities.icon_name'
                ),
                'imagePaths' => fn ($q) => $q->select(
                    'id', 'room_id', 'image_path', 'sort_order'
                ),
                'bookingRecords' => fn ($q) => $q->select(
                    'id', 'move_in', 'move_out'
                ) 
                ->whereIn('status', ['pending', 'approved', 'active'])
            ])
            ->findOrFail($id);

        return (new RoomShowResource($room))->response()->setStatusCode(200);
    }
}
