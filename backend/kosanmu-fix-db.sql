-- phpMyAdmin SQL Dump
-- version 6.0.0-dev+20260807.be5451492d
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 11, 2026 at 08:21 AM
-- Server version: 8.4.3
-- PHP Version: 8.5.10

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `kosanmu`
--

-- --------------------------------------------------------

--
-- Table structure for table `booking_cancellations`
--

CREATE TABLE `booking_cancellations` (
  `id` bigint UNSIGNED NOT NULL,
  `booking_record_id` bigint UNSIGNED NOT NULL,
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `booking_cancellations`
--

INSERT INTO `booking_cancellations` (`id`, `booking_record_id`, `reason`, `created_at`, `updated_at`) VALUES
(5, 25, 'I\'m interested in other rooms.', '2026-12-08 13:42:08', '2026-12-08 13:42:08');

-- --------------------------------------------------------

--
-- Table structure for table `booking_contacts`
--

CREATE TABLE `booking_contacts` (
  `id` bigint UNSIGNED NOT NULL,
  `booking_record_id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone_number` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `booking_contacts`
--

INSERT INTO `booking_contacts` (`id`, `booking_record_id`, `user_id`, `name`, `phone_number`, `email`, `created_at`, `updated_at`) VALUES
(20, 21, 2, 'Budi Santoso', '+62 81344592308', 'budi.santoso@kosanmu.test', '2026-10-30 13:59:35', '2026-10-30 13:59:35'),
(21, 22, 6, 'Fajar Nugroho', '+62 81234567890', 'fajar.nugroho@kosanmu.test', '2026-12-07 14:19:12', '2026-12-07 14:19:12'),
(22, 23, 3, 'Citra Dewa Dewintara', '+62 81733459871', 'citra.dewi@kosanmu.test', '2026-12-07 14:20:23', '2026-12-07 14:20:23'),
(23, 24, 11, 'I Gede Dhio Lawe Wikantara', '+62 85575432210', 'dhio.wikantara@gmail.com', '2026-12-07 14:21:46', '2026-12-07 14:21:46'),
(24, 25, 10, 'Albin von Ivandito-Versternberg', '+62 8135921704', 'albin.ivandito@gmail.com', '2026-12-07 10:40:47', '2026-12-07 10:40:47'),
(25, 26, 21, 'I Pt Mhendra Arya', '+62 81322457789', 'iptmahendra06@gmail.com', '2026-08-29 06:22:09', '2026-08-29 06:22:09'),
(26, 27, 22, 'Wastu Kayana', '+62 85433289205', 'wastu.kayana@yahoo.com', '2026-08-30 10:49:26', '2026-08-30 10:49:26'),
(27, 28, 2, 'Budi Santoso Jaya', '+62 8525573451', 'budi.santoso@kosanmu.test', '2026-09-30 07:00:37', '2026-09-30 07:00:37'),
(28, 29, 23, 'Amara Andersson', '+6287846829218', 'amara.andersson.666890@example.com', '2026-12-10 04:54:00', '2026-12-10 04:54:00'),
(29, 30, 23, 'Amara Andersson', '+6287846829218', 'amara.andersson.666890@example.com', '2026-12-10 05:08:25', '2026-12-10 05:08:25'),
(30, 31, 24, 'Amara Oke', '+6287846829218', 'amara.oke@example.com', '2026-12-10 09:21:31', '2026-12-10 09:21:31');

-- --------------------------------------------------------

--
-- Table structure for table `booking_records`
--

CREATE TABLE `booking_records` (
  `id` bigint UNSIGNED NOT NULL,
  `room_id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `move_in` datetime NOT NULL,
  `move_out` datetime NOT NULL,
  `rental_duration` int NOT NULL,
  `status` enum('pending','cancelled','rejected','approved','active','complete') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `total` int NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `booking_records`
--

INSERT INTO `booking_records` (`id`, `room_id`, `user_id`, `move_in`, `move_out`, `rental_duration`, `status`, `total`, `created_at`, `updated_at`, `deleted_at`) VALUES
(21, 1, 2, '2026-11-01 00:00:00', '2027-01-29 00:00:00', 2, 'active', 1400000, '2026-10-30 13:59:35', '2026-10-30 13:59:35', NULL),
(22, 11, 6, '2026-11-03 00:00:00', '2027-05-02 00:00:00', 6, 'active', 5400000, '2026-11-02 14:06:33', '2026-11-02 14:06:33', NULL),
(23, 21, 3, '2026-12-07 00:00:00', '2027-01-06 00:00:00', 1, 'active', 1100000, '2026-12-06 14:10:42', '2026-12-06 14:10:42', NULL),
(24, 22, 11, '2026-11-09 00:00:00', '2027-11-04 00:00:00', 12, 'active', 20400000, '2026-11-01 14:12:14', '2026-11-01 14:12:14', NULL),
(25, 4, 10, '2026-12-08 00:00:00', '2027-01-07 00:00:00', 1, 'cancelled', 700000, '2026-12-07 10:40:47', '2026-12-08 10:40:47', NULL),
(26, 7, 21, '2026-09-01 18:46:09', '2026-11-29 18:46:09', 3, 'rejected', 6000000, '2026-08-29 06:22:09', '2026-08-29 06:22:09', NULL),
(27, 8, 22, '2026-09-01 00:00:00', '2026-10-01 00:00:00', 1, 'rejected', 2100000, '2026-08-30 10:49:26', '2026-08-30 10:49:26', NULL),
(28, 13, 2, '2026-10-01 19:00:53', '2026-10-31 19:00:53', 1, 'complete', 1600000, '2026-09-30 07:00:37', '2026-09-30 07:00:37', NULL),
(29, 24, 23, '2026-12-22 00:00:00', '2027-01-21 00:00:00', 1, 'approved', 1800000, '2026-12-10 04:54:00', '2026-12-10 05:08:43', NULL),
(30, 2, 23, '2026-12-21 00:00:00', '2027-01-20 00:00:00', 1, 'active', 750000, '2026-12-10 05:08:25', '2026-12-10 08:25:46', NULL),
(31, 6, 24, '2026-12-22 00:00:00', '2027-01-21 00:00:00', 1, 'approved', 1600000, '2026-12-10 09:21:31', '2026-12-10 09:22:35', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `booking_rejects`
--

CREATE TABLE `booking_rejects` (
  `id` bigint UNSIGNED NOT NULL,
  `booking_record_id` bigint UNSIGNED NOT NULL,
  `reason` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `booking_rejects`
--

INSERT INTO `booking_rejects` (`id`, `booking_record_id`, `reason`, `created_at`, `updated_at`) VALUES
(5, 26, 'Booking contact info are not valid. ', '2026-08-30 03:47:49', '2026-08-30 03:47:49'),
(6, 27, 'There\'s other tenant that wanted to book this room with longer duration.', '2026-08-31 14:51:16', '2026-08-31 14:51:16');

-- --------------------------------------------------------

--
-- Table structure for table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `cache`
--

INSERT INTO `cache` (`key`, `value`, `expiration`) VALUES
('laravel-cache-1C8DgFDvqfnoCVQV', 'a:1:{s:11:\"valid_until\";i:1796573591;}', 1797779771),
('laravel-cache-33ToulOvBq4qCSai', 'a:1:{s:11:\"valid_until\";i:1796574684;}', 1797783264),
('laravel-cache-38FPObVtSvqqBGga', 'a:1:{s:11:\"valid_until\";i:1795620523;}', 1796829703),
('laravel-cache-4TVLVcDG3AgwSkjo', 'a:1:{s:11:\"valid_until\";i:1796879647;}', 1798087927),
('laravel-cache-5jNTQQN8s8UuUbwB', 'a:1:{s:11:\"valid_until\";i:1796577841;}', 1797787201),
('laravel-cache-5xUkpCnTGmxpzh4v', 'a:1:{s:11:\"valid_until\";i:1796818774;}', 1798023934),
('laravel-cache-6pJCKM0cKqWszQxw', 'a:1:{s:11:\"valid_until\";i:1795604912;}', 1796811872),
('laravel-cache-7Yvwsiy5ufTVQlXw', 'a:1:{s:11:\"valid_until\";i:1796575187;}', 1797784367),
('laravel-cache-8qtoG0Z4G3aULC11', 'a:1:{s:11:\"valid_until\";i:1796879687;}', 1798088807),
('laravel-cache-av3E0QLOJ77O03O3', 'a:1:{s:11:\"valid_until\";i:1796876661;}', 1798086201),
('laravel-cache-AVEcUS7ABDjbubZD', 'a:1:{s:11:\"valid_until\";i:1796537499;}', 1797745059),
('laravel-cache-bDH5GeLxdXL20Gtf', 'a:1:{s:11:\"valid_until\";i:1796894508;}', 1798103808),
('laravel-cache-bsQyv2FcTNnSQxEg', 'a:1:{s:11:\"valid_until\";i:1795602206;}', 1796809586),
('laravel-cache-CtqnozJl7gr2S3s4', 'a:1:{s:11:\"valid_until\";i:1796545349;}', 1797754949),
('laravel-cache-Cwr2IEEVI4LyZGvD', 'a:1:{s:11:\"valid_until\";i:1796908349;}', 1798117949),
('laravel-cache-D0zpdSgkey8SJHxl', 'a:1:{s:11:\"valid_until\";i:1796578478;}', 1797787718),
('laravel-cache-DquTpAfIx1J45Dwt', 'a:1:{s:11:\"valid_until\";i:1796541660;}', 1797750720),
('laravel-cache-e6gvk7rPa8Gn4KG0', 'a:1:{s:11:\"valid_until\";i:1796894573;}', 1798104173),
('laravel-cache-Ejf6VADcshNACf2z', 'a:1:{s:11:\"valid_until\";i:1796537796;}', 1797747156),
('laravel-cache-GA0GI2IdBo523mw8', 'a:1:{s:11:\"valid_until\";i:1796568940;}', 1797775120),
('laravel-cache-GCr8S6L3SpzlXMc3', 'a:1:{s:11:\"valid_until\";i:1795606734;}', 1796816214),
('laravel-cache-gcT0dQVCBUaOsH4h', 'a:1:{s:11:\"valid_until\";i:1795623639;}', 1796831019),
('laravel-cache-GhumCbURYG4DdoXX', 'a:1:{s:11:\"valid_until\";i:1796880281;}', 1798089761),
('laravel-cache-GRh0pWosX5Pwt6RT', 'a:1:{s:11:\"valid_until\";i:1795620925;}', 1796830405),
('laravel-cache-haF4bTpJUwZd8heW', 'a:1:{s:11:\"valid_until\";i:1796908288;}', 1798106008),
('laravel-cache-hEPVPi3QdvbLXWLm', 'a:1:{s:11:\"valid_until\";i:1795621289;}', 1796830589),
('laravel-cache-hR51K5PtEPJnRM3k', 'a:1:{s:11:\"valid_until\";i:1796532667;}', 1797740947),
('laravel-cache-HWtz87ulVPlGKYk4', 'a:1:{s:11:\"valid_until\";i:1796878959;}', 1798086579),
('laravel-cache-hXYWanGb3OeDmevv', 'a:1:{s:11:\"valid_until\";i:1796894690;}', 1798104230),
('laravel-cache-iAQjcXB6dxkKlBbv', 'a:1:{s:11:\"valid_until\";i:1796531228;}', 1797740708),
('laravel-cache-iBZ56hBtm4q6s6KZ', 'a:1:{s:11:\"valid_until\";i:1796644528;}', 1797853288),
('laravel-cache-ICe4K2u6DlTcmyfA', 'a:1:{s:11:\"valid_until\";i:1796888375;}', 1798093655),
('laravel-cache-iIGmlIOshKslMLL3', 'a:1:{s:11:\"valid_until\";i:1796875608;}', 1798084429),
('laravel-cache-ijEq2RuhYB5NphUG', 'a:1:{s:11:\"valid_until\";i:1796878262;}', 1798087802),
('laravel-cache-Ixj7qLLihjN62HWL', 'a:1:{s:11:\"valid_until\";i:1796880322;}', 1798089742),
('laravel-cache-JopqVGWjxbIyG63u', 'a:1:{s:11:\"valid_until\";i:1796878127;}', 1798087787),
('laravel-cache-MbqWOAuCEiJSRHAi', 'a:1:{s:11:\"valid_until\";i:1795616101;}', 1796822401),
('laravel-cache-MQ4eggJzZBLaW5nH', 'a:1:{s:11:\"valid_until\";i:1796565415;}', 1797755035),
('laravel-cache-mT5ZnOuNCTAsHAjU', 'a:1:{s:11:\"valid_until\";i:1795606554;}', 1796814894),
('laravel-cache-NBInzGN8IU1R7OGi', 'a:1:{s:11:\"valid_until\";i:1796581000;}', 1797788140),
('laravel-cache-NHZelrkvt6VbW3bW', 'a:1:{s:11:\"valid_until\";i:1796896310;}', 1798100030),
('laravel-cache-oc2pBbGwyrtqkJax', 'a:1:{s:11:\"valid_until\";i:1796888523;}', 1798098063),
('laravel-cache-PJ8xAekjQ153CpWQ', 'a:1:{s:11:\"valid_until\";i:1795619634;}', 1796827254),
('laravel-cache-pVB3WMvPvvWrw9k4', 'a:1:{s:11:\"valid_until\";i:1796876498;}', 1798086158),
('laravel-cache-qRrQT5CAt6zi94AO', 'a:1:{s:11:\"valid_until\";i:1795620711;}', 1796830191),
('laravel-cache-QY5oMlwpKSVFjeNa', 'a:1:{s:11:\"valid_until\";i:1796576299;}', 1797784879),
('laravel-cache-RbPKVasEQMogOueh', 'a:1:{s:11:\"valid_until\";i:1796578037;}', 1797787517),
('laravel-cache-RLFRD8GWJ1XCMVNo', 'a:1:{s:11:\"valid_until\";i:1796884011;}', 1798092471),
('laravel-cache-rvDHLnhbULRh5hwO', 'a:1:{s:11:\"valid_until\";i:1796890301;}', 1798097501),
('laravel-cache-TjpPlJyLaVOnZ0vB', 'a:1:{s:11:\"valid_until\";i:1796538778;}', 1797748138),
('laravel-cache-UB8rof8DNzUbcbSS', 'a:1:{s:11:\"valid_until\";i:1796530931;}', 1796833331),
('laravel-cache-UKClaksPOaFcOTKa', 'a:1:{s:11:\"valid_until\";i:1795605251;}', 1796814551),
('laravel-cache-uqgJpi9CIxUFaVV1', 'a:1:{s:11:\"valid_until\";i:1796643626;}', 1797791366),
('laravel-cache-uVRnuuSIZqMZajqu', 'a:1:{s:11:\"valid_until\";i:1796880305;}', 1798089965),
('laravel-cache-vqPdXuCRmFSLKd5R', 'a:1:{s:11:\"valid_until\";i:1796570116;}', 1797779596),
('laravel-cache-VsuoEhZRMaAMgS0K', 'a:1:{s:11:\"valid_until\";i:1796533394;}', 1797742334),
('laravel-cache-vTINcimTgnZ7NIe6', 'a:1:{s:11:\"valid_until\";i:1795612755;}', 1796820255),
('laravel-cache-W12KVYY8LlcD19xE', 'a:1:{s:11:\"valid_until\";i:1796880659;}', 1798090019),
('laravel-cache-Wg5gPpzr2mKniy86', 'a:1:{s:11:\"valid_until\";i:1796577541;}', 1797786541),
('laravel-cache-WYcjDmH8pzQjmBTO', 'a:1:{s:11:\"valid_until\";i:1796887660;}', 1798092520),
('laravel-cache-WZcd6KaQfML5PHMu', 'a:1:{s:11:\"valid_until\";i:1796880112;}', 1798089412),
('laravel-cache-xjD5rHdyKcJP513l', 'a:1:{s:11:\"valid_until\";i:1795617605;}', 1796825765),
('laravel-cache-Y5VA0lbMrp2jygHY', 'a:1:{s:11:\"valid_until\";i:1796646325;}', 1797854185),
('laravel-cache-YcSQjdn1434zPWjp', 'a:1:{s:11:\"valid_until\";i:1795610521;}', 1796816401),
('laravel-cache-yDfiWZbwHoixImks', 'a:1:{s:11:\"valid_until\";i:1795620023;}', 1796829323),
('laravel-cache-Z0AjsvKaiox6raxC', 'a:1:{s:11:\"valid_until\";i:1796878077;}', 1798087257),
('laravel-cache-z8YFLm0IrhRfrgY0', 'a:1:{s:11:\"valid_until\";i:1796545279;}', 1797751339),
('laravel-cache-ZDIhlwskXDvUM8lR', 'a:1:{s:11:\"valid_until\";i:1796539458;}', 1797748818),
('laravel-cache-zjnaWDMg2D2Eiyi6', 'a:1:{s:11:\"valid_until\";i:1796539128;}', 1797748428),
('laravel-cache-ZrXVL2dgZtTN38tk', 'a:1:{s:11:\"valid_until\";i:1795621324;}', 1796830984),
('laravel-cache-zTCgnfXx6JXOseQ6', 'a:1:{s:11:\"valid_until\";i:1796576883;}', 1797786243),
('laravel-cache-zWxn6sjBxd67kfeF', 'a:1:{s:11:\"valid_until\";i:1796876367;}', 1798085427),
('laravel-cache-zxdQesA1tLOqrCTB', 'a:1:{s:11:\"valid_until\";i:1796814258;}', 1797856038);

-- --------------------------------------------------------

--
-- Table structure for table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `facilities`
--

CREATE TABLE `facilities` (
  `id` bigint UNSIGNED NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `information` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `facilities`
--

INSERT INTO `facilities` (`id`, `name`, `information`, `icon_name`, `created_at`, `updated_at`) VALUES
(1, 'AC', 'Air conditioner for cooling comfort', 'ac', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(2, 'Private Bathroom', 'Bathroom attached inside the room', 'privateBathroom', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(3, 'Private Kitchen', 'Kitchen area available inside the room', 'privateKitchen', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(4, 'WiFi', 'High-speed internet access', 'wifi', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(5, 'Bed', 'Queen size bed with mattress', 'bed', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(6, 'Desk', 'Study desk with chair', 'desk', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(7, 'TV', 'Smart TV 32 inch', 'tv', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(8, 'Fan', 'Ceiling fan as cooling alternative', 'fan ', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(9, 'Fridge', 'To Cool Your Food and Drinks', 'fridge', '2026-11-11 09:55:03', '2026-11-11 09:55:03'),
(15, 'Microwave', 'asek', 'Microwave', '2026-12-10 04:15:19', '2026-12-10 04:15:19');

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint UNSIGNED NOT NULL,
  `uuid` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `issues`
--

CREATE TABLE `issues` (
  `id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `room_id` bigint UNSIGNED DEFAULT NULL,
  `location_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('open','progress','resolved') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'open',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `issues`
--

INSERT INTO `issues` (`id`, `user_id`, `room_id`, `location_name`, `title`, `description`, `status`, `created_at`, `updated_at`) VALUES
(18, 11, NULL, 'Parking Area', 'Parking Area Space', 'The Parking Area Space is too small for my motorcycle to park. Please provide a solution ASAP!', 'resolved', '2026-12-09 15:24:03', '2026-12-10 04:11:49'),
(19, 11, 22, 'Room C-304', 'Sink is Leaky', 'The sink in my room is leaking please send a repairman to fix it. ', 'resolved', '2026-12-01 15:25:29', '2026-12-02 15:25:29'),
(20, 23, NULL, 'Shared Bathroom Floor 1', 'Wastafel Rusak', 'tolong cepat di perbaiki', 'progress', '2026-12-10 05:20:33', '2026-12-10 05:23:28'),
(21, 24, NULL, 'Shared Bathroom Floor 1', 'Sink Leaking', 'Please fix this, ASAP', 'resolved', '2026-12-10 05:29:33', '2026-12-10 06:10:00');

-- --------------------------------------------------------

--
-- Table structure for table `issue_image_paths`
--

CREATE TABLE `issue_image_paths` (
  `id` bigint UNSIGNED NOT NULL,
  `issue_id` bigint UNSIGNED NOT NULL,
  `image_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort_order` smallint DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `issue_image_paths`
--

INSERT INTO `issue_image_paths` (`id`, `issue_id`, `image_path`, `sort_order`, `created_at`, `updated_at`) VALUES
(14, 19, 'issues/images-sinkww.webp', 1, '2026-12-01 15:25:29', '2026-12-01 15:25:29'),
(15, 20, 'issues/lh1sd8uiiQwP25GyiN6tAbucKLL2VGt0FbZXUa6f.webp', 1, '2026-12-10 05:20:33', '2026-12-10 05:20:33'),
(16, 21, 'issues/MZZ5lgEVGJ8Bb1lci0LzxUPPQ2kSEab622WfHB4R.webp', 1, '2026-12-10 05:29:33', '2026-12-10 05:29:33');

-- --------------------------------------------------------

--
-- Table structure for table `issue_responses`
--

CREATE TABLE `issue_responses` (
  `id` bigint UNSIGNED NOT NULL,
  `issue_id` bigint UNSIGNED NOT NULL,
  `response` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `issue_responses`
--

INSERT INTO `issue_responses` (`id`, `issue_id`, `response`, `created_at`, `updated_at`) VALUES
(11, 19, 'Sink has been repaired. Sorry for the inconvenience.', '2026-12-02 15:25:29', '2026-12-02 15:25:29'),
(12, 18, 'awqrgthgnghn', '2026-12-10 04:11:24', '2026-12-10 04:11:49'),
(13, 20, 'halo segera kami perbaiki ya', '2026-12-10 05:23:28', '2026-12-10 05:23:28'),
(14, 21, 'Bisa di cek kembali! terimakasih atas laporannya', '2026-12-10 06:09:24', '2026-12-10 06:10:00');

-- --------------------------------------------------------

--
-- Table structure for table `issue_response_image_paths`
--

CREATE TABLE `issue_response_image_paths` (
  `id` bigint UNSIGNED NOT NULL,
  `response_id` bigint UNSIGNED NOT NULL,
  `image_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort_order` smallint DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `issue_response_image_paths`
--

INSERT INTO `issue_response_image_paths` (`id`, `response_id`, `image_path`, `sort_order`, `created_at`, `updated_at`) VALUES
(15, 11, 'responses/kawr-4360-article-02-image-03-single-large.webp', 1, NULL, NULL),
(16, 14, 'responses/4xG9pj6uLqiLcVPKyqIYSaoVkZYoI2tmYoYOuRcW.webp', 1, '2026-12-10 06:09:24', '2026-12-10 06:09:24');

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint UNSIGNED NOT NULL,
  `queue` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` smallint UNSIGNED NOT NULL,
  `reserved_at` int UNSIGNED DEFAULT NULL,
  `available_at` int UNSIGNED NOT NULL,
  `created_at` int UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int UNSIGNED NOT NULL,
  `migration` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2026_10_09_093818_add_extra_users_columns', 1),
(5, '2026_10_09_101905_create_room_types_table', 1),
(6, '2026_10_09_101906_create_rooms_table', 1),
(7, '2026_10_09_110000_create_room_image_paths_table', 1),
(8, '2026_10_09_110002_create_facilities_table', 1),
(9, '2026_10_09_110003_create_room_facilities_table', 1),
(10, '2026_10_09_110004_create_utilities_table', 1),
(11, '2026_10_09_110005_create_room_utilities_table', 1),
(12, '2026_10_23_000001_create_booking_records_and_booking_contacts_tables', 1),
(13, '2026_10_23_154832_facilities_utilities_add_icon_name', 2),
(14, '2026_10_24_152521_add_available_date_column', 3),
(15, '2026_10_26_112157_add_booking_record_enum_status_approved_value', 4),
(16, '2026_10_27_131613_add_timestamps_to_booking_contacts_table', 5),
(17, '2026_10_28_163616_create_booking_cancellations_table', 6),
(18, '2026_10_28_203199_create_payment_records_table', 7),
(19, '2026_10_28_203200_create_room_bills_table', 8),
(20, '2026_10_29_101241_create_booking_rejects_table', 9),
(21, '2026_11_10_225006_add_payment_date_column_to_payment_records', 10),
(22, '2026_11_12_155359_create_issues_table', 11),
(23, '2026_11_12_155959_create_issues_image_paths_table', 12),
(24, '2026_11_12_160240_create_issue_responses_table', 13),
(25, '2026_11_12_160421_create_issue_responses_image_paths_table', 14);

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `payment_records`
--

CREATE TABLE `payment_records` (
  `id` bigint UNSIGNED NOT NULL,
  `booking_record_id` bigint UNSIGNED NOT NULL,
  `room_bill_id` bigint UNSIGNED NOT NULL,
  `amount` int NOT NULL,
  `method` enum('transfer','cash') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `note` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  `payment_date` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `payment_records`
--

INSERT INTO `payment_records` (`id`, `booking_record_id`, `room_bill_id`, `amount`, `method`, `note`, `created_at`, `updated_at`, `deleted_at`, `payment_date`) VALUES
(21, 21, 12, 700000, 'transfer', 'Initial payments', '2026-10-31 15:42:26', '2026-10-31 15:42:26', NULL, '2026-10-31 23:42:26'),
(22, 22, 13, 900000, 'cash', NULL, '2026-11-02 15:46:29', '2026-11-02 15:46:29', NULL, '2026-11-02 23:46:29'),
(23, 22, 13, 900000, 'transfer', NULL, '2026-12-03 14:50:10', '2026-12-03 14:50:10', NULL, '2026-12-03 22:50:10'),
(24, 23, 14, 1100000, 'transfer', 'Full Payment', '2026-12-06 15:51:35', '2026-12-06 15:51:35', NULL, '2026-12-06 23:51:35'),
(25, 24, 15, 20400000, 'cash', NULL, '2026-11-05 05:00:00', '2026-11-05 05:00:00', NULL, '2026-11-05 13:00:00'),
(26, 28, 16, 1600000, 'transfer', 'Initial and full payment of the room.', '2026-09-30 15:07:37', '2026-09-30 15:07:37', NULL, '2026-09-30 23:07:37'),
(30, 22, 13, 3600000, 'cash', NULL, '2026-12-10 04:23:05', '2026-12-10 04:23:05', NULL, '2026-12-10 00:00:00'),
(33, 30, 18, 750000, 'transfer', NULL, '2026-12-10 08:25:46', '2026-12-10 08:25:46', NULL, '2026-12-11 00:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `rooms`
--

CREATE TABLE `rooms` (
  `id` bigint UNSIGNED NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `room_type_id` bigint UNSIGNED NOT NULL,
  `price` int NOT NULL,
  `floor` smallint NOT NULL,
  `status` enum('available','occupied') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'available',
  `overview` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `rules` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `rooms`
--

INSERT INTO `rooms` (`id`, `name`, `room_type_id`, `price`, `floor`, `status`, `overview`, `description`, `rules`, `created_at`, `updated_at`) VALUES
(1, 'A-101', 1, 700000, 1, 'occupied', 'Cozy 3x3 meter single room on the 1st floor with a large front window.', 'Fitted with a single bed, mini wardrobe, and ceiling fan. Clean shared bathrooms on the same floor.', 'No smoking inside the room. Quiet hours after 10 PM. Guests allowed until 9 PM only.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(2, 'A-102', 1, 750000, 1, 'available', 'Bright 3x3 meter single room facing the garden on the 1st floor.', 'Comes with a single bed, bedside table, mini wardrobe, and fan for air circulation.', 'Keep the shared areas clean after use. No pets allowed. Pay rent before the 5th of each month.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(4, 'A-104', 2, 700000, 1, 'available', 'Airy 3.5x4 meter double room on the 1st floor with AC.', 'Double room furnished with a queen bed, AC, wardrobe, and WiFi included in the rent.', 'No smoking inside the room. Quiet hours after 10 PM. Guests allowed until 9 PM only.', '2026-10-22 08:00:00', '2026-12-07 11:59:41'),
(5, 'A-105', 2, 1550000, 1, 'available', 'Cozy 4x4 meter double room with working desk on the 1st floor.', 'Comes with AC, queen bed, study desk, mini wardrobe, and ceiling fan backup.', 'Keep the shared kitchen clean after use. No pets allowed. Pay rent before the 5th of each month.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(6, 'A-106', 2, 1600000, 1, 'available', 'Spacious 3.5x4 meter double room with two windows on the 1st floor.', 'Equipped with AC, queen bed, wardrobe, and fan for airflow.', 'Electricity token prepaid. Water is included in the monthly rent.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(7, 'A-107', 3, 2000000, 1, 'available', 'Compact master suite, 4x5 meters, on the 1st floor.', 'Full private setup: AC, smart TV, private bathroom, private kitchen, queen bed, and study desk.', 'No smoking inside. Quiet hours after 10 PM. Visitors must register at the front desk.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(8, 'A-108', 3, 2100000, 1, 'available', 'Master room with balcony access, 4x5 meters, on the 1st floor.', 'Features AC, 43 inch TV, queen bed, desk, private kitchenette, and en-suite bathroom.', 'Keep the kitchenette clean. No pets allowed. Pay rent before the 5th of each month.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(9, 'A-109', 3, 2200000, 1, 'available', 'Largest master room on the 1st floor, 4.5x5 meters, at the corner.', 'Flagship ground-floor unit: AC, smart TV, walk-in wardrobe, private kitchen and bathroom with water heater.', 'Electricity token paid separately. Water billed monthly with the rent.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(10, 'B-201', 1, 850000, 2, 'available', 'Sunny 3x3 meter single room on the 2nd floor with balcony-facing window.', 'Comfortable single setup: bed, fan, mini wardrobe, and strong WiFi coverage.', 'No smoking inside the room. Quiet hours after 10 PM. Guests allowed until 9 PM only.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(11, 'B-202', 1, 900000, 2, 'occupied', 'Quiet 3x3 meter single room at the back wing of the 2nd floor.', 'Single bed, bedside table, ceiling fan, and free laundry drop-off point.', 'Keep the shared areas clean after use. No pets allowed. Pay rent before the 5th of each month.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(13, 'B-204', 2, 1600000, 2, 'available', 'Air-conditioned 3.5x4 meter double room on the 2nd floor.', 'Double room with queen bed, AC, wardrobe, and WiFi included.', 'No smoking inside. Quiet hours after 10 PM. Guests allowed until 9 PM only.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(14, 'B-205', 2, 1650000, 2, 'available', 'Deluxe comfort double room, 4x4 meters, with working desk and AC.', 'Features queen bed, desk, wardrobe, AC, and ceiling fan backup.', 'Keep the shared kitchen clean. No pets allowed. Pay rent before the 5th of each month.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(15, 'B-206', 2, 1700000, 2, 'available', 'Bright 3.5x4 meter double room with two windows on the 2nd floor.', 'Queen bed, AC, wardrobe, and mini shelves included.', 'Electricity token prepaid. Water billed monthly with the rent.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(16, 'B-207', 3, 2200000, 2, 'available', 'Premium master suite, 4x5 meters, with city view on the 2nd floor.', 'AC, smart TV, private bathroom, private kitchen, queen bed, and ergonomic desk.', 'No smoking inside. Quiet hours after 10 PM. Visitors must register at the front desk.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(17, 'B-208', 3, 2300000, 2, 'available', 'Master room with wrap-around windows, 4x5 meters, on the 2nd floor.', 'Fully furnished: AC, 43 inch TV, queen bed, desk, private kitchenette, and en-suite bathroom.', 'Keep the kitchenette clean. No pets allowed. Pay rent before the 5th of each month.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(18, 'B-209', 3, 2400000, 2, 'available', 'Top master room of the wing, 4.5x5 meters, with balcony on the 2nd floor.', 'Private balcony, AC, smart TV, walk-in wardrobe, private kitchen and bathroom.', 'Electricity token paid separately. Water billed monthly with the rent.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(19, 'C-301', 1, 1000000, 3, 'available', 'Freshly repainted 3x3 meter single room on the top floor.', 'Neat single setup with bed, fan, mini wardrobe, and reliable WiFi.', 'No smoking inside the room. Quiet hours after 10 PM. Guests allowed until 9 PM only.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(20, 'C-302', 1, 1050000, 3, 'available', 'Cozy single room with garden view at the corner of the 3rd floor.', 'Bed, fan, bedside table, and shared kitchen access included.', 'Keep the shared areas clean after use. No pets allowed. Pay rent before the 5th of each month.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(21, 'C-303', 1, 1100000, 3, 'occupied', 'Compact yet comfy 3x3 meter single room in the middle of the 3rd floor.', 'Single bed, ceiling fan, small desk, and strong WiFi coverage.', 'Electricity token prepaid. Water included in the monthly rent.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(22, 'C-304', 2, 1700000, 3, 'occupied', 'Air-conditioned 3.5x4 meter double room on the 3rd floor.', 'Deluxe furnishing with queen bed, AC, wardrobe, and free WiFi.', 'No smoking inside. Quiet hours after 10 PM. Guests allowed until 9 PM only.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(23, 'C-305', 2, 1750000, 3, 'available', 'Double room with wrap-around windows and desk, 4x4 meters, top floor.', 'Comes with AC, queen bed, working desk, wardrobe, and ceiling fan backup.', 'Keep the shared kitchen clean. No pets allowed. Pay rent before the 5th of each month.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(24, 'C-306', 2, 1800000, 3, 'available', 'Bright corner double room, 3.5x4 meters, on the 3rd floor.', 'Queen bed, AC, wardrobe, mini shelves, and strong airflow.', 'Electricity token paid separately. Water billed monthly with the rent.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(25, 'C-307', 3, 2300000, 3, 'available', 'Premium master suite with skylight window, 4x5 meters, top floor.', 'AC, smart TV, private bathroom, private kitchenette, queen bed, and ergonomic desk.', 'No smoking inside. Quiet hours after 10 PM. Visitors must register at the front desk.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(26, 'C-308', 3, 2400000, 3, 'available', 'Master room with private balcony facing west, 4x5 meters, on the 3rd floor.', 'Sunset balcony views, AC, 43 inch TV, walk-in wardrobe, private kitchen and bathroom.', 'Keep the kitchenette clean. No pets allowed. Pay rent before the 5th of each month.', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(27, 'C-309', 3, 2500000, 3, 'available', 'Flagship master room, 4.5x5 meters, with two-zone layout on the 3rd floor.', 'Separated sleeping and working areas: AC, smart TV, private kitchen, private bathroom, and wide desk.', 'Electricity token paid separately. Water billed monthly with the rent.', '2026-10-22 08:00:00', '2026-10-22 08:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `room_bills`
--

CREATE TABLE `room_bills` (
  `id` bigint UNSIGNED NOT NULL,
  `booking_record_id` bigint UNSIGNED NOT NULL,
  `payment_plan` enum('monthly','full') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount_left` int NOT NULL,
  `current_month_bill` int NOT NULL,
  `status` enum('unpaid','partial','overdue','paid','cancelled') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `next_due_date` datetime NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `room_bills`
--

INSERT INTO `room_bills` (`id`, `booking_record_id`, `payment_plan`, `amount_left`, `current_month_bill`, `status`, `next_due_date`, `created_at`, `updated_at`) VALUES
(12, 21, 'monthly', 700000, 0, 'partial', '2026-12-31 00:00:00', '2026-10-31 14:23:17', '2026-10-31 14:23:17'),
(13, 22, 'monthly', 0, 0, 'paid', '2026-12-31 00:00:00', '2026-11-02 15:26:31', '2026-12-10 04:23:05'),
(14, 23, 'full', 0, 0, 'paid', '2027-01-06 00:00:01', '2026-12-06 15:32:01', '2026-12-06 15:32:01'),
(15, 24, 'full', 0, 0, 'paid', '2027-05-01 22:36:25', '2026-11-04 14:36:25', '2026-11-04 14:36:25'),
(16, 28, 'full', 0, 0, 'paid', '2026-10-01 19:05:36', '2026-09-30 11:05:36', '2026-09-30 11:05:36'),
(17, 29, NULL, 1800000, 1800000, 'unpaid', '2026-12-11 13:08:43', '2026-12-10 05:08:43', '2026-12-10 05:08:43'),
(18, 30, 'monthly', 0, 0, 'paid', '2027-01-10 16:25:46', '2026-12-10 05:13:09', '2026-12-10 08:25:46'),
(19, 31, NULL, 1600000, 1600000, 'unpaid', '2026-12-11 17:22:35', '2026-12-10 09:22:35', '2026-12-10 09:22:35');

-- --------------------------------------------------------

--
-- Table structure for table `room_facilities`
--

CREATE TABLE `room_facilities` (
  `id` bigint UNSIGNED NOT NULL,
  `room_id` bigint UNSIGNED NOT NULL,
  `facility_id` bigint UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `room_facilities`
--

INSERT INTO `room_facilities` (`id`, `room_id`, `facility_id`, `created_at`, `updated_at`) VALUES
(4, 2, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(5, 2, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(6, 2, 8, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(10, 4, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(11, 4, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(12, 4, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(13, 4, 8, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(14, 5, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(15, 5, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(16, 5, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(17, 5, 6, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(18, 5, 8, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(19, 6, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(20, 6, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(21, 6, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(22, 6, 8, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(23, 7, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(24, 7, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(25, 7, 3, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(26, 7, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(27, 7, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(28, 7, 6, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(29, 7, 7, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(30, 8, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(31, 8, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(32, 8, 3, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(33, 8, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(34, 8, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(35, 8, 6, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(36, 8, 7, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(37, 9, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(38, 9, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(39, 9, 3, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(40, 9, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(41, 9, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(42, 9, 6, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(43, 9, 7, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(44, 10, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(45, 10, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(46, 10, 8, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(47, 11, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(48, 11, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(49, 11, 8, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(53, 13, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(54, 13, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(55, 13, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(56, 13, 8, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(57, 14, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(58, 14, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(59, 14, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(60, 14, 6, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(61, 14, 8, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(62, 15, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(63, 15, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(64, 15, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(65, 15, 8, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(66, 16, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(67, 16, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(68, 16, 3, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(69, 16, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(70, 16, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(71, 16, 6, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(72, 16, 7, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(73, 17, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(74, 17, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(75, 17, 3, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(76, 17, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(77, 17, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(78, 17, 6, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(79, 17, 7, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(80, 18, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(81, 18, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(82, 18, 3, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(83, 18, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(84, 18, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(85, 18, 6, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(86, 18, 7, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(87, 19, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(88, 19, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(89, 19, 8, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(90, 20, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(91, 20, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(92, 20, 8, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(93, 21, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(94, 21, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(95, 21, 8, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(96, 22, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(97, 22, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(98, 22, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(99, 22, 8, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(100, 23, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(101, 23, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(102, 23, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(103, 23, 6, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(104, 23, 8, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(105, 24, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(106, 24, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(107, 24, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(108, 24, 8, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(109, 25, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(110, 25, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(111, 25, 3, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(112, 25, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(113, 25, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(114, 25, 6, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(115, 25, 7, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(116, 26, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(117, 26, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(118, 26, 3, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(119, 26, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(120, 26, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(121, 26, 6, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(122, 26, 7, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(123, 27, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(124, 27, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(125, 27, 3, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(126, 27, 4, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(127, 27, 5, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(128, 27, 6, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(129, 27, 7, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(155, 1, 4, '2026-11-25 15:49:25', '2026-11-25 15:49:25'),
(156, 1, 5, '2026-11-25 15:49:25', '2026-11-25 15:49:25'),
(157, 1, 8, '2026-11-25 15:49:25', '2026-11-25 15:49:25'),
(158, 1, 9, '2026-11-25 15:49:25', '2026-11-25 15:49:25');

-- --------------------------------------------------------

--
-- Table structure for table `room_image_paths`
--

CREATE TABLE `room_image_paths` (
  `id` bigint UNSIGNED NOT NULL,
  `room_id` bigint UNSIGNED NOT NULL,
  `image_path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `sort_order` smallint DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `room_image_paths`
--

INSERT INTO `room_image_paths` (`id`, `room_id`, `image_path`, `sort_order`, `created_at`, `updated_at`) VALUES
(28, 1, 'rooms/single_room_f1_r1.webp', 1, NULL, NULL),
(29, 2, 'rooms/single_room_f1_r2.webp', 1, NULL, NULL),
(31, 10, 'rooms/single_room_f2_r1.webp', 1, NULL, NULL),
(32, 11, 'rooms/single_room_f2_r2.webp', 1, NULL, NULL),
(34, 19, 'rooms/single_room_f3_r2.webp', 1, NULL, NULL),
(35, 20, 'rooms/single_room_f3_r3.webp', 1, NULL, NULL),
(36, 21, 'rooms/single_room_f3_r4.webp', 1, NULL, NULL),
(37, 4, 'rooms/double_room_f1_r2.webp', 1, NULL, NULL),
(38, 5, 'rooms/double_room_f1_r4.webp', 1, NULL, NULL),
(39, 6, 'rooms/double_room_f1_r6.webp', 1, NULL, NULL),
(40, 13, 'rooms/double_room_f2_r4.webp', 1, NULL, NULL),
(41, 14, 'rooms/double_room_f2_r5.webp', 1, NULL, NULL),
(42, 15, 'rooms/double_room_f2_r6.webp', 1, NULL, NULL),
(43, 22, 'rooms/double_room_f3_r4.webp', 1, NULL, NULL),
(44, 23, 'rooms/double_room_f3_r5.webp', 1, NULL, NULL),
(45, 24, 'rooms/double_room_f3_r6.webp', 1, NULL, NULL),
(46, 7, 'rooms/master_room_f1_r7.webp', 1, NULL, NULL),
(47, 8, 'rooms/master_room_f1_r8.webp', 1, NULL, NULL),
(48, 9, 'rooms/master_room_f1_r9.webp', 1, NULL, NULL),
(49, 16, 'rooms/master_room_f2_r7.webp', 1, NULL, NULL),
(50, 17, 'rooms/master_room_f2_r8.webp', 1, NULL, NULL),
(51, 18, 'rooms/master_room_f2_r9.webp', 1, NULL, NULL),
(52, 25, 'rooms/master_room_f3_r7.webp', 1, NULL, NULL),
(53, 26, 'rooms/master_room_f3_r8.webp', 1, NULL, NULL),
(54, 27, 'rooms/master_room_f3_r9.webp', 1, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `room_types`
--

CREATE TABLE `room_types` (
  `id` bigint UNSIGNED NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `room_types`
--

INSERT INTO `room_types` (`id`, `name`, `created_at`, `updated_at`) VALUES
(1, 'Single', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(2, 'Double', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(3, 'Master', '2026-10-22 08:00:00', '2026-10-22 08:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `room_utilities`
--

CREATE TABLE `room_utilities` (
  `id` bigint UNSIGNED NOT NULL,
  `room_id` bigint UNSIGNED NOT NULL,
  `utility_id` bigint UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `room_utilities`
--

INSERT INTO `room_utilities` (`id`, `room_id`, `utility_id`, `created_at`, `updated_at`) VALUES
(1, 1, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(2, 1, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(3, 2, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(4, 2, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(7, 4, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(8, 4, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(9, 5, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(10, 5, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(11, 6, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(12, 6, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(13, 7, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(14, 7, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(15, 8, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(16, 8, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(17, 9, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(18, 9, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(19, 10, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(20, 10, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(21, 11, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(22, 11, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(25, 13, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(26, 13, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(27, 14, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(28, 14, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(29, 15, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(30, 15, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(31, 16, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(32, 16, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(33, 17, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(34, 17, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(35, 18, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(36, 18, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(37, 19, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(38, 19, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(39, 20, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(40, 20, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(41, 21, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(42, 21, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(43, 22, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(44, 22, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(45, 23, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(46, 23, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(47, 24, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(48, 24, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(49, 25, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(50, 25, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(51, 26, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(52, 26, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(53, 27, 1, '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(54, 27, 2, '2026-10-22 08:00:00', '2026-10-22 08:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint UNSIGNED DEFAULT NULL,
  `ip_address` varchar(45) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `payload` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('54EkxVKrUcAfXtNkcbnpU4KFGMwal9NMbi0oadwv', NULL, '127.0.0.1', 'WhatsApp/2.2647.101 W', 'eyJfdG9rZW4iOiJ1czNSVzlUbGNwM255RjNGbzBOT0puUkp4OURNdE5MV2JVdVF3N1dFIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3BhcGVyLWdlcm1sZXNzLWNyYW5pYWwubmdyb2stZnJlZS5kZXYiLCJyb3V0ZSI6bnVsbH0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1796535245),
('5IC6DTTxMcCPvidmZFtvYIt0RfN4qRZ2Jb6qXmT6', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJJWmdaZXRnVVdvN2lvRWtXeFhxcWxCdEduUWhubm14eHZMcmZiMnVoIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3BhcGVyLWdlcm1sZXNzLWNyYW5pYWwubmdyb2stZnJlZS5kZXYiLCJyb3V0ZSI6bnVsbH0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795599035),
('7D7vh5XBzTdcnOyhOhFCMRhlScxHsWyJsNDdBNeD', NULL, '127.0.0.1', 'WhatsApp/2.2645.101 W', 'eyJfdG9rZW4iOiJmU1BNMGY0QnQwNHZ5SmRkMnBDVWFaMEdGSWZZV3g2WGJ3d0laV2FPIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3BhcGVyLWdlcm1sZXNzLWNyYW5pYWwubmdyb2stZnJlZS5kZXYiLCJyb3V0ZSI6bnVsbH0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795598293),
('DyjxLmJt7Ughm1yER5LINY8FqiqjuOGdvpj3FYXu', NULL, '127.0.0.1', 'WhatsApp/2.2640.100 W', 'eyJfdG9rZW4iOiJOREZVVjVyd00xNjZiSzE3WkpTRTBRT0JYYlI2a1RoSllXRW5WRXlQIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3BhcGVyLWdlcm1sZXNzLWNyYW5pYWwubmdyb2stZnJlZS5kZXYiLCJyb3V0ZSI6bnVsbH0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1793105536),
('hBEt15gcxM71xOMHMtppxHl1ZhqVB3gry5xnJAxq', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJuNWZ1MjZDbmhwejBHMFdtV2x1Y3J2bDZvSXJvcTY2cG1mTjZGc1BuIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3BhcGVyLWdlcm1sZXNzLWNyYW5pYWwubmdyb2stZnJlZS5kZXYiLCJyb3V0ZSI6bnVsbH0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795599113),
('KfrZYJfwgL0jIEwY3AbcicekX8eHEnVhQoh8T5St', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJzNm5MNVEwT3gydTUxODZuazRwb3dMSFRnNkFhNWxKYXU0WjZSd1A4IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3BhcGVyLWdlcm1sZXNzLWNyYW5pYWwubmdyb2stZnJlZS5kZXYiLCJyb3V0ZSI6bnVsbH0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1792995283),
('KvB3GrvtmqcKl1nQdYCJbw95UpRf1Peod2MFpjdx', NULL, '127.0.0.1', 'WhatsApp/2.2645.101 W', 'eyJfdG9rZW4iOiJncTBJM2E5UjExSEdNRktnbHNiZXFjOEtHODVjZHduZlhPcUtRV2dHIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3BhcGVyLWdlcm1sZXNzLWNyYW5pYWwubmdyb2stZnJlZS5kZXYiLCJyb3V0ZSI6bnVsbH0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1795599880),
('NuGghFb8HFKqOYei6tVDIBoCCtKNuWYZRhyWywPm', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJIWGZJejZTS1BaNkVudGFZaUtQamhMbFFVbmtNRE42QUdqc05MOXZVIiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3BhcGVyLWdlcm1sZXNzLWNyYW5pYWwubmdyb2stZnJlZS5kZXYiLCJyb3V0ZSI6bnVsbH0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1792833588),
('xLDzLXqGQ3aeXo2mtFXYzinv8IRfwjW3nuotH8ht', NULL, '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/152.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJHa2RkbkE0TEgwSmZ5dzZZemJIYm8yYzRTRVRMbHRPYWRha0hzMjQ4IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3BhcGVyLWdlcm1sZXNzLWNyYW5pYWwubmdyb2stZnJlZS5kZXYiLCJyb3V0ZSI6bnVsbH0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1792833587),
('yEpPEkdXxxI28FyMfTJLbDT8tPN2M5laWdGTGyHO', NULL, '127.0.0.1', 'WhatsApp/2.2640.100 W', 'eyJfdG9rZW4iOiI1Q0E1WXhHdmI2MDFJQk0xektrZElNSzQ3V0JmZmpwR3c5dkdYMUk0IiwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cL3BhcGVyLWdlcm1sZXNzLWNyYW5pYWwubmdyb2stZnJlZS5kZXYiLCJyb3V0ZSI6bnVsbH0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfX0=', 1792995272);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint UNSIGNED NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `remember_token` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('admin','tenant') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'tenant',
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`, `phone`, `role`, `deleted_at`) VALUES
(1, 'Agus Pratama', 'admin@kosanmu.test', '2026-10-22 08:00:00', '$2y$12$fPiOrzMk4OlBFVbax.7/t.HWmLzB9OwuLSuGbCeJt/hFRHUDQvXta', 'aDMPToken1k02xsRq9Zu', '2026-10-22 08:00:00', '2026-10-22 08:00:00', '+6281234567890', 'admin', NULL),
(2, 'Budi Santoso', 'budi.santoso@kosanmu.test', '2026-10-22 08:00:00', '$2y$12$fPiOrzMk4OlBFVbax.7/t.HWmLzB9OwuLSuGbCeJt/hFRHUDQvXta', 'bRQsTenant9Kk02xsRq1Z', '2026-10-22 08:00:00', '2026-10-22 08:00:00', '+6289876543210', 'tenant', NULL),
(3, 'Citra Dewi', 'citra.dewi@kosanmu.test', '2026-10-22 08:00:00', '$2y$12$fPiOrzMk4OlBFVbax.7/t.HWmLzB9OwuLSuGbCeJt/hFRHUDQvXta', 'cTwTenant3Kk02xsRq7Yv', '2026-10-22 08:00:00', '2026-10-22 08:00:00', '+6281112223334', 'tenant', NULL),
(4, 'Andi Wijaya', 'andi.wijaya@kosanmu.test', '2026-10-22 08:00:00', '$2y$12$fPiOrzMk4OlBFVbax.7/t.HWmLzB9OwuLSuGbCeJt/hFRHUDQvXta', 'aTwTenant4Kk02xsRq6Xw', '2026-10-22 08:00:00', '2026-10-22 08:00:00', '+6281198765432', 'tenant', NULL),
(5, 'Rina Kartika', 'rina.kartika@kosanmu.test', '2026-10-22 08:00:00', '$2y$12$fPiOrzMk4OlBFVbax.7/t.HWmLzB9OwuLSuGbCeJt/hFRHUDQvXta', 'rtwTenant5Kk02xsRq5Vu', '2026-10-22 08:00:00', '2026-10-22 08:00:00', '+6281223344556', 'tenant', NULL),
(6, 'Fajar Nugroho', 'fajar.nugroho@kosanmu.test', '2026-10-22 08:00:00', '$2y$12$fPiOrzMk4OlBFVbax.7/t.HWmLzB9OwuLSuGbCeJt/hFRHUDQvXta', 'ftwTenant6Kk02xsRq4Tu', '2026-10-22 08:00:00', '2026-10-22 08:00:00', '+6281334455667', 'tenant', NULL),
(7, 'Sari Puspita', 'sari.puspita@kosanmu.test', '2026-10-22 08:00:00', '$2y$12$fPiOrzMk4OlBFVbax.7/t.HWmLzB9OwuLSuGbCeJt/hFRHUDQvXta', 'stwTenant7Kk02xsRq3Su', '2026-10-22 08:00:00', '2026-10-22 08:00:00', '+6281445566778', 'tenant', NULL),
(8, 'Dimas Prakoso', 'dimas.prakoso@kosanmu.test', '2026-10-22 08:00:00', '$2y$12$fPiOrzMk4OlBFVbax.7/t.HWmLzB9OwuLSuGbCeJt/hFRHUDQvXta', 'dtwTenant8Kk02xsRq2Ru', '2026-10-22 08:00:00', '2026-10-22 08:00:00', '+6281556677889', 'tenant', NULL),
(9, 'Testing Tenant', 'testingtenant@gmail.com', NULL, '$2y$12$dFqmmKVP0nxLUR5YIxgIr.Z7zH.mJ2KxFcIFJUq0tRErje6BVyotm', NULL, '2026-10-24 08:06:23', '2026-10-24 08:06:23', '+6283111932323', 'tenant', NULL),
(10, 'Albin Ivandito', 'albin.ivandito@gmail.com', NULL, '$2y$12$Us204sycH7f.bI6Ibf4qLO3.ystJbpnRmNYJDtaZY8Yp2gYE8fKsO', NULL, '2026-10-25 00:10:33', '2026-10-25 00:10:33', '+6281320399205', 'tenant', NULL),
(11, 'Dhio Wikantara', 'dhio.wikantara@gmail.com', NULL, '$2y$12$m.4uy6VA0DyWfwIo9KrUJuXZ53Cwr.7ARhVCSk.pg5zvxYV/iUIty', NULL, '2026-10-25 00:18:06', '2026-10-25 00:18:06', '+6282254324458', 'tenant', NULL),
(21, 'Mahendra Arya', 'arya.mahendra@gmail.com', NULL, '$2y$12$P.q.fqV9hI8n7baRob4DF.vBj/lvINMS.P8qjhhRMrs8xq1W2hW4C', NULL, '2026-10-25 00:33:21', '2026-10-25 00:33:21', '+6282255228132', 'tenant', NULL),
(22, 'Wastu Kayana', 'wastukayana@gmail.com', NULL, '$2y$12$DCQQsodV4yMPAvNbQ1xrLuUx8ph4aE.sxuXvUw6dZHx1en1iLpqJi', NULL, '2026-11-06 12:35:45', '2026-11-06 12:35:45', '+628123456789', 'tenant', NULL),
(23, 'Amara Andersson', 'amara.andersson.666890@example.com', NULL, '$2y$12$dny.SBjvX2U1NEOHpnbyGOB.pYbFr7fJlOBq3tEoO8fLcPBDXHD6i', NULL, '2026-12-10 04:21:21', '2026-12-10 04:21:21', '+6287846829218', 'tenant', NULL),
(24, 'Amara Oke', 'amara.oke@example.com', NULL, '$2y$12$LzXsOD5hfoyAsSuJYGk5B.sPXOly/ZKTSlbvWy3J2TksFrV4AYW6q', NULL, '2026-12-10 05:25:54', '2026-12-10 05:25:54', '+6287818392802', 'tenant', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `utilities`
--

CREATE TABLE `utilities` (
  `id` bigint UNSIGNED NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `information` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `utilities`
--

INSERT INTO `utilities` (`id`, `name`, `information`, `icon_name`, `created_at`, `updated_at`) VALUES
(1, 'Electricity', 'Prepaid electricity token', 'electricity', '2026-10-22 08:00:00', '2026-10-22 08:00:00'),
(2, 'Water', 'Included in monthly rent', 'water', '2026-10-22 08:00:00', '2026-10-22 08:00:00');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `booking_cancellations`
--
ALTER TABLE `booking_cancellations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `booking_cancellations_booking_record_id_foreign` (`booking_record_id`);

--
-- Indexes for table `booking_contacts`
--
ALTER TABLE `booking_contacts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `booking_contacts_booking_record_id_foreign` (`booking_record_id`),
  ADD KEY `booking_contacts_user_id_foreign` (`user_id`);

--
-- Indexes for table `booking_records`
--
ALTER TABLE `booking_records`
  ADD PRIMARY KEY (`id`),
  ADD KEY `booking_records_room_id_foreign` (`room_id`),
  ADD KEY `booking_records_user_id_foreign` (`user_id`);

--
-- Indexes for table `booking_rejects`
--
ALTER TABLE `booking_rejects`
  ADD PRIMARY KEY (`id`),
  ADD KEY `booking_rejects_booking_record_id_foreign` (`booking_record_id`);

--
-- Indexes for table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Indexes for table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Indexes for table `facilities`
--
ALTER TABLE `facilities`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `facilities_name_unique` (`name`);

--
-- Indexes for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  ADD KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`);

--
-- Indexes for table `issues`
--
ALTER TABLE `issues`
  ADD PRIMARY KEY (`id`),
  ADD KEY `issues_users_id_foreign` (`user_id`),
  ADD KEY `issues_room_id_foreign` (`room_id`);

--
-- Indexes for table `issue_image_paths`
--
ALTER TABLE `issue_image_paths`
  ADD PRIMARY KEY (`id`),
  ADD KEY `issues_image_paths_issue_id_foreign` (`issue_id`);

--
-- Indexes for table `issue_responses`
--
ALTER TABLE `issue_responses`
  ADD PRIMARY KEY (`id`),
  ADD KEY `issue_responses_issue_id_foreign` (`issue_id`);

--
-- Indexes for table `issue_response_image_paths`
--
ALTER TABLE `issue_response_image_paths`
  ADD PRIMARY KEY (`id`),
  ADD KEY `issue_responses_image_paths_response_id_foreign` (`response_id`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indexes for table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `payment_records`
--
ALTER TABLE `payment_records`
  ADD PRIMARY KEY (`id`),
  ADD KEY `payment_records_booking_record_id_foreign` (`booking_record_id`),
  ADD KEY `payment_records_room_bill_id_foreign` (`room_bill_id`);

--
-- Indexes for table `rooms`
--
ALTER TABLE `rooms`
  ADD PRIMARY KEY (`id`),
  ADD KEY `rooms_room_type_id_foreign` (`room_type_id`);

--
-- Indexes for table `room_bills`
--
ALTER TABLE `room_bills`
  ADD PRIMARY KEY (`id`),
  ADD KEY `room_bills_booking_record_id_foreign` (`booking_record_id`);

--
-- Indexes for table `room_facilities`
--
ALTER TABLE `room_facilities`
  ADD PRIMARY KEY (`id`),
  ADD KEY `room_facilities_room_id_foreign` (`room_id`),
  ADD KEY `room_facilities_facility_id_foreign` (`facility_id`);

--
-- Indexes for table `room_image_paths`
--
ALTER TABLE `room_image_paths`
  ADD PRIMARY KEY (`id`),
  ADD KEY `room_image_paths_room_id_foreign` (`room_id`);

--
-- Indexes for table `room_types`
--
ALTER TABLE `room_types`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `room_utilities`
--
ALTER TABLE `room_utilities`
  ADD PRIMARY KEY (`id`),
  ADD KEY `room_utilities_room_id_foreign` (`room_id`),
  ADD KEY `room_utilities_utility_id_foreign` (`utility_id`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`),
  ADD UNIQUE KEY `users_phone_unique` (`phone`);

--
-- Indexes for table `utilities`
--
ALTER TABLE `utilities`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `utilities_name_unique` (`name`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `booking_cancellations`
--
ALTER TABLE `booking_cancellations`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `booking_contacts`
--
ALTER TABLE `booking_contacts`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT for table `booking_records`
--
ALTER TABLE `booking_records`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- AUTO_INCREMENT for table `booking_rejects`
--
ALTER TABLE `booking_rejects`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `facilities`
--
ALTER TABLE `facilities`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `issues`
--
ALTER TABLE `issues`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT for table `issue_image_paths`
--
ALTER TABLE `issue_image_paths`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `issue_responses`
--
ALTER TABLE `issue_responses`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `issue_response_image_paths`
--
ALTER TABLE `issue_response_image_paths`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT for table `payment_records`
--
ALTER TABLE `payment_records`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT for table `rooms`
--
ALTER TABLE `rooms`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT for table `room_bills`
--
ALTER TABLE `room_bills`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT for table `room_facilities`
--
ALTER TABLE `room_facilities`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=166;

--
-- AUTO_INCREMENT for table `room_image_paths`
--
ALTER TABLE `room_image_paths`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=57;

--
-- AUTO_INCREMENT for table `room_types`
--
ALTER TABLE `room_types`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `room_utilities`
--
ALTER TABLE `room_utilities`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=57;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT for table `utilities`
--
ALTER TABLE `utilities`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `booking_cancellations`
--
ALTER TABLE `booking_cancellations`
  ADD CONSTRAINT `booking_cancellations_booking_record_id_foreign` FOREIGN KEY (`booking_record_id`) REFERENCES `booking_records` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `booking_contacts`
--
ALTER TABLE `booking_contacts`
  ADD CONSTRAINT `booking_contacts_booking_record_id_foreign` FOREIGN KEY (`booking_record_id`) REFERENCES `booking_records` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `booking_contacts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `booking_records`
--
ALTER TABLE `booking_records`
  ADD CONSTRAINT `booking_records_room_id_foreign` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`),
  ADD CONSTRAINT `booking_records_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `booking_rejects`
--
ALTER TABLE `booking_rejects`
  ADD CONSTRAINT `booking_rejects_booking_record_id_foreign` FOREIGN KEY (`booking_record_id`) REFERENCES `booking_records` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `issues`
--
ALTER TABLE `issues`
  ADD CONSTRAINT `issues_room_id_foreign` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `issues_users_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `issue_image_paths`
--
ALTER TABLE `issue_image_paths`
  ADD CONSTRAINT `issues_image_paths_issue_id_foreign` FOREIGN KEY (`issue_id`) REFERENCES `issues` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `issue_responses`
--
ALTER TABLE `issue_responses`
  ADD CONSTRAINT `issue_responses_issue_id_foreign` FOREIGN KEY (`issue_id`) REFERENCES `issues` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `issue_response_image_paths`
--
ALTER TABLE `issue_response_image_paths`
  ADD CONSTRAINT `issue_responses_image_paths_response_id_foreign` FOREIGN KEY (`response_id`) REFERENCES `issue_responses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `payment_records`
--
ALTER TABLE `payment_records`
  ADD CONSTRAINT `payment_records_booking_record_id_foreign` FOREIGN KEY (`booking_record_id`) REFERENCES `booking_records` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `payment_records_room_bill_id_foreign` FOREIGN KEY (`room_bill_id`) REFERENCES `room_bills` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `rooms`
--
ALTER TABLE `rooms`
  ADD CONSTRAINT `rooms_room_type_id_foreign` FOREIGN KEY (`room_type_id`) REFERENCES `room_types` (`id`);

--
-- Constraints for table `room_bills`
--
ALTER TABLE `room_bills`
  ADD CONSTRAINT `room_bills_booking_record_id_foreign` FOREIGN KEY (`booking_record_id`) REFERENCES `booking_records` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `room_facilities`
--
ALTER TABLE `room_facilities`
  ADD CONSTRAINT `room_facilities_facility_id_foreign` FOREIGN KEY (`facility_id`) REFERENCES `facilities` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `room_facilities_room_id_foreign` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `room_image_paths`
--
ALTER TABLE `room_image_paths`
  ADD CONSTRAINT `room_image_paths_room_id_foreign` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `room_utilities`
--
ALTER TABLE `room_utilities`
  ADD CONSTRAINT `room_utilities_room_id_foreign` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `room_utilities_utility_id_foreign` FOREIGN KEY (`utility_id`) REFERENCES `utilities` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
