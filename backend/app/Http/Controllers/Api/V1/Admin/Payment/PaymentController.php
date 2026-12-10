<?php

namespace App\Http\Controllers\Api\V1\Admin\Payment;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Carbon;

// Model Imports
use App\Models\BookingRecord;
use App\Models\RoomBill;
use App\Models\PaymentRecord;
use App\Models\Room;

// Resource Imports
use App\Http\Resources\Api\V1\Admin\Payment\PaymentShowListResource;
use App\Http\Resources\Api\V1\Admin\Payment\PaymentShowDetailResource;
use App\Http\Resources\Api\V1\Admin\Payment\PaymentListBookingsResource;

// Request Imports
use App\Http\Requests\Api\V1\Admin\Payment\RecordPaymentRequest;
use App\Http\Requests\Api\V1\Admin\Payment\PaymentExportRequest;

// Exception Imports
use Illuminate\Validation\ValidationException;

class PaymentController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    Name        :   showList
    Summary     :   Retrieve list of payment records
    Description :   This endpoint allows administrators to retrieve a paginated 
                    list of payment records with related booking and room information.
    |--------------------------------------------------------------------------
    */
    public function showList()
    {
        $paymentRecords = PaymentRecord::query()
            ->select(
                'id', 'booking_record_id', 'room_bill_id', 
                'amount', 'method', 'payment_date'
            )
            ->with([
                'roomBill' => fn ($q) => $q->select(
                    'id', 'payment_plan'
                ),
                'bookingRecord' => fn ($q) => $q->select(
                    'id', 'room_id', 'move_in', 'move_out'),
                'bookingRecord.room' => fn ($q) => $q->select(
                    'id', 'name'
                )
            ])
            ->orderBy('created_at', 'desc')
            ->paginate(10);
        
        return PaymentShowListResource::collection($paymentRecords)
            ->additional([
                'message' => 'Data fetched.'
            ]);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   showDetail
    Summary     :   Retrieve detailed information of payment records
    Description :   This endpoint allows administrators to retrieve detailed 
                    information about specific payment records by their IDs.
    |--------------------------------------------------------------------------
    */
    public function showDetail(Request $request)
    {
        $ids = $request->input('id');

        $paymentDetail = PaymentRecord::query()
            ->select(
                'id', 'booking_record_id', 'room_bill_id', 
                'amount', 'method', 'payment_date', 'note'
            )
            ->with([
                'roomBill'      => fn ($q) => $q->select(
                    'id', 'payment_plan'
                ),
                'bookingRecord' => fn ($q) => $q->select(
                    'id', 'room_id', 'move_in', 'move_out'
                ),
                'bookingRecord.room'          => fn ($q) => $q->select(
                    'id', 'room_type_id', 'name'
                ),
                'bookingRecord.room.roomType' => fn ($q) => $q->select(
                    'id', 'name'
                ),
            ])
            ->whereIn('id', $ids)
            ->get();

        return PaymentShowDetailResource::collection($paymentDetail)
            ->additional([
                'message' => 'Data fetched.'
            ]);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   listBookings
    Summary     :   Retrieve list of bookings for payment
    Description :   This endpoint allows administrators to retrieve a list of 
                    bookings that are eligible for payment with their related 
                    room and bill information.
    |--------------------------------------------------------------------------
    */
    public function listBookings()
    {
        $bookings = BookingRecord::query()
            ->select(
                'id', 'room_id', 'status'
            )
            ->with([
                'room'     => fn ($q) => $q->select(
                    'id', 'name', 'price'
                ),
                'contact'  => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'name'
                ),
                'roomBill' => fn ($q) => $q->select(
                    'id', 'booking_record_id', 'payment_plan', 
                    'amount_left'
                )
            ])
            ->whereIn('status', ['approved', 'active', 'overdue'])
            ->whereHas('roomBill', function ($q) {
                $q->whereIn('payment_plan', ['monthly', 'full']);
                $q->where('amount_left', '>', 0);
            })
            ->get();

        return PaymentListBookingsResource::collection($bookings)
            ->additional([
                'message' => 'Data fetched.'
            ]);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   recordPayment
    Summary     :   Record a new payment
    Description :   This endpoint allows administrators to record payments for 
                    bookings, updating room bills and booking statuses accordingly.
    |--------------------------------------------------------------------------
    */
    public function recordPayment(RecordPaymentRequest $request)
    {
        $payload = $request->validated();

        $payment = DB::transaction(function () use ($payload) {
            $booking = BookingRecord::query()
                ->select(
                    'id', 'status', 'total'
                )
                ->with([
                    'roomBill' => fn ($q) => $q->select(
                        'id', 'booking_record_id', 'amount_left',
                        'payment_plan', 'current_month_bill', 'next_due_date'
                    )
                ])
                ->findOrFail($payload['bookings_id']);

            $roomBill = RoomBill::query()
                ->where('id', $booking->roomBill->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (!in_array($booking->status, ['approved', 'active', 'overdue'])) {
                throw ValidationException::withMessages([
                    'bookings_id' => [
                        'Payment can only be made for bookings with approved, active, or overdue status.',
                    ],
                ]);
            }

            if (!in_array($roomBill->payment_plan, ['monthly', 'full'])) {
                throw ValidationException::withMessages([
                    'bookings_id' => [
                        'Payment can only be made for bookings with chosen payment plan.',
                    ],
                ]);
            }

            if ($payload['amount'] > $roomBill->amount_left) {
                throw ValidationException::withMessages([
                    'amount' => [
                        'Payment amount cannot exceed the remaining balance.',
                    ],
                ]);
            }

            if ($roomBill->payment_plan === 'full' &&
                $payload['amount'] != $roomBill->amount_left
            ) {
                throw ValidationException::withMessages([
                    'amount' => [
                        'Payment must cover the full remaining balance for bookings with a full payment plan.',
                    ],
                ]);
            }

            $newAmountLeft = $roomBill->amount_left - $payload['amount'];

            if ($booking->status === 'overdue') {
                if ($payload['amount'] < $roomBill->current_month_bill) {
                    throw ValidationException::withMessages([
                        'amount' => [
                            'Overdue payment must cover the entire outstanding monthly bill amount.',
                        ],
                    ]);
                }

                $roomBill->update([
                    'status'      => $newAmountLeft == 0 ? 'paid' : 'partial',
                    'amount_left' => $newAmountLeft,
                    'current_month_bill' => 0,
                ]);

            } else if ($booking->status === 'approved') {
                if ($payload['amount'] < $roomBill->current_month_bill) {
                    throw ValidationException::withMessages([
                        'amount' => [
                            'Initial payment must cover the initial bill amount.',
                        ],
                    ]);
                }

                $roomBill->update([
                    'status'             => $newAmountLeft == 0 ? 'paid' : 'partial',
                    'amount_left'        => $newAmountLeft,
                    'next_due_date'      => Carbon::parse($booking->move_in)->addMonth(),
                    'current_month_bill' => 0,
                ]);

                $booking->update([
                    'status' => 'active',
                ]);
            } else {
                $newMonthlyBill = max(
                    0,
                    $roomBill->current_month_bill - $payload['amount']
                );

                $roomBill->update([
                    'status'      => $newAmountLeft == 0 ? 'paid' : 'partial',
                    'amount_left' => $newAmountLeft,
                    'current_month_bill' => $newMonthlyBill,
                ]);
            }

            $payment = PaymentRecord::query()
                ->create([
                    'amount' => $payload['amount'],
                    'method' => $payload['method'],
                    'room_bill_id' => $roomBill->id,
                    'payment_date' => $payload['payment_date'],
                    'booking_record_id' => $booking->id,
                ]);

            return $payment;
        });

        return response()->json([
            'message' => 'Payment Record Created.',
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   export
    Summary     :   Export payment records to CSV
    Description :   This endpoint allows administrators to export payment records 
                    to a CSV file with filtering capabilities by date range, status,
                    and room ID.
    |--------------------------------------------------------------------------
    */
    public function export(PaymentExportRequest $request)
    {
        $payload  = $request->validated();

        $payments = RoomBill::query()
            ->select(
                'id', 'booking_record_id', 'payment_plan', 
                'amount_left', 'current_month_bill', 'status', 
                'created_at'
            )
            ->with([
                'bookingRecord'       => fn ($q) => $q->select(
                    'id', 'room_id', 'total'
                ),
                'bookingRecord.room'  => fn ($q) => $q->select(
                    'id', 'name'
                ),
                'latestPaymentRecord' => fn ($q) => $q->select(
                    'id', 'room_bill_id', 'amount', 
                    'payment_date'
                )
            ])
            ->withSum('paymentRecord as total_paid', 'amount')
            ->whereDate('created_at', '>=', $payload['start_date'])
            ->whereDate('created_at', '<=', $payload['end_date'])
            ->when(isset($payload['status']), function ($q) use ($payload) {
                $q->where('status', $payload['status']);
            })
            ->when(isset($payload['room_id']), function ($q) use ($payload) {
                $q->whereRelation('bookingRecord', 'room_id', $payload['room_id']);
            });

        if (!$payments->exists()) {
            abort(404, 'No bookings found for the selected filters.');
        }

        return response()->streamDownload(function () use ($payments) {

            $handle = fopen('php://output', 'w');

            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'ID', 'Booking Record ID', 'Room', 'Amount Paid',
                'Amount Left', 'Current Month Bill', 'Payment Plan',
                'Status', 'Last Payment Date', 'Total Booking',
            ]);

            $payments->chunkById(500, function ($records) use ($handle) {

                foreach ($records as $payment) {
                    fputcsv($handle, [
                        $payment->id,
                        $payment->booking_record_id,
                        $payment->bookingRecord?->room?->name,
                        $payment->total_paid ?? 0,
                        $payment->amount_left,
                        $payment->current_month_bill,
                        $payment->payment_plan,
                        $payment->status,
                        $payment->latestPaymentRecord?->payment_date,
                        $payment->bookingRecord?->total,
                    ]);
                }

            });

            fclose($handle);

        }, 'payments-export-' . now()->format('Y-m-d-H-i-s') . '.csv', [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
