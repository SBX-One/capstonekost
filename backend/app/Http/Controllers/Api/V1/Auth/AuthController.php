<?php

namespace App\Http\Controllers\Api\V1\Auth;

// Laravel Imports
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

// Model Imports
use App\Models\User;

// Phone Formatter Imports
use libphonenumber\PhoneNumberFormat;
use libphonenumber\PhoneNumberUtil;

// Resource Imports
use App\Http\Resources\Api\V1\Auth\AuthRegisterResource;
use App\Http\Resources\Api\V1\Auth\AuthLoginResource;
use App\Http\Resources\Api\V1\Auth\AuthRefreshResource;

// Request Validation Imports
use App\Http\Requests\Api\V1\Auth\AuthRegisterRequest;
use App\Http\Requests\Api\V1\Auth\AuthLoginRequest;

class AuthController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    Name        :   register
    Summary     :   Register a new user account
    Description :   This endpoint allows users to create a new account by providing
                    their personal information, phone number and password. The phone
                    number is validated and formatted according to Indonesian standards.
                    A tenant role is assigned to the newly created user.
    |--------------------------------------------------------------------------
    */
    public function register(AuthRegisterRequest $request)
    {
        $payload            = $request->validated();
        $phoneNumberUtil = PhoneNumberUtil::getInstance();     

        $number          = $phoneNumberUtil->parse($payload['phone'], 'ID');

        if (!$phoneNumberUtil->isValidNumber($number)) {
            throw new \InvalidArgumentException('Invalid phone number format.');
        }

        $phone = $phoneNumberUtil->format($number,PhoneNumberFormat::E164);

        $existingNumber = User::query()->where('phone', $phone)->first();

        if ($existingNumber) {
            return response()->json([
                'message' => 'Phone number has already been taken.'
            ], 422);
        } 

        $payload['phone']    = $phone;
        $payload['password'] = Hash::make($payload['password']);
        $payload['role']     = 'tenant'; 

        $user  = User::query()->create($payload)->refresh();
        $token = Auth::tokenById($user->id);

        return (new AuthRegisterResource([
            'token' => $token,
            'user'  => $user
        ]))->response()->setStatusCode(201);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   login
    Summary     :   Authenticate user and generate access token
    Description :   This endpoint validates user credentials (email/phone and password)
                    and returns a JWT token for authenticated sessions. If invalid
                    credentials are provided, an error response is returned.
    |--------------------------------------------------------------------------
    */
    public function login(AuthLoginRequest $request)
    {
        $payload = $request->validated();

        if (!$token = Auth::attempt($payload)) {
            return response()->json([
                'message' => 'Invalid credentials.'
            ], 401);
        }

        $user = Auth::user();

        return (new AuthLoginResource([
            'token' => $token,
            'user' => $user
        ]))->response()->setStatusCode(200);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   refresh
    Summary     :   Refresh user authentication token
    Description :   This endpoint generates a new JWT token for an authenticated
                    user. It's used to extend the session duration without requiring
                    the user to re-login.
    |--------------------------------------------------------------------------
    */
    public function refresh()
    {
        $user  = Auth::user();
        $token = Auth::refresh();

        return (new AuthRefreshResource([
            'token' => $token,
            'user' => $user
        ]))->response()->setStatusCode(200);
    }

    /*
    |--------------------------------------------------------------------------
    Name        :   logout
    Summary     :   Log out user and invalidate token
    Description :   This endpoint terminates the user's authentication session
                    by logging them out. The token is invalidated and cannot be
                    used for further requests until re-login.
    |--------------------------------------------------------------------------
    */
    public function logout()
    {
        Auth::logout();

        return response()->json([
            'message' => 'Successfully logged out'
        ], 200);
    }
}
