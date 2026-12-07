<?php

namespace App\Http\Controllers\Api\V1\Admin\Room;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;

// Resource Imports
use App\Http\Resources\Api\V1\Admin\Room\RoomCreateResource;
use App\Http\Resources\Api\V1\Admin\Room\RoomIndexResource;
use App\Http\Resources\Api\V1\Admin\Room\RoomShowResource;
use App\Http\Resources\Api\V1\Admin\Room\RoomUpdateResource;
use App\Http\Resources\Api\V1\Admin\Room\RoomDeleteResource;
use App\Http\Resources\Api\V1\Admin\Room\RoomShowDetailResource;

// Request Imports
use App\Http\Requests\Api\V1\Admin\Room\RoomCreateRequest;
use App\Http\Requests\Api\V1\Admin\Room\RoomIndexRequest;
use App\Http\Requests\Api\V1\Admin\Room\RoomUpdateRequest;
use App\Http\Requests\Api\V1\Admin\Room\RoomDeleteRequest;
use App\Http\Requests\Api\V1\Admin\Room\RoomExportRequest;

// Model Imports
use App\Models\Room;

// Exception Imports
use App\Exceptions\Api\V1\Admin\Room\RoomCreateFailException;
use App\Exceptions\Api\V1\Admin\Room\RoomUpdateFailException;
use Illuminate\Validation\ValidationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class RoomController extends Controller
{
    public function createRoom(RoomCreateRequest $request) 
    {
        $uploadedImages = [];
        $payload        = $request->validated();
        $images         = $request->file('images', []);

        try {
            $room = DB::transaction(function () use ($payload, $images, &$uploadedImages) {
                $room = Room::query()->create([
                    'name'         => $payload['name'],
                    'room_type_id' => $payload['room_type'],
                    'price'        => $payload['price'],
                    'floor'        => $payload['floor'],
                    'overview'     => $payload['overview'],
                    'description'  => $payload['description'],
                    'rules'        => $payload['rules']
                ]);

                $room->facilities()->attach($payload['facilities']);
                $room->utilities()->attach([1, 2]);

                foreach ($images as $key => $image) {
                    $path             = $image->store('rooms', 'public');
                    $uploadedImages[] = $path;

                    $room->imagePaths()->create([
                        'image_path' =>  $path,
                        'sort_order' => ($key + 1)
                    ]);
                }

                return $room;
            });
        } catch (\Throwable $e) {
            throw new RoomCreateFailException($uploadedImages, $e);
        }

        return response()->json([
            'message' => 'Room created successfully.'
        ], 201);
    }

    public function showList(RoomIndexRequest $request) 
    {
        $payload = $request->validated();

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
                    'facilities.id', 'facilities.name', 'facilities.information',
                    'facilities.icon_name'

                ),
                'utilities'  => fn ($q) => $q->select(
                    'utilities.id', 'utilities.name', 'utilities.information',
                    'utilities.icon_name'
                ),
                'imagePaths' => fn ($q) => $q->select(
                    'id', 'room_id', 'image_path',
                    'sort_order'
                ),
            ])
            ->when(
                isset($payload['min_price'], $payload['max_price']),
                fn ($q) => $q->whereBetween('price', [
                    $payload['min_price'],
                    $payload['max_price'],
                ])
            )
            ->when(
                $payload['facilities'] ?? null,
                fn ($q, $facilities) => $q->whereHas(
                    'facilities',
                    fn ($q) => $q->whereIn('facilities.id', $facilities)
                )
            )
            ->when(
                $payload['status'] ?? null,
                fn ($q) => $q->where('status', $payload['status'])
            )
            ->when(
                $payload['search'] ?? null,
                fn ($q, $search) => $q->where('name', 'like', "%{$search}%")
            )
            ->when(
                $payload['room_type'] ?? null,
                fn ($q, $roomType) => $q->where('room_type_id', $roomType)
            )
            ->when(
                $payload['floor'] ?? null,
                fn ($q, $floor) => $q->where('floor', $floor)
            )
            ->orderByRaw("CASE WHEN status = 'available' THEN 0 ELSE 1 END")
            ->paginate(9);

        return RoomIndexResource::collection($rooms);
    }
    
    public function showRoom(string $id)
    {
        $room = Room::query()
            ->with([
                'roomType' => fn ($q) => $q->select(
                    'id', 'name'
                ),
                'facilities' => fn ($q) => $q->select(
                    'facilities.id', 'facilities.name', 'facilities.information',
                    'facilities.icon_name'
                ),
                'utilities' => fn ($q) => $q->select(
                    'utilities.id', 'utilities.name', 'utilities.information',
                    'utilities.icon_name'
                ),
                'imagePaths' => fn ($q) => $q->select(
                    'id', 'room_id', 'image_path', 'sort_order'
                ),
            ])
            ->findOrFail($id);

        return (new RoomShowResource($room))->response()->setStatusCode(200);
    }

    public function updateRoom(RoomUpdateRequest $request, string $id)
    {
        $imagesToDelete = [];
        $uploadedImages = [];
        $payload        = $request->validated();
        $images         = $request->file('images', []);

        try {
            $room = DB::transaction(function () use ($payload, $id, &$imagesToDelete, &$uploadedImages, $images) {
                $room = Room::findOrFail($id);

                $room->update([
                    'name'         => $payload['name'],
                    'room_type_id' => $payload['room_type'],
                    'price'        => $payload['price'],
                    'floor'        => $payload['floor'],
                    'overview'     => $payload['overview'],
                    'description'  => $payload['description'],
                    'rules'        => $payload['rules'],
                ]);
                
                if (array_key_exists('facilities', $payload)) {
                    $room->facilities()->sync($payload['facilities'] ?? []);
                }

                $deletedImageIds = $payload['deleted_images'] ?? [];
                
                $imagesToDelete  = $room->imagePaths()
                    ->whereIn('id', $deletedImageIds)
                    ->get();

                $imagesToDelete->each->delete();

                $existingOrder = $room->imagePaths()
                    ->pluck('sort_order')
                    ->map(fn ($order) => (int) $order)
                    ->all();

                foreach ($images as $key => $image) {
                    if ($image === null) {
                        continue;
                    }

                    $sortOrder = $key + 1;

                    if (in_array($sortOrder, $existingOrder, true)) {
                        throw ValidationException::withMessages([
                            'images' => [
                                "Can't fill image with the requested sorting order."
                            ],
                        ]);
                    }

                    $imagePath = $image->store('rooms', 'public');

                    $uploadedImages[] = $imagePath;

                    $room->imagePaths()->create([
                        'image_path' => $imagePath,
                        'sort_order' => $sortOrder,
                    ]);

                    $existingOrder[]  = $sortOrder;
                }

                return $room;
            });
        } catch (\Throwable $e) {
            throw new RoomUpdateFailException($uploadedImages, $e);
        }

        foreach ($imagesToDelete as $image) {
            Storage::disk('public')->delete($image->image_path);
        }

        return response()->json([
            'Room updated successfully.'
        ], 200);
    }

    public function delete(RoomDeleteRequest $request)
    {
        $ids = $request->validated('id');

        foreach ($ids as $id) {
            $room = Room::findOrFail($id);
            $room->delete();
        }

        return (new RoomDeleteResource([
                'toReturn' => null
            ]))
            ->response()
            ->setStatusCode(200);
    }

    public function detail (Request $request, string $id)
    {
        $room = Room::query()
            ->with([
                'roomType'                  => fn ($q) => $q->select(
                    'id', 'name'
                    ),
                'facilities'                => fn ($q) => $q->select(
                    'facilities.id', 'facilities.name', 'facilities.information', 
                    'facilities.icon_name'
                    ),
                'utilities'                 => fn ($q) => $q->select(
                    'utilities.id', 'utilities.name', 'utilities.information', 
                    'utilities.icon_name'
                    ),
                'imagePaths'                => fn ($q) => $q->select(
                    'id', 'room_id', 'image_path', 'sort_order'
                    ),
                'bookingRecords'            => fn ($q) => $q->select(
                    'id', 'room_id', 'move_in', 'move_out', 
                    'rental_duration', 'status', 'total'
                    )
                    ->where('move_in', '<=', now())
                    ->where('move_out', '>=', now())
                    ->where('status', 'active'),
                'bookingRecords.contact'     => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'name',
                    'phone_number', 'email'
                    ),
                'bookingRecords.roomBill'    => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'status',
                    'next_due_date'
                    ),
                'issues' => fn ($q) => $q->select(
                    'id', 'room_id', 'description', 'status'
                    )
                    ->orderBy('created_at', 'desc')
                    ->limit(1)
            ])
            ->findOrFail($id);
        
        // return response()->json([
        //     'data' => $room
        // ]);

        return (new RoomShowDetailResource($room))
            ->response()
            ->setStatusCode(200);
    }

    public function export(RoomExportRequest $request)
    {
        $payload = $request->validated();

        $rooms = Room::query()
            ->select('id', 'name', 'room_type_id', 'price', 'floor', 'status', 'overview', 'description', 'rules')
            ->with([
                'facilities' => fn ($q) => $q->select('facilities.id', 'facilities.name', 'facilities.information'),
                'utilities' => fn ($q) => $q->select('utilities.id', 'utilities.name', 'utilities.information'),
                'roomType' => fn ($q) => $q->select('id', 'name')
            ])
            ->when(isset($payload['room_status']), function ($q) use ($payload) {
                $q->where('status', $payload['room_status']);
            })
            ->when(isset($payload['room_type']), function ($q) use ($payload) {
                $q->where('room_type_id', $payload['room_type']);
            })
            ->when(isset($payload['floors']), function ($q) use ($payload) {
                $q->where('floor', $payload['floors']);
            });

        if (!$rooms->exists()) {
            abort(404, 'No rooms found for the selected filters.');
        }
            
        return response()->streamDownload(function () use ($rooms) {

            $handle = fopen('php://output', 'w');

            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'ID',
                'Name',
                'Type',
                'Floor',
                'Price',
                'Status',
                'Overview',
                'Description',
                'Rules',
                'Utilities',
                'Facilities',
            ]);

            $rooms->chunkById(500, function ($records) use ($handle) {

                foreach ($records as $room) {

                    fputcsv($handle, [
                        $room->id,
                        $room->name,
                        $room->roomType?->name,
                        $room->floor,
                        $room->price,
                        $room->status,
                        $room->overview,
                        $room->description,
                        $room->rules,

                        $room->utilities->pluck('name')->implode(', '),
                        $room->facilities->pluck('name')->implode(', '),
                    ]);

                }

            });

            fclose($handle);

        }, 'rooms-export-' . now()->format('Y-m-d-H-i-s') . '.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
