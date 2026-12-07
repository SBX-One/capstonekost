<?php

namespace App\Http\Controllers\Api\V1\Tenant\Dashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

// Model Imports
use App\Models\Room;
use App\Models\BookingRecord;
use App\Models\PaymentRecord;
use App\Models\RoomBill;

// Resource Imports
use App\Http\Resources\Api\V1\Tenant\Dashboard\DashboardIndexResource;

class DashboardController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    Name        :   index
    Summary     :   Get dashboard overview data for the authenticated user
    Description :   This endpoint returns comprehensive dashboard data including:
                    booking status counts, current month bills, booking history,
                    payment history and total amount paid.
    --------------------------------------------------------------------------
    */
    public function index() 
    {
        $userId = Auth::id();

        $bookingStatus = BookingRecord::query()
            ->selectRaw("
                SUM(status = 'pending') AS pending,
                SUM(status = 'active') AS active
            ")
            ->first();
        
        $thisMonthBill = BookingRecord::query()
            ->select('id')
            ->with([
                'roomBill' => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'current_month_bill'
                )
            ])
            ->where('user_id', $userId)
            ->where('status', 'active')
            ->get();

        $bookingHistory = BookingRecord::query()
            ->select(
                'id', 'room_id', 'move_in', 'move_out', 
                'rental_duration', 'total', 'status'
            )
            ->with([
                'room' => fn ($q) => $q->select(
                    'id', 'name', 'room_type_id', 
                    'price', 'floor'
                ),
                'room.roomType'   => fn ($q) => $q->select(
                    'id', 'name'
                ),
                'room.imagePaths' => fn ($q) => $q->select(
                    'id', 'room_id', 'image_path', 'sort_order'
                )
            ])
            ->where('user_id', $userId)
            ->orderByDesc('created_at')
            ->get();

        $paymentHistory = PaymentRecord::query()
            ->select(
                'id', 'booking_record_id', 'amount', 
                'created_at'
            )
            ->with([
                'bookingRecord.room' => fn ($q) => $q->select(
                    'id', 'name'
                )
            ])
            ->whereHas('bookingRecord', function ($q) use ($userId) {
                $q->where('user_id', $userId)
                  ->whereIn('status', ['active', 'completed']);
            })
            ->get();

        $totalAmountPaid = $paymentHistory->sum('amount');

        return (new DashboardIndexResource([
            'booking_status'    => $bookingStatus,
            'this_month_bill'   => $thisMonthBill,
            'booking_history'   => $bookingHistory,
            'payment_history'   => $paymentHistory,
            'total_amount_paid' => $totalAmountPaid
        ]));
    }
}
