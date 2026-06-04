-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3307
-- Generation Time: Jun 04, 2026 at 02:50 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `lensico_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `customers`
--

CREATE TABLE `customers` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `gender` varchar(10) DEFAULT NULL,
  `age` int(11) DEFAULT NULL,
  `recommended_by` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `email` varchar(100) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `cnic` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `customers`
--

INSERT INTO `customers` (`id`, `name`, `phone`, `gender`, `age`, `recommended_by`, `created_at`, `email`, `address`, `cnic`) VALUES
(1, 'Syed wahab Ali', '03153605558', 'Male', 30, 'Akram', '2026-06-03 20:40:07', '', '', '');

-- --------------------------------------------------------

--
-- Table structure for table `inventory`
--

CREATE TABLE `inventory` (
  `id` int(11) NOT NULL,
  `item_name` varchar(255) NOT NULL,
  `category` varchar(50) NOT NULL,
  `quantity` int(11) NOT NULL,
  `cost_price` decimal(10,2) NOT NULL,
  `sale_price` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `inventory`
--

INSERT INTO `inventory` (`id`, `item_name`, `category`, `quantity`, `cost_price`, `sale_price`) VALUES
(1, 'Full-rim', 'Frame', 20, 400.00, 500.00),
(2, 'bifocal', 'Standard Lenses', 3, 200.00, 100.00),
(3, 'ZERO', 'Contact Lenses', 3, 250.00, 100.00);

-- --------------------------------------------------------

--
-- Table structure for table `prescriptions`
--

CREATE TABLE `prescriptions` (
  `id` int(11) NOT NULL,
  `customer_id` int(11) DEFAULT NULL,
  `date` date DEFAULT NULL,
  `right_sph` varchar(10) DEFAULT NULL,
  `right_cyl` varchar(10) DEFAULT NULL,
  `right_axis` varchar(10) DEFAULT NULL,
  `right_va` varchar(10) DEFAULT NULL,
  `right_add` varchar(10) DEFAULT NULL,
  `left_sph` varchar(10) DEFAULT NULL,
  `left_cyl` varchar(10) DEFAULT NULL,
  `left_axis` varchar(10) DEFAULT NULL,
  `left_va` varchar(10) DEFAULT NULL,
  `left_add` varchar(10) DEFAULT NULL,
  `ipd` int(11) DEFAULT NULL,
  `total_amount` decimal(10,2) DEFAULT NULL,
  `advance` decimal(10,2) DEFAULT NULL,
  `balance` decimal(10,2) DEFAULT NULL,
  `delivery_date` datetime DEFAULT NULL,
  `discount` decimal(10,2) DEFAULT NULL,
  `r_va` varchar(20) DEFAULT NULL,
  `l_va` varchar(20) DEFAULT NULL,
  `r_add` varchar(20) DEFAULT NULL,
  `l_add` varchar(20) DEFAULT NULL,
  `frame_details` text DEFAULT NULL,
  `r_lens` varchar(100) DEFAULT NULL,
  `l_lens` varchar(100) DEFAULT NULL,
  `remarks` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `prescriptions`
--

INSERT INTO `prescriptions` (`id`, `customer_id`, `date`, `right_sph`, `right_cyl`, `right_axis`, `right_va`, `right_add`, `left_sph`, `left_cyl`, `left_axis`, `left_va`, `left_add`, `ipd`, `total_amount`, `advance`, `balance`, `delivery_date`, `discount`, `r_va`, `l_va`, `r_add`, `l_add`, `frame_details`, `r_lens`, `l_lens`, `remarks`) VALUES
(1, 1, '2026-06-03', '+1.00', '+1.50', '5', '4/4', '0.09', '-1.00', '-1.25', '8', '6/6', '0.07', 64, 5000.00, 2000.00, 2500.00, '2026-06-15 13:00:00', 500.00, NULL, NULL, NULL, NULL, '', '', '', '');

-- --------------------------------------------------------

--
-- Table structure for table `purchases`
--

CREATE TABLE `purchases` (
  `id` int(11) NOT NULL,
  `supplier_id` int(11) NOT NULL,
  `po_number` varchar(100) DEFAULT NULL,
  `date` date NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `prev_balance` decimal(10,2) NOT NULL,
  `advance_paid` decimal(10,2) NOT NULL,
  `balance_due` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `purchases`
--

INSERT INTO `purchases` (`id`, `supplier_id`, `po_number`, `date`, `total_amount`, `prev_balance`, `advance_paid`, `balance_due`) VALUES
(1, 1, '101', '2026-05-24', 35000.00, 300.00, 2000.00, 33300.00),
(2, 2, '102', '2026-05-31', 11250.00, 5000.00, 15000.00, 1250.00),
(3, 3, '26001', '2026-06-03', 25000.00, 0.00, 0.00, 25000.00),
(4, 3, '26002', '2026-06-03', 25000.00, 25000.00, 1500.00, 48500.00),
(5, 3, '', '2026-06-03', 16000.00, 48500.00, 4000.00, 60500.00),
(7, 3, '26003', '2026-06-03', 8000.00, 60500.00, 0.00, 68500.00),
(8, 3, '26004', '2026-06-03', 4000.00, 68500.00, 4000.00, 68500.00);

-- --------------------------------------------------------

--
-- Table structure for table `purchase_items`
--

CREATE TABLE `purchase_items` (
  `id` int(11) NOT NULL,
  `purchase_id` int(11) NOT NULL,
  `item_name` varchar(255) NOT NULL,
  `category` varchar(50) NOT NULL,
  `qty` int(11) NOT NULL,
  `cost_price` decimal(10,2) NOT NULL,
  `sale_price` decimal(10,2) NOT NULL,
  `total` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `purchase_items`
--

INSERT INTO `purchase_items` (`id`, `purchase_id`, `item_name`, `category`, `qty`, `cost_price`, `sale_price`, `total`) VALUES
(1, 1, 'Lensico', 'Lens', 7, 5000.00, 1000.00, 35000.00),
(2, 2, 'RJ 6 Transparent', 'Frame', 5, 650.00, 0.00, 3250.00),
(3, 2, 'RJ % Transparent', 'Lens', 4, 2000.00, 0.00, 8000.00),
(4, 3, 'RJ 12', 'Frame', 5, 5000.00, 3500.00, 25000.00),
(5, 4, 'RJ 12', 'Frame', 5, 5000.00, 3500.00, 25000.00),
(6, 5, 'RJ 13', 'Frame', 2, 8000.00, 2000.00, 16000.00),
(7, 7, 'RJ 15', 'Frame', 4, 2000.00, 0.00, 8000.00),
(8, 8, 'RJ 16', 'Frame', 2, 2000.00, 200.00, 4000.00);

-- --------------------------------------------------------

--
-- Table structure for table `suppliers`
--

CREATE TABLE `suppliers` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `company_name` varchar(255) DEFAULT NULL,
  `contact` varchar(50) NOT NULL,
  `address` text NOT NULL,
  `current_balance` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `suppliers`
--

INSERT INTO `suppliers` (`id`, `name`, `company_name`, `contact`, `address`, `current_balance`) VALUES
(1, 'Rizwan', NULL, '0312489348', 'sukkur', 0.00),
(2, 'Ahad', NULL, '0312489348', 'sukkur', 0.00),
(3, 'Zaid Ahmed', 'Xpert Solutions ', '03045483424', 'Sukkur', 68500.00);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `inventory`
--
ALTER TABLE `inventory`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `prescriptions`
--
ALTER TABLE `prescriptions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `customer_id` (`customer_id`);

--
-- Indexes for table `purchases`
--
ALTER TABLE `purchases`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `po_number` (`po_number`);

--
-- Indexes for table `purchase_items`
--
ALTER TABLE `purchase_items`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `suppliers`
--
ALTER TABLE `suppliers`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `customers`
--
ALTER TABLE `customers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `inventory`
--
ALTER TABLE `inventory`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `prescriptions`
--
ALTER TABLE `prescriptions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `purchases`
--
ALTER TABLE `purchases`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `purchase_items`
--
ALTER TABLE `purchase_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `suppliers`
--
ALTER TABLE `suppliers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `prescriptions`
--
ALTER TABLE `prescriptions`
  ADD CONSTRAINT `prescriptions_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
