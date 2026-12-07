<?php

namespace App\Http\Controllers\Api\V1\Admin\Booking;

// Laravel Imports
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\DB;

// Model Imports
use App\Models\BookingRecord;
use App\Models\BookingReject;
use App\Models\RoomBill;

// Resource Imports
use App\Http\Resources\Api\V1\Admin\Booking\BookingIndexResource;
use App\Http\Resources\Api\V1\Admin\Booking\BookingRejectResource;
use App\Http\Resources\Api\V1\Admin\Booking\BookingApproveResource;
use App\Http\Resources\Api\V1\Admin\Booking\BookingShowResource;

// Request Validation Imports
use App\Http\Requests\Api\V1\Admin\Booking\BookingIndexRequest;
use App\Http\Requests\Api\V1\Admin\Booking\BookingRejectRequest;
use App\Http\Requests\Api\V1\Admin\Booking\BookingApproveRequest;
use App\Http\Requests\Api\V1\Admin\Booking\BookingExportRequest;
use App\Http\Requests\Api\V1\Admin\Booking\BookingShowDetailRequest;

class BookingController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    Name        :   showList
    Summary     :   Get a paginated list of all bookings with filtering capabilities
    Description :   This endpoint returns a paginated list of all bookings in the system
                    with optional filtering by search term and status.
    --------------------------------------------------------------------------
    */
    public function showList(BookingIndexRequest $request)
    {
        $payload = $request->validated();
    
        $bookingData = BookingRecord::query()
            ->select(
                'id', 'room_id', 'user_id', 'move_in', 'move_out', 
                'rental_duration', 'status', 'total', 'created_at'
            )
            ->with([
                'room'      => fn ($q) => $q->select(
                    'id', 'name'
                ),
                'contact'   => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'name', 
                    'phone_number', 'email'
                ),
                'user'      => fn ($q) => $q->select(
                    'id', 'name', 'email'
                )
            ])
            ->when(isset($payload['search']), function ($query) use ($payload) {
                return $query->whereHas('room', function ($query) use ($payload) {
                    $query->where(
                        'name', 'like', '%' . $payload['search'] . '%'
                    );
                });
            })
            ->when(isset($payload['status']), function ($query) use ($payload) {
                return $query->where('status', $payload['status']);
            })
            ->orderByDesc('created_at')
            ->paginate(9);
        
        return BookingIndexResource::collection($bookingData);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   show
    Summary     :   Get detailed information about specific booking(s)
    Description :   This endpoint returns detailed information for specific booking(s) including
                    room details, contact information, room bill status, cancellation/rejection reasons,
                    and payment records.
    --------------------------------------------------------------------------
    */

    public function showDetail(BookingShowDetailRequest $request)
    {
        $ids = $request->validated('id');

        $room = fn ($q) => $q->select(
            'id', 'name', 'room_type_id', 
            'price', 'floor'
        );

        $roomType = fn ($q) => $q->select(
            'id', 'name'
        );

        $facilities = fn ($q) => $q->select(
            'facilities.id', 'facilities.name', 
            'facilities.icon_name'
        );

        $utilities = fn ($q) => $q->select(
            'utilities.id', 'utilities.name', 
            'utilities.icon_name'
        );

        $imagePaths = fn ($q) => $q->select(
            'id', 'room_id', 'image_path', 'sort_order'
        );

        $roomBill = fn ($q) => $q->select(
            'id', 'booking_record_id', 'status', 
            'next_due_date'
        );

        $contact = fn ($q) => $q->select(
            'id', 'booking_record_id', 'name', 
            'phone_number', 'email'
        );

        $bookingReject = fn ($q) => $q->select(
            'id', 'booking_record_id', 'reason'
        );

        $bookingCancellation = fn ($q) => $q->select(
            'id', 'booking_record_id', 'reason'
        );

        $paymentRecord = fn ($q) => $q->select(
            'id', 'room_bill_id', 'amount', 'created_at'
        )
        ->orderByDesc('created_at')
        ->limit(1);

        $roomDetailData = BookingRecord::query()
            ->select(
                'id', 'room_id', 'user_id', 'move_in',
                'move_out', 'rental_duration', 'status',
                'total', 'created_at'
            )
            ->with([
                'room'     => $room,
                'roomBill' => $roomBill,
                'contact'  => $contact,

                'room.roomType'   => $roomType,
                'room.facilities' => $facilities,
                'room.utilities'  => $utilities,
                'room.imagePaths' => $imagePaths,
                'bookingReject'   => $bookingReject,

                'bookingCancellation'    => $bookingCancellation,
                'roomBill.paymentRecord' => $paymentRecord,
            ])
            ->whereIn('id', $ids)
            ->get();

        return BookingShowResource::collection($roomDetailData);
    }


    /*
    |--------------------------------------------------------------------------
    Name        :   reject
    Summary     :   Reject one or more booking(s)
    Description :   This endpoint allows administrators to reject pending bookings.
                    Rejected bookings cannot be approved later.
    --------------------------------------------------------------------------
    */
    public function reject(BookingRejectRequest $request)
    {
        $ids     = $request->validated('id');
        $reasons = $request->validated('reason');

        $result = DB::transaction(function () use ($ids, $reasons) {
            $bookings = BookingRecord::whereIn('id', $ids)->get();

            foreach ($bookings as $booking) {
                if ($booking->status === 'rejected') {
                    throw new \Exception(
                        "Booking ID {$booking->id} is already rejected."
                    );
                } elseif ($booking->status !== 'pending') {
                    throw new \Exception(
                        "Booking ID {$booking->id} cannot be rejected because its status is 
                        '{$booking->status}'. Only pending status bookings can be rejected."
                    );
                }
            }

            BookingRecord::whereIn('id', $ids)->update([
                'status' => 'rejected',
            ]);

            foreach ($ids as $id) {
                BookingReject::create([
                    'reason'            => $reasons[$id],
                    'booking_record_id' => $id,
                ]);
            }

            return BookingRecord::whereIn('id', $ids)->get();
        });

        return BookingRejectResource::collection($result)->response()->setStatusCode(200);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   approve
    Summary     :   Approve one or more booking(s)
    Description :   This endpoint allows administrators to approve pending bookings.
                    Approved bookings will generate room bills for monthly payments.
    --------------------------------------------------------------------------
    */
    public function approve(BookingApproveRequest $request) 
    {
        $ids = $request->validated('id');

        $bookings = BookingRecord::query()
            ->select(
                'id', 'room_id', 'status', 'total'
            )
            ->with([
                'room' => fn ($q) => $q->select(
                    'id', 'price'
                )
            ])
            ->whereIn('id', $ids)
            ->get();

        foreach ($bookings as $booking) {
            if ($booking->status === 'approved') {
                throw new \Exception(
                    "Booking ID {$booking->ids} is already approved."
                );
            } elseif ($booking->status !== 'pending') {
                throw new \Exception(
                    "Booking ID {$booking->ids} cannot be approved because its status is 
                    '{$booking->status}'. Only pending status bookings can be approved."
                );
            }
        }

        DB::transaction(function () use ($bookings) {
            foreach ($bookings as $booking) {
                $booking->update([
                    'status' => 'approved'
                ]);

                RoomBill::create([
                    'status'        => 'unpaid',
                    'amount_left'   => $booking->total,
                    'next_due_date' => now()->addDay(),
                    'booking_record_id'  => $booking->id,
                    'current_month_bill' => $booking->room->price,
                ]);
            }
        });

        return (new BookingApproveResource($bookings))->response()->setStatusCode(200);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   export
    Summary     :   Export bookings data to CSV file
    Description :   This endpoint exports booking information to a CSV file with filters
                    for date range, status and room.
    --------------------------------------------------------------------------
    */
    public function export(BookingExportRequest $request) 
    {
        $payload = $request->validated();

        $bookings = BookingRecord::query()
            ->select(
                'id', 'room_id', 'user_id', 'move_in', 
                'move_out', 'rental_duration', 'status', 
                'total', 'created_at'
            )
            ->with([
                'room' => fn ($q) => $q->select(
                    'id', 'name'
                ),
                'user' => fn ($q) => $q->select(
                    'id', 'name'
                ),
                'contact' => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'name', 
                    'email', 'phone_number'
                )
            ])
            ->whereDate('created_at', '>=', $payload['start_date'])
            ->whereDate('created_at', '<=', $payload['end_date'])
            ->when(isset($payload['status']), function ($query) use ($payload) {
                $query->where('status', $payload['status']);
            })
            ->when(isset($payload['rooms']), function ($query) use ($payload) {
                $query->where('room_id', $payload['rooms']);
            })
            ->orderBy('id');

        if (!$bookings->exists()) {
            abort(404, 'No bookings found for the selected filters.');
        }

        return response()->streamDownload(function () use ($bookings) {

            $handle = fopen('php://output', 'w');

            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Booking ID', 'Room', 'User',
                'Move In', 'Move Out', 'Total',
                'Status', 'Booking Name', 'Booking Email',
                'Booking Phone',
            ]);

            $bookings->chunkById(500, function ($records) use ($handle) {

                foreach ($records as $booking) {
                    fputcsv($handle, [
                        $booking->id,
                        $booking->room?->name,
                        $booking->user?->name,
                        $booking->move_in,
                        $booking->move_out,
                        $booking->total,
                        $booking->status,
                        $booking->contact->name,
                        $booking->contact->email,
                        $booking->contact->phone
                    ]);
                }

            });

            fclose($handle);

        },  'bookings-export-' . now()->format('Y-m-d-H-i-s') . '.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]
        );
    }
}
