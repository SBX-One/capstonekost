# Kosanmu Backend 
> This is a simple documentation written by hand by Albin von Ivandito-Versternberg on how to install and deploy the backend side of the Kosanmu Capstone Project
## Table of Contents 
- [Features](#features)
- [Changes](#changes)
- [Installation Guide](#installation-guide)
- [Deployment Guide](#deployment-guide)
## Changes
- **v1.0** Initial writing of this README.md project installation and deployment guide.
## Features
- **Auth:** 
Kosanmu Backend has user authentication and role based user authorization for security purposes. It has 2 main user roles: `Admin` and `Tenant`. 
- **Public:** 
Kosanmu Backend has a couple public endpoints that can be accessed by anyone. These endpoints are used for the frontend to retrieve data from the backend. Such public data that are to be delivered to the frontend side are of the list of rooms, metadata for data filtering purposes.
- **Admin:** 
Kosanmu backend has an Admin based authorised endpoints. These endpoints offer features such as: 
    1. Room Management
    2. Payment Management and Recording
    3. Issue Management and Handling
    4. Booking Management 
    5. Data Export
    6. Dashboard for Summarised Data
- **Tenant:**
Kosanmu backend has a Tenant based authorised endpoints. These endpoints offer features such as: 
    1. Room Browsing 
    2. Room Booking
    3. Room Complain Issue
    4. Room Billing and Payment Plan Selection
    5. Dashboard for Summarised Data
## Installation Guide 
### Requirements
| Name  | Version | Notes |
| :-----: | ----- | :---- | 
| PHP   | v8.5.10  | Installed together with Laragon (v8.6.1) |
| MySQL | v8.4.3   | Installed together with Laragon (v8.6.1) |
| NodeJS | v22.21.1 |
| npm | v11.7.0 |
### 1. Clone the Repository
Please run these commands
```bash
git clone https://github.com/SBX-One/capstonekost.git
cd capstonekost/backend
```
The backend files of course lives in the `/backend` folder so please do run the command `cd capstonekost/backend`.
### 2. Run Set-Up Scripts
Please run these commands **(INSIDE THE `/backend` FOLDER)** : 
```bash
composer run setup
```
This command alone will install all of the dependencies, libraries, and a single `.env` file in which you can edit later on.
### 3. Configure `.env` File
Modify these variables inside the `.env` file. **MAKE SURE ITS ALL ACCORDING TO YOUR MYSQL SETTINGS**
```bash
DB_CONNECTION=mysql
DB_HOST=
DB_PORT=
DB_DATABASE=
DB_USERNAME=
DB_PASSWORD=
```
**IF** you don't have this variable yet inside the `.env` file (This should already be included inside so please check it): 
```bash
JWT_SECRET=thisisjwtsecretkeyhahaha
JWT_ALGO=HS256
```
You **MUST** run this command first:
```bash
php artisan jwt:secret
```
### 4. Run the Server 
Run this command to run the Laravel Backend Server: 
```bash
php artisan serve
```
**MAKE SURE YOUR MYSQL SERVER IS ALSO RUNNING**
## Deployment Guide
The deployment process is very much still simple, you just need to modify a few variables inside some files like the `.env` file. 
### 1. Modify `.env` File
Modify these variables inside the `.env` file to set them up for deployment ready state: 
```bash
APP_DEBUG=false #TO PREVENT BACKEND SECRETS LEAKING
APP_URL=(YOUR APP URL HERE)
```
### 2. Modify `config/cors.php` File
Please modify these variables according to your deployment CORS safety standard: 
```php
'paths' => ['*'],

'allowed_methods' => ['*'],

'allowed_origins' => ['*'],

'allowed_origins_patterns' => [],

'allowed_headers' => ['*'],

'exposed_headers' => [],

'max_age' => 0,

'supports_credentials' => false,
```
### 3. Import the Data
I've provided a sample database `.sql` file, please import it to the database you've created for the backend. The file name is : 

`kosanmu-fix-db.sql`