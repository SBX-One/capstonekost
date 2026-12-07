<?php

namespace App\Http\Controllers\Api\V1\Tenant\Booking;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

// Phone Formatter Imports
use libphonenumber\PhoneNumberFormat;
use libphonenumber\PhoneNumberUtil;

// Model Imports 
use App\Models\BookingRecord;
use App\Models\Room;
use App\Models\BookingContact;
use App\Models\BookingCancellation;

// Resource Imports 
use App\Http\Resources\Api\V1\Tenant\Booking\BookingIndexResource;
use App\Http\Resources\Api\V1\Tenant\Booking\BookingIndexRecentResource;
use App\Http\Resources\Api\V1\Tenant\Booking\BookingShowResource;
use App\Http\Resources\Api\V1\Tenant\Booking\BookingBookResource;
use App\Http\Resources\Api\V1\Tenant\Booking\BookingDetailResource;
use App\Http\Resources\Api\V1\Tenant\Booking\BookingCancelResource;

// Request Imports
use App\Http\Requests\Api\V1\Tenant\Booking\BookingShowRequest;
use App\Http\Requests\Api\V1\Tenant\Booking\BookingBookRequest;
use App\Http\Requests\Api\V1\Tenant\Booking\BookingCancelRequest;
use App\Http\Requests\Api\V1\Tenant\Booking\BookingShowDetailRequest;
use App\Http\Requests\Api\V1\Tenant\Booking\BookingIndexRequest;

