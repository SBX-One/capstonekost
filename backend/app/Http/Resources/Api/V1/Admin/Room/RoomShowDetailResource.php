<?php

namespace App\Http\Resources\Api\V1\Admin\Room;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RoomShowDetailResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'message' => 'Successfully fetched data.',
            'data' => [
                'id' => $this->resource['id'],
                'name' => $this->resource['name'],
                'room_type' => [
                    'id' => $this->resource['room_type_id'],
                    'name' => $this->resource->roomType['name']
                ],
                'price' => $this->resource['price'],
                'floor' => $this->resource['floor'],
                'status' => $this->resource['status'],
                'overview' => $this->resource['overview'],
                'description' => $this->resource['description'],
                'rules' => $this->resource['rules'],
                'facilities' => $this->resource->facilities->map(fn ($facility) => [
                    'id' => $facility->id,
                    'name' => $facility->name,
                    'information' => $facility->information,
                ]),
                'utilities' => $this->resource->utilities->map(fn ($utility) => [
                    'id' => $utility->id,
                    'name' => $utility->name,
                    'information' => $utility->information,
                ]),
                'image_paths' => $this->resource->imagePaths->map(fn ($image) => [
                    'id' => $image->id,
                    'path' => $image->image_path,
                    'sort_order' => $image->sort_order
                ]),
                'booking_records' => $this->resource->bookingRecords->isNotEmpty()
                    ? $this->resource->bookingRecords->map(fn ($record) => [
                        'tenant_information' => [
                            'name' => $record->contact->name,
                            'email' => $record->contact->email,
                            'phone' => $record->contact->phone_number,
                            'move_in' => $record->move_in,
                            'move_out' => $record->move_out,
                        ],
                        'payment_information' => [
                            'price' => $this->resource->price,
                            'rental_duration' => $record->rental_duration,
                            'payment_status' => $record->roomBill->status,
                            'next_payment_due' => $record->roomBill->status == "paid" ? null : $record->roomBill->next_due_date
                        ],
                    ])
                    : null,
                'complaint' => $this->resource->issues
                    ? $this->resource->issues->map(fn ($issue) => [
                        'id' => $issue->id, 
                        'complaint' => $issue->description
                    ])
                    : null
            ]
        ];
    }
}
