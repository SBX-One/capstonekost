<?php

use Illuminate\Support\Facades\Schedule;

/*
|--------------------------------------------------------------------------
    Name        :   BookingAutoComplete
    Summary     :   When ran, this command will set any booking that has a move_out date in the past and set its status to 
                    completed.
    Description :   This scheduled job will run every single day at exactly 00:00 and will run Laravel Eloquent to check 
                    the 'booking_records' table to search for booking which booking status is active and its 'move_out' column 
                    datetime data value is in the past
|--------------------------------------------------------------------------
*/
Schedule::command('app:booking-auto-complete')
    ->daily();

/*
|--------------------------------------------------------------------------
    Name        :   InitialPaymentCheck
    Summary     :   Will run every minute to check for booking room bills and cancels the booking if initial payment not paid
    Description :   This scheduled job will run every minute to check for booking records through Laravel Eloquent and
                    do a whereHas() and filtering query to check for overdue and unpaid status room bill then sets the
                    booking status to cancelled. 
|--------------------------------------------------------------------------
*/
Schedule::command('app:initial-payment-check')
    ->everyMinute();

/*
|--------------------------------------------------------------------------
    Name        :   BillCheckOverdue
    Summary     :   Will run every minute to check for booking record's room bill and sets it to overdue
    Description :   This scheduled job will run every minute to check for booking record's room bill table which hasn't made
                    its payment before the 'next_due_date' column datetime value using Laravel Eloquent through where()
                    and filtering methods. If data found, will set its booking record's room bill status to overdue. Will
                    check for 'room_bills' table 'current_month_bill' != 0 and 'next_due_date' <= now() and sets the 'status'
                    to 'overdue'
|--------------------------------------------------------------------------
*/
Schedule::command('app:bill-check-overdue')
    ->everyMinute();

/*
|--------------------------------------------------------------------------
    Name        :   BookingAutoBilling
    Summary     :   Run daily to check a booking record's room bill and sets new due date and due amount
    Description :   This scheduled job will run daily to check booking records room bill table and adds new due date and 
                    amount for active bookings. Will also check for extra payments and set the amount due based off the 
                    extra payment made if indeed extra payment was made. 
|--------------------------------------------------------------------------
*/
Schedule::command('app:booking-auto-billing')
    ->daily();