class BookingController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    Name        :   showList
    Summary     :   Get a paginated list of bookings with filtering and search capabilities
    Description :   This endpoint returns a paginated list of bookings for the authenticated user
                    with optional filtering by search term. It includes room details, booking contact,
                    and recent booking information. 
    --------------------------------------------------------------------------
    */
    public function showList(BookingIndexRequest $request) 
    {
        $userId = Auth::id();
        $search = $request->validated('search');

        $room         = fn ($q) => $q->select(
            'id', 'room_type_id', 'name', 'floor', 
            'price', 'status', 'overview', 'description', 
            'rules'
        );

        $contact      = fn ($q) => $q->select(
            'id', 'booking_record_id', 'name', 
            'phone_number', 'email'
        );

        $user         = fn ($q) => $q->select(
            'id', 'name', 'email'
        );

        $roomType     = fn ($q) => $q->select(
            'id', 'name'
        );

        $facilities   = fn ($q) => $q->select(
            'facilities.id', 'facilities.name', 
            'facilities.icon_name'
        );

        $utilities    = fn ($q) => $q->select(
            'utilities.id', 'utilities.name', 
            'utilities.icon_name'
        );

        $imagePaths   = fn ($q) => $q->select(
            'id', 'room_id', 'image_path', 
            'sort_order'
        );

        $bookings = BookingRecord::query()
            ->select([
                'id', 'room_id', 'user_id', 'move_in', 
                'move_out', 'rental_duration', 'status', 
                'total', 'created_at'
            ])
            ->with([
                'room'    => $room,
                'contact' => $contact,
                'user'    => $user,
                'room.roomType'   => $roomType,
                'room.facilities' => $facilities,
                'room.utilities'  => $utilities,
                'room.imagePaths' => $imagePaths,

            ])
            ->where('user_id', $userId)
            ->when(request()->filled('search'), function ($query) use ($search) {
                $query->where(function ($query) use ($search) {
                    $query->whereHas('room', function ($query) use ($search) {
                        $query->where('name', 'like', "%{$search}%");
                    });
                });
            })

            ->orderByDesc('created_at')
            ->paginate(5)
            ->withQueryString();

        $recentBooking = null;

        if (!request()->filled('search')) {
            $recentBooking = BookingRecord::query()
                ->select([
                    'id', 'room_id', 'user_id', 'move_in', 
                    'move_out', 'rental_duration', 'status', 
                    'total', 'created_at'
                ])
                ->with([
                    'room'    => $room,
                    'user'    => $user,
                    'contact' => $contact,
                    'room.roomType'   => $roomType,
                    'room.facilities' => $facilities,
                    'room.utilities'  => $utilities,
                    'room.imagePaths' => $imagePaths,
                ])
                ->where('user_id', $userId)
                ->orderBy('created_at', 'desc')
                ->limit(1);
        }

        return new BookingIndexResource([
            'recent_booking' => $recentBooking,
            'history_bookings' => $bookings,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   showRoom
    Summary     :   Returns data regarding a room for booking page when a user clicked booked on a specific room
    Description :   This endpoint returns detailed information about a specific room including
                    room type, facilities, utilities, and booking availability for the selected dates.
    --------------------------------------------------------------------------
    */
    public function showRoom(BookingShowRequest $request, string $id)
    {
        $room = Room::query()
            ->select([
                'id', 'name', 'price', 'status',
                'floor', 'overview', 'description',
                'rules'
            ])
            ->with([
                'roomType'   => fn ($q) => $q->select(
                    'id', 'name'
                ),
                'facilities' => fn ($q) => $q->select(
                    'facilities.id', 'facilities.name', 
                    'facilities.icon_name'
                ),
                'utilities'  => fn ($q) => $q->select(
                    'utilities.id', 'utilities.name', 
                    'utilities.icon_name'
                ),
                'bookingRecords' => fn ($q) => $q->select(
                    'id', 'room_id', 'move_in', 'move_out'
                )
                ->whereIn('status', ['pending', 'approved', 'active'])
            ])
            ->findOrFail($id);

        return (new BookingShowResource($room))
            ->response()
            ->setStatusCode(200);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   showBookingDetail
    Summary     :   Get detailed information about specific booking(s)
    Description :   This endpoint returns detailed information for specific booking(s) including
                    room details, contact information, room bill status, and cancellation/rejection reasons.
    --------------------------------------------------------------------------
    */
    public function showBookingDetail(BookingShowDetailRequest $request) 
    {
        $ids    = $request->validated('id');
        $userId = Auth::id();

        $roomDetailData = BookingRecord::query()
            ->select('id', 'room_id', 'user_id', 'move_in', 'move_out', 'rental_duration', 'status', 'total', 'created_at')
            ->with([
                'room'     => fn ($q) => $q->select(
                    'id', 'name', 'room_type_id', 
                    'price', 'floor'
                ),
                'contact'  => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'name', 
                    'phone_number', 'email'
                ),
                'roomBill' => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'status', 
                    'next_due_date'
                ),
                'room.roomType'   => fn ($q) => $q->select(
                    'id', 'name'
                ),
                'bookingReject'   => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'reason'
                ),
                'room.facilities' => fn ($q) => $q->select(
                    'facilities.id', 'facilities.name', 
                    'facilities.icon_name'
                ),
                'room.utilities'  => fn ($q) => $q->select(
                    'utilities.id', 'utilities.name', 
                    'utilities.icon_name'
                ),
                'room.imagePaths' => fn ($q) => $q->select(
                    'id', 'room_id', 'image_path', 
                    'sort_order'
                ),
                'bookingCancellation' => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'reason'
                ),
                'roomBill.paymentRecord' => fn ($q) => $q->select(
                    'id', 'room_bill_id', 'amount', 'created_at'
                )
                ->orderByDesc('created_at')
                ->limit(1),
            ])
            ->where('user_id', $userId)
            ->whereIn('id', $ids)
            ->get();
        
        return BookingDetailResource::collection($roomDetailData);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   book
    Summary     :   Create a new room booking
    Description :   This endpoint allows authenticated users to book a room by providing
                    booking details including move-in/out dates, rental duration, and contact information.
    --------------------------------------------------------------------------
    */
    public function book(BookingBookRequest $request, string $id)
    {
        $room    = Room::findOrFail($id);
        $userId  = Auth::id();
        $payload = $request->validated();
        
        $bookingRecord = DB::transaction(function () use (
            $payload, $userId, $request, $id, $room
        ) {
            $existingBookings = BookingRecord::query()
                ->where('room_id', $id)
                ->where('move_in', '<=', $payload['move_out'])
                ->where('move_out', '>=', $payload['move_in'])
                ->whereIn('status', ['pending', 'active'])
                ->exists();

            if ($existingBookings) {
                throw new \Exception(
                    'This room is already booked for the selected dates.'
                );
            }

            $months = Carbon::parse($payload['move_in'])->diffInDays(Carbon::parse($payload['move_out'])) / 30;

            if ($months != $payload['rental_duration']) {
                throw new \Exception(
                    'Move in and move out dates are not equal to '
                    . $payload['rental_duration']
                    . ' month(s) rental duration.'
                );
            }

            $phoneNumberUtil = PhoneNumberUtil::getInstance();
            $number          = $phoneNumberUtil->parse($payload['phone'], 'ID');

            if (!$phoneNumberUtil->isValidNumber($number)) {
                throw new \InvalidArgumentException(
                    'Invalid phone number format.'
                );
            }

            $phone = $phoneNumberUtil->format($number, PhoneNumberFormat::E164);

            $bookingRecord = BookingRecord::query()->create([
                'room_id'  => $id,
                'user_id'  => $userId,
                'move_in'  => $payload['move_in'],
                'move_out' => $payload['move_out'],
                'total'    => $room->price * $payload['rental_duration'],
                'rental_duration' => $payload['rental_duration'],
            ]);

            $bookingContact = BookingContact::query()->create([
                'name'    => $payload['name'],
                'email'   => $payload['email'],
                'user_id' => $userId,
                'phone_number' => $phone,
                'booking_record_id' => $bookingRecord->id,
            ]);

            return $bookingRecord->refresh();
        });

        return response()->json([
            'message' => 'Booking created.'
        ], 201);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   bookingCancel
    Summary     :   Cancel an existing booking
    Description :   This endpoint allows authenticated users to cancel a pending booking.
                    Only bookings with 'pending' status can be cancelled.
    --------------------------------------------------------------------------
    */
    public function bookingCancel(BookingCancelRequest $request, string $id)
    {
        $reason  = $request->validated('reason');
        $booking = BookingRecord::findOrFail($id);
        
        if ($booking->status === 'cancelled') {
            throw new \Exception(
                "Booking ID {$booking->id} is already cancelled."
            );
        } else if ($booking->status !== 'pending') {
            throw new \Exception(
                "Booking ID {$booking->id} cannot be cancelled because its status is 
                '{$booking->status}'. Only pending status bookings can be approved."
            );
        }

        $booking->update([
            'status' => 'cancelled'
        ]);

        BookingCancellation::query()->create([
            'reason' => $reason,
            'booking_record_id' => $booking->id
        ]);
        
        return response()->json([
            'message' => 'Booking cancelled succesfully.'
        ], 200);
    }
}
