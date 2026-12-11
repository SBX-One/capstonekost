<?php

namespace App\Http\Controllers\Api\V1\Admin\Dashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

// Model Imports
use App\Models\Room;
use App\Models\BookingRecord;
use App\Models\PaymentRecord;

// Resource Imports
use App\Http\Resources\Api\V1\Admin\Dashboard\DashboardIndexResource;

class DashboardController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    Name        :   index
    Summary     :   Get admin dashboard overview data
    Description :   This endpoint returns comprehensive dashboard data for administrators
                    including room status overview, booking status counts, recent bookings,
                    and total payments for the current month.
    |--------------------------------------------------------------------------
    */
    public function index() 
    {
        $roomOverview = Room::query()
            ->selectRaw("
                COUNT(*) AS total,
                SUM(status = 'available') AS available,
                SUM(status = 'occupied') AS occupied
            ")
            ->first();

        $bookingStatusOverview = BookingRecord::query()
            ->selectRaw("
                SUM(status = 'pending') AS pending,
                SUM(status = 'cancelled') AS cancelled,
                SUM(status = 'rejected') AS rejected,
                SUM(status = 'approved') AS approved,
                SUM(status = 'active') AS active,
                SUM(status = 'completed') AS completed
            ")
            ->first();
        
        $recentBookings = BookingRecord::query()
            ->select(
                'id', 'room_id', 'user_id', 'move_in', 
                'move_out', 'rental_duration', 'total', 
                'status'
            )
            ->with([
                'room'    => fn ($q) => $q->select(
                    'id', 'name'
                ),
                'user'    => fn ($q) => $q->select(
                    'id', 'name', 'email'
                ),
                'contact' => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'name', 
                    'email', 'phone_number'
                )
            ])
            ->latest('created_at')
            ->limit(5)
            ->get();
        
        $paymentThisMonth = PaymentRecord::query()
            ->select(
                'id', 'amount'
            )
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->sum('amount');

        return (new DashboardIndexResource([
            'room_overview'      => $roomOverview,
            'booking_status'     => $bookingStatusOverview,
            'recent_bookings'    => $recentBookings,
            'payment_this_month' => $paymentThisMonth
        ]));
    } 
}
