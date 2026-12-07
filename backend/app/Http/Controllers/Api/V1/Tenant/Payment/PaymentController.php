<?php

namespace App\Http\Controllers\Api\V1\Tenant\Payment;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

// Model Imports
use App\Models\RoomBill;
use App\Models\BookingRecord;

// Resource Imports
use App\Http\Resources\Api\V1\Tenant\Payment\PaymentShowListResource;
use App\Http\Resources\Api\V1\Tenant\Payment\PaymentShowDetailResource;

// Request Imports
use App\Http\Requests\Api\V1\Tenant\Payment\PaymentConfirmPlanRequest;
use App\Http\Requests\Api\V1\Tenant\Payment\PaymentShowDetailRequest;
use App\Http\Requests\Api\V1\Tenant\Payment\PaymentShowListRequest;
use App\Http\Resources\Api\V1\Tenant\Payment\PaymentCurrentResource;

class PaymentController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    Name        :   showList
    Summary     :   Get a paginated list of room bills with filtering capabilities
    Description :   This endpoint returns a paginated list of room bills for the authenticated
                    user with optional filtering by bill status.
    |--------------------------------------------------------------------------
    */
    public function showList(PaymentShowListRequest $request)
    {
        $userId  = Auth::id();
        $payload = $request->validated();

        $roomBills = BookingRecord::query()
            ->select(
                'id', 'room_id', 'user_id', 'move_in', 
                'move_out', 'total', 'status'
            )
            ->with([
                'room' => fn ($q) => $q->select(
                    'id', 'name', 'room_type_id'
                ),
                'room.roomType' => fn ($q) => $q->select(
                    'id', 'name'
                ),
                'roomBill' => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'payment_plan', 
                    'amount_left', 'status', 'next_due_date'
                )
                ->withSum('paymentRecord as total_paid', 'amount'),

                'bookingCancellation' => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'reason'
                )
            ])
            ->when(isset($payload['filter']), function ($query) use ($payload) {
                $query->whereHas('roomBill', function ($query) use ($payload) {
                    $query->where('status', $payload['filter']);
                });
            })
            ->where('user_id', $userId)
            ->whereHas('roomBill')
            ->orderBy('created_at', 'desc')
            ->paginate(9);

        return PaymentShowListResource::collection($roomBills);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   showCurrentPayment
    Summary     :   Get detailed information about a specific room bill
    Description :   This endpoint returns detailed information about a specific room bill
                    including payment plan, status, and due date.
    |--------------------------------------------------------------------------
    */
    public function showCurrentPayment(string $id)
    {
        $userId = Auth::id();

        $detail = BookingRecord::query()
            ->select(
                'id', 'room_id', 'user_id', 'move_in', 
                'move_out', 'rental_duration', 'status', 
                'total'
            )
            ->with([
                'room' => fn ($q) => $q->select(
                    'id', 'name'
                ),
                'roomBill' => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'payment_plan', 
                    'status', 'current_month_bill', 'next_due_date'
                )
            ])
            ->where('user_id', $userId)
            ->findOrFail($id);

        return (new PaymentCurrentResource($detail));
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   confirmPlan
    Summary     :   Confirm or update payment plan for a room bill
    Description :   This endpoint allows authenticated users to confirm or update
                    the payment plan for a specific room bill.
    |--------------------------------------------------------------------------
    */
    public function confirmPlan(PaymentConfirmPlanRequest $request)
    {
         $userId   = Auth::id();
         $payload  = $request->validated();

         $roomBill = RoomBill::query()
            ->select(
                'id', 'booking_record_id', 'payment_plan'
            )
            ->with([
                'bookingRecord' => fn ($q) => $q->select(
                    'id', 'user_id'
                )
            ])
            ->whereNull('payment_plan')
            ->whereHas('bookingRecord', function ($query) use ($userId) {
                $query->where('user_id', $userId);
            })
            ->findOrFail($payload['billing_id']);

        $roomBill->update([
            'payment_plan' => $payload['plan'],
        ]);

        return response()->json([
            'message' => 'Payment plan successfully updated.',
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   showDetail
    Summary     :   Get detailed payment information for specific booking(s)
    Description :   This endpoint returns detailed payment information for specific
                    booking(s) including room details, payment status, and billing history.
    |--------------------------------------------------------------------------
    */
    public function showDetail(PaymentShowDetailRequest $request)
    {
        $ids    = $request->validated('id');
        $userId = Auth::id();

        $paymentDetail = BookingRecord::query()
            ->select(
                'id', 'room_id', 'user_id', 'move_in', 
                'move_out', 'rental_duration', 'status', 
                'total'
            )
            ->with([
                'room' => fn ($q) => $q->select(
                    'id', 'name', 'room_type_id'
                ),
                'roomBill' => fn ($q) => $q->select(
                        'id', 'booking_record_id', 'payment_plan', 
                        'status', 'amount_left'
                    )
                    ->withSum('paymentRecord as total_paid', 'amount'),
                'room.roomType' => fn ($q) => $q->select(
                    'id', 'name'
                ),
                'bookingCancellation' => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'reason', 
                    'created_at'
                )
            ])
            ->where('user_id', $userId)
            ->whereIn('id', $ids)
            ->orderBy('created_at', 'desc')
            ->get();

        return PaymentShowDetailResource::collection($paymentDetail);
    }
}
