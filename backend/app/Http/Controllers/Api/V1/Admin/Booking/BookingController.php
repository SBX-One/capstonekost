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
    Name        :   index
    Summary     :   Get a paginated list of all bookings with filtering capabilities
    Description :   This endpoint returns a paginated list of all bookings in the system
                    with optional filtering by search term and status.
    Permissions :   authenticated, admin
    Response    :   BookingIndexResource
    Route       :   GET /api/v1/admin/bookings
    Parameters  :   
        - search (string, optional) : Search term to filter bookings by room name
        - status (string, optional) : Filter bookings by status ('pending', 'approved', 'rejected', 'cancelled')
    Paginated   :   Yes
    Limit       :   10 records per page
    --------------------------------------------------------------------------
    */
    public function index(BookingIndexRequest $request)
    {
        $payload        = $request->validated();
        
        $bookingData    = BookingRecord::query()
            ->select(
                'id', 'room_id', 'user_id', 'move_in', 'move_out', 
                'rental_duration', 'status', 'total', 'created_at'
            )
            ->with([
                'room'      => fn ($q) => $q->select(
                    'id', 'name'
                ),
                'contact'   => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'name', 'phone_number', 'email'
                ),
                'user'      => fn ($q) => $q->select(
                    'id', 'name', 'email'
                )
            ])
            ->when($request->filled('search'), function ($query) use ($request) {
                return $query->whereHas('room', function ($query) use ($request) {
                    $query->where(
                        'name', 'like', '%' . $request->validated('search') . '%'
                    );
                });
            })
            ->when($request->filled('status'), function ($query) use ($request) {
                return $query->where('status', $request->validated('status'));
            })
            ->orderByDesc('created_at')
            ->paginate(10);
        
        return BookingIndexResource::collection($bookingData);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   show
    Summary     :   Get detailed information about specific booking(s)
    Description :   This endpoint returns detailed information for specific booking(s) including
                    room details, contact information, room bill status, cancellation/rejection reasons,
                    and payment records.
    Permissions :   authenticated, admin
    Response    :   BookingShowResource
    Route       :   GET /api/v1/admin/bookings/detail
    Parameters  :   
        - id (array) : Array of booking IDs to retrieve details for
    --------------------------------------------------------------------------
    */
    public function show(BookingShowDetailRequest $request)
    {
        $ids = $request->validated('id');

        $roomDetailData = BookingRecord::query()
            ->whereIn('id', $ids)
            ->select('id', 'room_id', 'user_id', 'move_in', 'move_out', 'rental_duration', 'status', 'total', 'created_at')
            ->with([
                'room' => fn ($q) => $q->select('id', 'name', 'room_type_id', 'price', 'floor'),
                'room.roomType' => fn ($q) => $q->select('id', 'name'),
                'room.facilities' => fn ($q) => $q->select('facilities.id', 'facilities.name', 'facilities.icon_name'),
                'room.utilities' => fn ($q) => $q->select('utilities.id', 'utilities.name', 'utilities.icon_name'),
                'room.imagePaths' => fn ($q) => $q->select('id', 'room_id', 'image_path', 'sort_order'),
                'contact' => fn ($q) => $q->select('id', 'booking_record_id', 'name', 'phone_number', 'email'),
                'bookingCancellation' => fn ($q) => $q->select('id', 'booking_record_id', 'reason'),
                'bookingReject' => fn ($q) => $q->select('id', 'booking_record_id', 'reason'),
                'roomBill' => fn ($q) => $q->select('id', 'booking_record_id', 'status', 'next_due_date'),
                'roomBill.paymentRecord' => fn ($q) => 
                    $q->select(
                        'id', 'room_bill_id', 'amount', 'created_at'
                    )
                    ->orderByDesc('created_at')
                    ->limit(1),
            ])
            ->get();
        
        return BookingShowResource::collection($roomDetailData);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   reject
    Summary     :   Reject one or more booking(s)
    Description :   This endpoint allows administrators to reject pending bookings.
                    Rejected bookings cannot be approved later.
    Permissions :   authenticated, admin
    Response    :   BookingRejectResource
    Route       :   POST /api/v1/admin/bookings/reject
    Parameters  :   
        - id (array) : Array of booking IDs to reject
        - reason (array) : Reasons for rejecting each booking (indexed by booking ID)
    --------------------------------------------------------------------------
    */
    public function reject(BookingRejectRequest $request)
    {
        $result = DB::transaction(function () use ($request) {
            $ids = $request->validated('id');
            $reasons = $request->validated('reason');

            $bookings = BookingRecord::whereIn('id', $ids)->get();

            foreach ($bookings as $booking) {
                if ($booking->status === 'rejected') {
                    throw new \Exception(
                        "Booking ID {$booking->id} is already rejected."
                    );
                } elseif ($booking->status !== 'pending') {
                    throw new \Exception(
                        "Booking ID {$booking->id} cannot be rejected because its status is '{$booking->status}'. Only pending status bookings can be rejected."
                    );
                }
            }

            BookingRecord::whereIn('id', $ids)->update([
                'status' => 'rejected',
            ]);

            foreach ($ids as $id) {
                BookingReject::create([
                    'booking_record_id' => $id,
                    'reason' => $reasons[$id],
                ]);
            }

            return BookingRecord::whereIn('id', $ids)->get();
        });

        return BookingRejectResource::collection($result)
            ->response()
            ->setStatusCode(200);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   approve
    Summary     :   Approve one or more booking(s)
    Description :   This endpoint allows administrators to approve pending bookings.
                    Approved bookings will generate room bills for monthly payments.
    Permissions :   authenticated, admin
    Response    :   BookingApproveResource
    Route       :   POST /api/v1/admin/bookings/approve
    Parameters  :   
        - id (array) : Array of booking IDs to approve
    --------------------------------------------------------------------------
    */
    public function approve(BookingApproveRequest $request) 
    {
        $ids = $request->validated('id');

        $bookings = BookingRecord::query()
            ->select('id', 'room_id', 'status', 'total')
            ->with([
                'room' => fn ($q) => $q->select('id', 'price')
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
                    "Booking ID {$booking->ids} cannot be approved because its status is '{$booking->status}'. Only pending status bookings can be approved."
                );
            }
        }

        DB::transaction(function () use ($bookings) {
            foreach ($bookings as $booking) {
                $booking->update([
                    'status' => 'approved'
                ]);

                RoomBill::create([
                    'booking_record_id' => $booking->id,
                    'amount_left' => $booking->total,
                    'current_month_bill' => $booking->room->price,
                    'status' => 'unpaid',
                    'next_due_date' => now()->addDay(),
                ]);
            }
        });

        return (new BookingApproveResource($bookings))
                ->response()
                ->setStatusCode(200);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   export
    Summary     :   Export bookings data to CSV file
    Description :   This endpoint exports booking information to a CSV file with filters
                    for date range, status and room.
    Permissions :   authenticated, admin
    Response    :   CSV file download
    Route       :   GET /api/v1/admin/bookings/export
    Parameters  :   
        - start_date (date) : Start date for the export filter
        - end_date (date) : End date for the export filter
        - status (string, optional) : Filter bookings by status
        - rooms (string, optional) : Filter bookings by room ID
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
                'room' => fn ($q) => $q->select('id', 'name'),
                'user' => fn ($q) => $q->select('id', 'name'),
                'contact' => fn ($q) => $q->select('id', 'booking_record_id', 'name', 'email', 'phone_number')
            ])
            ->whereDate('created_at', '>=', $payload['start_date'])
            ->whereDate('created_at', '<=', $payload['end_date'])
            ->when(isset($payload['status']), function ($q) use ($payload) {
                $q->where('status', $payload['status']);
            })
            ->when(isset($payload['rooms']), function ($q) use ($payload) {
                $q->where('room_id', $payload['rooms']);
            })
            ->orderBy('id');

        if (!$bookings->exists()) {
            abort(404, 'No bookings found for the selected filters.');
        }

        return response()->streamDownload(function () use ($bookings) {

            $handle = fopen('php://output', 'w');

            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Booking ID',
                'Room',
                'User',
                'Move In',
                'Move Out',
                'Total',
                'Status',
                'Booking Name',
                'Booking Email',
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

        }, 'bookings-export-' . now()->format('Y-m-d-H-i-s') . '.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
