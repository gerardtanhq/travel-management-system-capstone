-- SP Travel Management System: local demonstration database (MySQL 8.0+).
-- Run once against an empty sp_travel database; do not import both SQL scripts.
-- No existing tables are dropped. No administrator accounts are seeded.
CREATE DATABASE IF NOT EXISTS sp_travel
    CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE sp_travel;
SET NAMES utf8mb4;
SET @previous_time_zone = @@session.time_zone;
SET time_zone = '+00:00';

CREATE TABLE admin (
    adminID INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE travelListing (
    travelID INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    country VARCHAR(100) NOT NULL,
    travelPeriod VARCHAR(50) NOT NULL,
    imageURL VARCHAR(500) NOT NULL,
    dateInserted TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE itinerary (
    itineraryID INT AUTO_INCREMENT PRIMARY KEY,
    day INT NOT NULL,
    activity TEXT NOT NULL,
    travelID INT NOT NULL,
    CONSTRAINT uq_itinerary_travel_day UNIQUE (travelID, day),
    FOREIGN KEY (travelID) REFERENCES travelListing(travelID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

START TRANSACTION;
INSERT INTO travelListing (travelID, title, description, price, country, travelPeriod, imageURL, dateInserted) VALUES
(1,'Japan Discovery','Explore the highlights of Tokyo, Kyoto and Osaka.',2500.00,'Japan','7 Days 6 Nights','https://images.pexels.com/photos/12544861/pexels-photo-12544861.jpeg','2026-08-10 10:20:24'),
(2,'Korea Adventure','Discover the best attractions in Seoul and Busan.',1800.00,'Korea (the Republic Of)','5 Days 4 Nights','https://images.pexels.com/photos/37433434/pexels-photo-37433434.jpeg','2026-08-10 10:21:22'),
(3,'Thailand Escape','Enjoy the vibrant city of Bangkok and beautiful Phuket.',1200.00,'Thailand','5 Days 4 Nights','https://images.pexels.com/photos/17572247/pexels-photo-17572247.jpeg','2026-08-10 10:21:54'),
(4,'Taiwan Explorer','Experience the food, culture and scenery of Taiwan.',1500.00,'Taiwan (province Of China)','6 Days 5 Nights','https://images.pexels.com/photos/16822917/pexels-photo-16822917.jpeg','2026-08-10 10:23:53'),
(5,'Australia Getaway','Visit the famous sights and attractions of Sydney.',2800.00,'Australia','7 Days 6 Nights','https://images.pexels.com/photos/37930273/pexels-photo-37930273.jpeg','2026-08-10 10:24:25');
COMMIT;
SET time_zone = @previous_time_zone;
