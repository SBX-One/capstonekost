# Kosanmu Backend 
> This is a simple documentation written by hand by Albin von Ivandito-Versternberg on how to install and deploy the backend side of the Kosanmu Capstone Project
## Table of Contents 
- [Features](#features)
- [Installation Guide](#installation-guide)
- [Changes](#changes)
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
