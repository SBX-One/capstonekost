
<?php

use Illuminate\Support\Facades\Route;

// Authentication
use App\Http\Controllers\Api\V1\Auth\AuthController;

// Meta
use App\Http\Controllers\Api\V1\Meta\RoomsMetaController;

// Admin Controllers
use App\Http\Controllers\Api\V1\Admin\Room\RoomController as AdminRoomController;
use App\Http\Controllers\Api\V1\Admin\Booking\BookingController as AdminBookingController;
use App\Http\Controllers\Api\V1\Admin\Dashboard\DashboardController as AdminDashboardController;
use App\Http\Controllers\Api\V1\Admin\Payment\PaymentController as AdminPaymentController;
use App\Http\Controllers\Api\V1\Admin\Facility\FacilityController;
use App\Http\Controllers\Api\V1\Admin\Issue\IssueController as AdminIssueController;

// Tenant Controllers
use App\Http\Controllers\Api\V1\Tenant\Room\RoomController as TenantRoomController;
use App\Http\Controllers\Api\V1\Tenant\Booking\BookingController as TenantBookingController;
use App\Http\Controllers\Api\V1\Tenant\Dashboard\DashboardController as TenantDashboardController;
use App\Http\Controllers\Api\V1\Tenant\Payment\PaymentController as TenantPaymentController;
use App\Http\Controllers\Api\V1\Tenant\Issue\IssueController as TenantIssueController;


/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/

// Authentication
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/refresh', [AuthController::class, 'refresh']);

// Metadata
Route::get('/rooms/meta', [RoomsMetaController::class, 'meta']);

// Public Rooms
Route::prefix('tenant/rooms')->controller(TenantRoomController::class)->group(function () {
    Route::get('/', 'showList');
    Route::get('/{id}', 'showRoom');
});


/*
|--------------------------------------------------------------------------
| Authenticated Routes
|--------------------------------------------------------------------------
*/

Route::middleware('auth:api')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);

    /*
    |--------------------------------------------------------------------------
    | Admin Routes
    |--------------------------------------------------------------------------
    */

    Route::prefix('admin')->middleware('role:admin')
        ->group(function () {

            // Dashboard
            Route::get('/dashboard', [AdminDashboardController::class, 'index']);

            // Rooms
            Route::prefix('rooms')->controller(AdminRoomController::class)
                ->group(function () {
                    Route::get('/', 'showList');
                    Route::post('/create', 'createRoom');
                    Route::get('/export', 'exportRoomData');
                    Route::get('/{id}', 'showRoom');
                    Route::get('/detail/{id}', 'showRoomDetail');
                    Route::patch('/update/{id}', 'updateRoom');
                    Route::delete('/delete', 'deleteRoom');
                });

            // Room Facilities
            Route::post('/rooms/facilities/add', [FacilityController::class, 'add']);

            // Bookings Approve / Reject
            Route::post('/rooms/bookings/approve', [AdminBookingController::class, 'approve']);
            Route::post('/rooms/bookings/reject', [AdminBookingController::class, 'reject']);

            // Bookings
            Route::prefix('bookings')->controller(AdminBookingController::class)
                ->group(function () {
                    Route::get('/', 'showList');
                    Route::get('/detail', 'showDetail');
                    Route::get('/export', 'export');
                });

            // Payments
            Route::prefix('payments')->controller(AdminPaymentController::class)
                ->group(function () {
                    Route::get('/', 'showList');
                    Route::get('/detail', 'showDetail');
                    Route::get('/record', 'listBookings');
                    Route::post('/record', 'recordPayment');
                    Route::get('/export', 'export');
                });

            // Issues
            Route::prefix('issues')->controller(AdminIssueController::class)
                ->group(function () {
                    Route::get('/', 'showList');
                    Route::get('/detail', 'showDetail');
                    Route::post('/handle', 'issueHandle');
                    Route::patch('/resolve', 'issueResolve');
                });
        });


    /*
    |--------------------------------------------------------------------------
    | Tenant Routes
    |--------------------------------------------------------------------------
    */

    Route::prefix('tenant')->middleware('role:tenant')
        ->group(function () {

            // Dashboard
            Route::get('/dashboard', [TenantDashboardController::class, 'index']);

            // Bookings
            Route::prefix('bookings')->controller(TenantBookingController::class)
                ->group(function () {
                    Route::get('/', 'showList');
                });

            // Room Booking
            Route::prefix('rooms/book')->controller(TenantBookingController::class)
                ->group(function () {
                    Route::get('/detail', 'showBookingDetail');
                    Route::get('/{id}', 'showRoom');
                    Route::post('/{id}', 'book');
                    Route::post('/cancel/{id}', 'bookingCancel');
                });


            // Payments
            Route::prefix('payments')->controller(TenantPaymentController::class)
                ->group(function () {
                    Route::get('/', 'showList');
                    Route::get('/detail', 'showDetail');
                    Route::get('/current/{id}', 'showCurrentPayment');
                    Route::patch('/confirm', 'confirmPlan');
                });


            // Issues
            Route::prefix('issues')->controller(TenantIssueController::class)
                ->group(function () {
                    Route::get('/', 'showList');
                    Route::get('/detail', 'showDetail');
                    Route::get('/form', 'fetchActiveRooms');
                    Route::post('/', 'issueReport');
                });
        });
});