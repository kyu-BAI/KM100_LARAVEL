-- MySQL dump 10.13  Distrib 8.4.3, for Win64 (x86_64)
--
-- Host: localhost    Database: km100
-- ------------------------------------------------------
-- Server version	8.4.3

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `cache`
--

DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache`
--

LOCK TABLES `cache` WRITE;
/*!40000 ALTER TABLE `cache` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cache_locks`
--

DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` int NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cache_locks`
--

LOCK TABLES `cache_locks` WRITE;
/*!40000 ALTER TABLE `cache_locks` DISABLE KEYS */;
/*!40000 ALTER TABLE `cache_locks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `consumables_receipts`
--

DROP TABLE IF EXISTS `consumables_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `consumables_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'receipt',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'JPG',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_consumables_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_consumables_receipts_rec_dt` (`receipt_date`),
  KEY `idx_consumables_receipts_cat_id` (`category_id`),
  KEY `idx_consumables_receipts_status` (`status`),
  KEY `idx_consumables_receipts_created` (`created_at`),
  KEY `consumables_receipts_user_id_index` (`user_id`),
  CONSTRAINT `consumables_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `consumables_receipts`
--

LOCK TABLES `consumables_receipts` WRITE;
/*!40000 ALTER TABLE `consumables_receipts` DISABLE KEYS */;
INSERT INTO `consumables_receipts` VALUES ('CNS-1796867241938','88dca14b-8bf4-48a1-9028-0479a3f8671b','bondpaper.item','bondpaper','j and l','2026-12-10','OR/SI: - | Supplier: j and l | bondpaper (4 reams @ ₱200)','Consumables','consumables','Office supplies','petc-office-supplies','PETC','2026','DEC',800.00,'PHP',4.00,'reams','Low Stock','ITEM','1 KB',NULL,'Supplier: j and l | OR/SI No:  | Supplier: j and l | OR/SI No:',NULL,'{\"date\": \"2026-12-10\", \"notes\": \"Supplier: j and l | OR/SI No:\", \"amount\": 800, \"itemNo\": \"1\", \"orSiNo\": null, \"status\": \"Low Stock\", \"category\": \"Consumables > Office supplies\", \"quantity\": 4, \"supplier\": \"j and l\", \"unitCost\": 200, \"particulars\": \"bondpaper\", \"unitMeasure\": \"reams\", \"establishment\": \"PETC\"}',NULL,'2026-12-10 01:47:22','2026-12-10 01:47:45');
/*!40000 ALTER TABLE `consumables_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `failed_jobs`
--

DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `failed_jobs`
--

LOCK TABLES `failed_jobs` WRITE;
/*!40000 ALTER TABLE `failed_jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `failed_jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `income_receipts`
--

DROP TABLE IF EXISTS `income_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `income_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_income_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_income_receipts_rec_dt` (`receipt_date`),
  KEY `idx_income_receipts_cat_id` (`category_id`),
  KEY `idx_income_receipts_status` (`status`),
  KEY `idx_income_receipts_created` (`created_at`),
  KEY `income_receipts_user_id_index` (`user_id`),
  CONSTRAINT `income_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `income_receipts`
--

LOCK TABLES `income_receipts` WRITE;
/*!40000 ALTER TABLE `income_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `income_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `inventory_items`
--

DROP TABLE IF EXISTS `inventory_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `inventory_items` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'receipt',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'JPG',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_inventory_items_ent_yr` (`entity`,`year`),
  KEY `idx_inventory_items_rec_dt` (`receipt_date`),
  KEY `idx_inventory_items_cat_id` (`category_id`),
  KEY `idx_inventory_items_status` (`status`),
  KEY `idx_inventory_items_created` (`created_at`),
  KEY `inventory_items_user_id_index` (`user_id`),
  KEY `idx_inventory_items_entity_created` (`entity`,`created_at`),
  CONSTRAINT `inventory_items_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inventory_items`
--

LOCK TABLES `inventory_items` WRITE;
/*!40000 ALTER TABLE `inventory_items` DISABLE KEYS */;
INSERT INTO `inventory_items` VALUES ('a36ea076-11ec-457d-8f3e-dc0de270e5c3','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_red-goose_2026-12-11_SZJP.ticket','Red Goose Daily Sales (2026-12-11)','Red Goose','2026-12-11','ticket testing','Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',420.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,'ticket testing','[\"Sales\", \"Red Goose\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-11\"}',NULL,'2026-12-11 02:15:38','2026-12-11 02:15:38'),('a36ea5a2-2f8a-49f1-8366-e0bba55f2249','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_red-goose_2026-12-11_LF8G.ticket','sksksks','Red Goose','2026-12-11',NULL,'Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',10.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"Red Goose\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-11\"}',NULL,'2026-12-11 02:30:06','2026-12-11 02:30:06'),('a36ea82c-9dba-4c9c-b93e-0c3e6d9a3af7','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_red-goose_2026-12-11_DHJQ.ticket','ez','Red Goose','2026-12-11',NULL,'Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',123.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"Red Goose\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-11\"}',NULL,'2026-12-11 02:37:12','2026-12-11 02:37:12'),('a36ee610-b971-4794-b30d-2e6d305b67c5','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_red-goose_2026-12-11_XORN.ticket','tzy','Red Goose','2026-12-11','kwarta ni karon','Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',120.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,'kwarta ni karon','[\"Sales\", \"Red Goose\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-11\"}',NULL,'2026-12-11 05:30:15','2026-12-11 05:30:15'),('a37693c2-b9e9-4afa-a951-3ec04f12fdbe','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_petc_2026-12-15_SNNF.ticket','halin sa petc','PETC','2026-12-15',NULL,'Sales','sales','PETC Sales 2026','petc-sales-2026','PETC','2026','DEC',420.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"PETC\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-15\"}',NULL,'2026-12-15 01:06:44','2026-12-15 01:06:44'),('a37693c5-a57f-45f9-860a-db7ae01db440','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_red-goose_2026-12-15_0UG0.ticket','halin karon adlawa','Red Goose','2026-12-15',NULL,'Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',6767.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"Red Goose\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-15\"}',NULL,'2026-12-15 01:06:46','2026-12-15 01:06:46'),('a3769d1c-0716-4506-a7a9-a90958ec705a','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_stc_2026-12-15_QLJF.ticket','first incom sa stc','STC','2026-12-15',NULL,'Sales','sales','STC Sales 2026','stc-sales-2026','STC','2026','DEC',100.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"STC\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-15\"}',NULL,'2026-12-15 01:32:53','2026-12-15 01:32:53'),('a378a00a-1d2c-4ae1-8569-c59dedc44425','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_petc_2026-12-16_EAFD.ticket','halin ni karon adlawa','PETC','2026-12-16',NULL,'Sales','sales','PETC Sales 2026','petc-sales-2026','PETC','2026','DEC',150.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"PETC\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-16\"}',NULL,'2026-12-16 01:32:44','2026-12-16 01:32:44'),('a37d30ed-3677-4cc9-8cff-a5e8c31f5671','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_red-goose_2026-12-18_CNOY.ticket','halin sa dec 18','Red Goose','2026-12-18',NULL,'Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',140.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"Red Goose\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-18\"}',NULL,'2026-12-18 08:01:10','2026-12-18 08:01:10'),('a37d3e53-1a20-4fc2-9d99-a1acf7cd0ab2','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_red-goose_2026-12-18_JBZX.ticket','sales','Red Goose','2026-12-18',NULL,'Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',100.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"Red Goose\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-18\"}',NULL,'2026-12-18 08:38:38','2026-12-18 08:38:38'),('a3831557-f532-40e1-b542-ae96ed8acf13','88dca14b-8bf4-48a1-9028-0479a3f8671b','Import_KNOAH_MARI_SALES_2026-12-21_1.xlsx','PETC Daily Sales Summary','PETC','2026-12-21','PETC Daily Sales Summary','Sales','sales','Knoah Mari Sales 2026','knoah-mari-sales','Knoah Mari','2026','DEC',500.00,'PHP',1.00,'entry','Imported','XLSX','Imported',NULL,'Imported Sales | Establishment: PETC | Date: 2026-12-21 | OR#: OR-1001 | Details: PETC Daily Sales Summary','[\"imported\", \"sales\", \"knoah-mari\"]','{\"or_number\": \"OR-1001\", \"receipt_date\": \"2026-12-21\", \"establishment\": \"PETC\", \"import_source\": \"excel_import\"}','2026-12-21 06:19:01','2026-12-21 06:19:01','2026-12-21 06:19:01'),('CNS-1796867241938','88dca14b-8bf4-48a1-9028-0479a3f8671b','bondpaper.item','bondpaper','j and l','2026-12-10','OR/SI: - | Supplier: j and l | bondpaper (4 reams @ ₱200)','Consumables','consumables','Office supplies','petc-office-supplies','PETC','2026','DEC',800.00,'PHP',4.00,'reams','Low Stock','ITEM','1 KB',NULL,'Supplier: j and l | OR/SI No:  | Supplier: j and l | OR/SI No:',NULL,'{\"date\": \"2026-12-10\", \"notes\": \"Supplier: j and l | OR/SI No:\", \"amount\": 800, \"itemNo\": \"1\", \"orSiNo\": null, \"status\": \"Low Stock\", \"category\": \"Consumables > Office supplies\", \"quantity\": 4, \"supplier\": \"j and l\", \"unitCost\": 200, \"particulars\": \"bondpaper\", \"unitMeasure\": \"reams\", \"establishment\": \"PETC\"}',NULL,'2026-12-10 01:47:22','2026-12-10 01:47:45'),('SCN-1796174434823','88dca14b-8bf4-48a1-9028-0479a3f8671b','Scanned_EXP-PETC_8061.jpg','Scanned_EXP-PETC_8061','4 lag','2026-23-11','PETC Operational Expense','Expenses','expenses','Expenses 2026 (PETC)',NULL,'PETC','2026','DEC',325.00,'PHP',1.00,'receipt','Scanned & Verified','JPG','107 KB','http://localhost:8000/storage/receipts/2026/12/5bceb80b-feff-4e60-8689-f1a2a69dc747.jpg','Establishment: 4 lag | Scanned: 2026-12-02 | Date: 2026-23-11 | Classification: PETC Expense Receipt | Category: Expenses | Description: PETC Operational Expense | Amount: PHP 325 | Reference: 5256.','[\"Scanned Receipt\", \"4 lag\", \"PETC Expense Receipt\", \"PETC\", \"Expenses\"]','{\"rows\": [[\"Establishment\", \"4 lag\"], [\"Receipt Date\", \"2026-23-11\"], [\"Description\", \"PETC Operational Expense\"], [\"Total Amount\", \"PHP 325\"], [\"Official Ref / Invoice No.\", \"5256\"], [\"Assigned Category\", \"Expenses\"], [\"Assigned Entity\", \"PETC\"], [\"Scan Timestamp\", \"12/2/2026, 9:20:34 AM\"]], \"amount\": 325, \"entity\": \"PETC\", \"columns\": [\"Receipt Field\", \"Extracted Value\"], \"summary\": {\"Entity\": \"PETC\", \"Category\": \"Expenses\", \"Official Ref\": \"5256\", \"Receipt Date\": \"2026-23-11\", \"Total Amount\": \"PHP 325\", \"Establishment\": \"4 lag\"}, \"category\": \"Expenses\", \"lineItems\": [], \"or_number\": \"5256\", \"description\": \"PETC Operational Expense\", \"receipt_date\": \"2026-23-11\", \"establishment\": \"4 lag\"}','2026-12-01 17:20:34','2026-12-02 01:20:37','2026-12-02 01:20:40'),('SCN-1796179325263','88dca14b-8bf4-48a1-9028-0479a3f8671b','Scanned_SALES_#2-2108.jpg','Scanned_SALES_#2-2108','M9-29 Baking & Cafe Needs','2026-12-02','Butter CUP and EGG TRAY','Sales','sales','Sales 2026 (PETC)',NULL,'PETC','2026','DEC',3900.00,'PHP',1.00,'receipt','Scanned & Verified','JPG','130 KB','http://localhost:8000/storage/receipts/2026/12/535c7eb0-b437-4cdd-a673-b1600cd93497.jpg','Establishment: M9-29 Baking & Cafe Needs | Scanned: 2026-12-02 | Date: 2026-12-02 | Classification: PETC Sales Receipt | Category: Sales | Description: Butter CUP and EGG TRAY | Amount: PHP 3,900 | Reference: #2-2108. | Items (2): 20 Butter CUP, 9 EGG TRAY','[\"Scanned Receipt\", \"M9-29 Baking & Cafe Needs\", \"PETC Sales Receipt\", \"PETC\", \"Sales\"]','{\"rows\": [[\"Establishment\", \"M9-29 Baking & Cafe Needs\"], [\"Receipt Date\", \"2026-12-02\"], [\"Description\", \"Butter CUP and EGG TRAY\"], [\"Total Amount\", \"PHP 3,900\"], [\"Official Ref / Invoice No.\", \"#2-2108\"], [\"Itemized Entries\", \"2 listed items verified\"], [\"Assigned Category\", \"Sales\"], [\"Assigned Entity\", \"PETC\"], [\"Scan Timestamp\", \"12/2/2026, 10:42:05 AM\"]], \"amount\": 3900, \"entity\": \"PETC\", \"columns\": [\"Receipt Field\", \"Extracted Value\"], \"summary\": {\"Entity\": \"PETC\", \"Category\": \"Sales\", \"Listed Items\": \"2 items\", \"Official Ref\": \"#2-2108\", \"Receipt Date\": \"2026-12-02\", \"Total Amount\": \"PHP 3,900\", \"Establishment\": \"M9-29 Baking & Cafe Needs\"}, \"category\": \"Sales\", \"lineItems\": [{\"qty\": \"20\", \"name\": \"Butter CUP\", \"unit\": \"pc\", \"amount\": 1200, \"unit_price\": 60}, {\"qty\": \"9\", \"name\": \"EGG TRAY\", \"unit\": \"pc\", \"amount\": 2700, \"unit_price\": 300}], \"or_number\": \"#2-2108\", \"description\": \"Butter CUP and EGG TRAY\", \"receipt_date\": \"2026-12-02\", \"establishment\": \"M9-29 Baking & Cafe Needs\"}','2026-12-01 18:42:05','2026-12-02 02:42:07','2026-12-02 02:42:10'),('SCN-1796179463838','88dca14b-8bf4-48a1-9028-0479a3f8671b','Scanned_EXP-RG_#2-2114.jpg','Scanned_EXP-RG_#2-2114','M9-29 Baking & Cafe Needs','2026-12-02','MOSA CHARGER','Expenses','expenses','Red Goose Expenses 2026',NULL,'Red Goose','2026','DEC',325.00,'PHP',1.00,'receipt','Scanned & Verified','JPG','138 KB','http://localhost:8000/storage/receipts/2026/12/4488d11c-d692-459e-a99b-666e35bd29f6.jpg','Establishment: M9-29 Baking & Cafe Needs | Scanned: 2026-12-02 | Date: 2026-12-02 | Classification: Red Goose Expense Receipt | Category: Expenses | Description: MOSA CHARGER | Amount: PHP 325 | Reference: #2-2114. | Items (1): 1 MOSA CHARGER','[\"Scanned Receipt\", \"M9-29 Baking & Cafe Needs\", \"Red Goose Expense Receipt\", \"Red Goose\", \"Expenses\"]','{\"rows\": [[\"Establishment\", \"M9-29 Baking & Cafe Needs\"], [\"Receipt Date\", \"2026-12-02\"], [\"Description\", \"MOSA CHARGER\"], [\"Total Amount\", \"PHP 325\"], [\"Official Ref / Invoice No.\", \"#2-2114\"], [\"Itemized Entries\", \"1 listed items verified\"], [\"Assigned Category\", \"Expenses\"], [\"Assigned Entity\", \"Red Goose\"], [\"Scan Timestamp\", \"12/2/2026, 10:44:23 AM\"]], \"amount\": 325, \"entity\": \"Red Goose\", \"columns\": [\"Receipt Field\", \"Extracted Value\"], \"summary\": {\"Entity\": \"Red Goose\", \"Category\": \"Expenses\", \"Listed Items\": \"1 items\", \"Official Ref\": \"#2-2114\", \"Receipt Date\": \"2026-12-02\", \"Total Amount\": \"PHP 325\", \"Establishment\": \"M9-29 Baking & Cafe Needs\"}, \"category\": \"Expenses\", \"lineItems\": [{\"qty\": \"1\", \"name\": \"MOSA CHARGER\", \"unit\": \"pc\", \"amount\": 325, \"unit_price\": 325}], \"or_number\": \"#2-2114\", \"description\": \"MOSA CHARGER\", \"receipt_date\": \"2026-12-02\", \"establishment\": \"M9-29 Baking & Cafe Needs\"}','2026-12-01 18:44:23','2026-12-02 02:44:29','2026-12-02 02:44:35'),('SCN-1796179905759','88dca14b-8bf4-48a1-9028-0479a3f8671b','Scanned_EXP-KM_2-2109.jpg','Scanned_EXP-KM_2-2109','M9-29 Baking & Cafe Needs','2026-11-23','Baking and cafe supplies','Expenses','expenses','Knoah Mari Expenses 2026',NULL,'Knoah Mari','2026','DEC',12957.00,'PHP',1.00,'receipt','Scanned & Verified','JPG','572 KB','http://localhost:8000/storage/receipts/2026/12/d9c4d7e1-e55f-43e1-8dbd-91540b7ac320.jpg','Establishment: M9-29 Baking & Cafe Needs | Scanned: 2026-12-02 | Date: 2026-11-23 | Classification: Knoah Mari Expense Receipt | Category: Expenses | Description: Baking and cafe supplies | Amount: PHP 12,957 | Reference: 2-2109. | Items (16): 6 EGG TRAY, 15 All purpose nestle cream, 1 ALMOND 1KG, 1 SPECULOOS BISCUIT 200g, 2 OIL GALLON, 1 WHIPPIT CLASSIC 1KG, 2 1KG BERYLS DARK COMPOUND, 1 CHOCOLATE CHIPS 1KG (BERYLS), 1 1KG BAKING POWDER, 1 TRU-MAYO 3.5 L, 1 BIRCH TREE 1 4KG, 1 CRUSHED OREO, 1 ALL PURPOSE 1 SACK, 48 Butter CUP, 1 Wax paper, 2 BOARD 9','[\"Scanned Receipt\", \"M9-29 Baking & Cafe Needs\", \"Knoah Mari Expense Receipt\", \"Knoah Mari\", \"Expenses\"]','{\"rows\": [[\"Establishment\", \"M9-29 Baking & Cafe Needs\"], [\"Receipt Date\", \"2026-11-23\"], [\"Description\", \"Baking and cafe supplies\"], [\"Total Amount\", \"PHP 12,957\"], [\"Official Ref / Invoice No.\", \"2-2109\"], [\"Itemized Entries\", \"16 listed items verified\"], [\"Assigned Category\", \"Expenses\"], [\"Assigned Entity\", \"Knoah Mari\"], [\"Scan Timestamp\", \"12/2/2026, 10:51:45 AM\"]], \"amount\": 12957, \"entity\": \"Knoah Mari\", \"columns\": [\"Receipt Field\", \"Extracted Value\"], \"summary\": {\"Entity\": \"Knoah Mari\", \"Category\": \"Expenses\", \"Listed Items\": \"16 items\", \"Official Ref\": \"2-2109\", \"Receipt Date\": \"2026-11-23\", \"Total Amount\": \"PHP 12,957\", \"Establishment\": \"M9-29 Baking & Cafe Needs\"}, \"category\": \"Expenses\", \"lineItems\": [{\"qty\": \"6\", \"name\": \"EGG TRAY\", \"unit\": \"pc\", \"amount\": 1800, \"unit_price\": 300}, {\"qty\": \"15\", \"name\": \"All purpose nestle cream\", \"unit\": \"pc\", \"amount\": 1170, \"unit_price\": 78}, {\"qty\": \"1\", \"name\": \"ALMOND 1KG\", \"unit\": \"pc\", \"amount\": 1100, \"unit_price\": 1100}, {\"qty\": \"1\", \"name\": \"SPECULOOS BISCUIT 200g\", \"unit\": \"pc\", \"amount\": 185, \"unit_price\": 185}, {\"qty\": \"2\", \"name\": \"OIL GALLON\", \"unit\": \"pc\", \"amount\": 850, \"unit_price\": 425}, {\"qty\": \"1\", \"name\": \"WHIPPIT CLASSIC 1KG\", \"unit\": \"pc\", \"amount\": 310, \"unit_price\": 310}, {\"qty\": \"2\", \"name\": \"1KG BERYLS DARK COMPOUND\", \"unit\": \"pc\", \"amount\": 820, \"unit_price\": 410}, {\"qty\": \"1\", \"name\": \"CHOCOLATE CHIPS 1KG (BERYLS)\", \"unit\": \"pc\", \"amount\": 450, \"unit_price\": 450}, {\"qty\": \"1\", \"name\": \"1KG BAKING POWDER\", \"unit\": \"pc\", \"amount\": 195, \"unit_price\": 195}, {\"qty\": \"1\", \"name\": \"TRU-MAYO 3.5 L\", \"unit\": \"pc\", \"amount\": 375, \"unit_price\": 375}, {\"qty\": \"1\", \"name\": \"BIRCH TREE 1 4KG\", \"unit\": \"pc\", \"amount\": 455, \"unit_price\": 455}, {\"qty\": \"1\", \"name\": \"CRUSHED OREO\", \"unit\": \"pc\", \"amount\": 235, \"unit_price\": 235}, {\"qty\": \"1\", \"name\": \"ALL PURPOSE 1 SACK\", \"unit\": \"pc\", \"amount\": 1625, \"unit_price\": 1625}, {\"qty\": \"48\", \"name\": \"Butter CUP\", \"unit\": \"pc\", \"amount\": 2880, \"unit_price\": 60}, {\"qty\": \"1\", \"name\": \"Wax paper\", \"unit\": \"pc\", \"amount\": 475, \"unit_price\": 475}, {\"qty\": \"2\", \"name\": \"BOARD 9\", \"unit\": \"pc\", \"amount\": 32, \"unit_price\": 16}], \"or_number\": \"2-2109\", \"description\": \"Baking and cafe supplies\", \"receipt_date\": \"2026-11-23\", \"establishment\": \"M9-29 Baking & Cafe Needs\"}','2026-12-01 18:51:45','2026-12-02 02:51:54','2026-12-02 02:52:02'),('SCN-1796191741443','88dca14b-8bf4-48a1-9028-0479a3f8671b','Scanned_EXP-RG_2-2110.jpg','Scanned_EXP-RG_2-2110','M9-29 Baking & Cafe Needs','2026-11-23','Arla Barista Milk, Jersey Condensed, Creamer Sachet','Expenses','expenses','Red Goose Expenses 2026',NULL,'Red Goose','2026','DEC',6080.00,'PHP',1.00,'receipt','Scanned & Verified','JPG','125 KB','http://localhost:8000/storage/receipts/2026/12/d2921ea9-f669-45b9-8ea8-a89da9dbb979.jpg','Establishment: M9-29 Baking & Cafe Needs | Scanned: 2026-12-02 | Date: 2026-11-23 | Classification: Red Goose Expense Receipt | Category: Expenses | Description: Arla Barista Milk, Jersey Condensed, Creamer Sachet | Amount: PHP 6,080 | Reference: 2-2110. | Items (3): 5 ARLA BARISTA MILK 12 LITERS, 5 JERSEY CONDENSED 390G, 2 CREAMER SACHET 50\'S','[\"Scanned Receipt\", \"M9-29 Baking & Cafe Needs\", \"Red Goose Expense Receipt\", \"Red Goose\", \"Expenses\"]','{\"rows\": [[\"Establishment\", \"M9-29 Baking & Cafe Needs\"], [\"Receipt Date\", \"2026-11-23\"], [\"Description\", \"Arla Barista Milk, Jersey Condensed, Creamer Sachet\"], [\"Total Amount\", \"PHP 6,080\"], [\"Official Ref / Invoice No.\", \"2-2110\"], [\"Itemized Entries\", \"3 listed items verified\"], [\"Assigned Category\", \"Expenses\"], [\"Assigned Entity\", \"Red Goose\"], [\"Scan Timestamp\", \"12/2/2026, 2:09:01 PM\"]], \"amount\": 6080, \"entity\": \"Red Goose\", \"columns\": [\"Receipt Field\", \"Extracted Value\"], \"summary\": {\"Entity\": \"Red Goose\", \"Category\": \"Expenses\", \"Listed Items\": \"3 items\", \"Official Ref\": \"2-2110\", \"Receipt Date\": \"2026-11-23\", \"Total Amount\": \"PHP 6,080\", \"Establishment\": \"M9-29 Baking & Cafe Needs\"}, \"category\": \"Expenses\", \"lineItems\": [{\"qty\": \"5\", \"name\": \"ARLA BARISTA MILK 12 LITERS\", \"unit\": \"liters\", \"amount\": 5500, \"unit_price\": 1100}, {\"qty\": \"5\", \"name\": \"JERSEY CONDENSED 390G\", \"unit\": \"pc\", \"amount\": 250, \"unit_price\": 50}, {\"qty\": \"2\", \"name\": \"CREAMER SACHET 50\'S\", \"unit\": \"pc\", \"amount\": 330, \"unit_price\": 165}], \"or_number\": \"2-2110\", \"description\": \"Arla Barista Milk, Jersey Condensed, Creamer Sachet\", \"receipt_date\": \"2026-11-23\", \"establishment\": \"M9-29 Baking & Cafe Needs\"}','2026-12-01 22:09:01','2026-12-02 06:09:03','2026-12-02 06:09:05'),('SLS-1796191252918','88dca14b-8bf4-48a1-9028-0479a3f8671b','SALES_PETC_2026-12-03.daily','PETC Daily Sales (2026-12-03)','PETC','2026-12-03','Daily Sales recorded for PETC on 2026-12-03','Sales','sales','Sales 2026 (PETC)','sales-2026-petc','PETC','2026','DEC',150.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,NULL,NULL,'{\"amount\": 150, \"entry_type\": \"daily_calendar\", \"description\": \"Daily Sales for PETC\", \"receipt_date\": \"2026-12-03\", \"establishment\": \"PETC\"}',NULL,'2026-12-02 06:00:53','2026-12-02 06:00:53'),('SLS-1796191963177','a35c9106-2783-4bf0-af39-b48b16991774','SALES_RED_GOOSE_2026-12-02.daily','Red Goose Daily Sales (2026-12-02)','Red Goose','2026-12-02','Daily Sales recorded for Red Goose on 2026-12-02','Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',500.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,NULL,NULL,'{\"amount\": 500, \"entry_type\": \"daily_calendar\", \"description\": \"Daily Sales for Red Goose\", \"receipt_date\": \"2026-12-02\", \"establishment\": \"Red Goose\"}',NULL,'2026-12-02 06:12:43','2026-12-02 06:12:43'),('SLS-1796267196208','88dca14b-8bf4-48a1-9028-0479a3f8671b','SALES_KNOAH_MARI_2026-12-03.daily','Knoah Mari Daily Sales (2026-12-03)','Knoah Mari','2026-12-03','gcash','Sales','sales','Knoah Mari Sales 2026','knoah-mari-sales-2026','Knoah Mari','2026','DEC',1500.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'gcash',NULL,'{\"amount\": 1500, \"entry_type\": \"daily_calendar\", \"description\": \"gcash\", \"receipt_date\": \"2026-12-03\", \"establishment\": \"Knoah Mari\"}',NULL,'2026-12-03 03:06:37','2026-12-03 03:06:37'),('SLS-1796276301995','a35c9106-2783-4bf0-af39-b48b16991774','SALES_RED_GOOSE_2026-12-04.daily','Red Goose Daily Sales (2026-12-04)','Red Goose','2026-12-04','Daily Sales recorded for Red Goose on 2026-12-04','Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',1500000.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,NULL,NULL,'{\"amount\": 1500000, \"entry_type\": \"daily_calendar\", \"description\": \"Daily Sales for Red Goose\", \"receipt_date\": \"2026-12-04\", \"establishment\": \"Red Goose\"}',NULL,'2026-12-03 05:38:23','2026-12-03 05:38:23'),('SLS-1796347551459','88dca14b-8bf4-48a1-9028-0479a3f8671b','SALES_PETC_2026-12-04.daily','PETC Daily Sales (2026-12-04)','PETC','2026-12-04','Gcash','Sales','sales','Sales 2026 (PETC)','sales-2026-petc','PETC','2026','DEC',1500.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'Gcash',NULL,'{\"amount\": 1500, \"entry_type\": \"daily_calendar\", \"description\": \"Gcash\", \"receipt_date\": \"2026-12-04\", \"establishment\": \"PETC\"}',NULL,'2026-12-04 01:25:53','2026-12-04 01:25:53'),('SLS-1796353541503','a35c9f14-630d-4cc3-9da5-3e25642bc468','SALES_KNOAH_MARI_2026-12-04.daily','Knoah Mari Daily Sales (2026-12-04)','Knoah Mari','2026-12-04','cashg','Sales','sales','Knoah Mari Sales 2026','knoah-mari-sales-2026','Knoah Mari','2026','DEC',12345.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'cashg',NULL,'{\"amount\": 12345, \"entry_type\": \"daily_calendar\", \"description\": \"cashg\", \"receipt_date\": \"2026-12-04\", \"establishment\": \"Knoah Mari\"}',NULL,'2026-12-04 03:05:42','2026-12-04 03:05:42'),('SLS-1796604495529','88dca14b-8bf4-48a1-9028-0479a3f8671b','SALES_PETC_2026-12-07.daily','PETC Daily Sales (2026-12-07)','PETC','2026-12-07','gcash','Sales','sales','Sales 2026 (PETC)','sales-2026-petc','PETC','2026','DEC',67.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'gcash',NULL,'{\"amount\": 67, \"entry_type\": \"daily_calendar\", \"description\": \"gcash\", \"receipt_date\": \"2026-12-07\", \"establishment\": \"PETC\"}',NULL,'2026-12-07 00:48:16','2026-12-07 00:48:16'),('SLS-1796606181341','88dca14b-8bf4-48a1-9028-0479a3f8671b','SALES_PETC_2026-12-08.daily','PETC Daily Sales (2026-12-08)','PETC','2026-12-08','huss huss','Sales','sales','Sales 2026 (PETC)','sales-2026-petc','PETC','2026','DEC',1500.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'huss huss',NULL,'{\"amount\": 1500, \"entry_type\": \"daily_calendar\", \"description\": \"huss huss\", \"receipt_date\": \"2026-12-08\", \"establishment\": \"PETC\"}',NULL,'2026-12-07 01:16:21','2026-12-07 01:16:21'),('SLS-1796864818118','88dca14b-8bf4-48a1-9028-0479a3f8671b','SALES_PETC_2026-12-10.daily','PETC Daily Sales (2026-12-10)','PETC','2026-12-10','cash','Sales','sales','Sales 2026 (PETC)','sales-2026-petc','PETC','2026','DEC',6767.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'cash',NULL,'{\"amount\": 6767, \"entry_type\": \"daily_calendar\", \"description\": \"cash\", \"receipt_date\": \"2026-12-10\", \"establishment\": \"PETC\"}',NULL,'2026-12-10 01:06:58','2026-12-10 01:06:58'),('SLS-1796954036254','a36c942b-182e-4239-8407-54adb7c41679','SALES_PETC_2026-12-11.daily','PETC Daily Sales (2026-12-11)','PETC','2026-12-11','ticket testing','Sales','sales','Sales 2026 (PETC)','sales-2026-petc','PETC','2026','DEC',123456.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'ticket testing',NULL,'{\"amount\": 123456, \"entry_type\": \"daily_calendar\", \"description\": \"ticket testing\", \"receipt_date\": \"2026-12-11\", \"establishment\": \"PETC\"}',NULL,'2026-12-11 01:53:56','2026-12-11 01:53:56'),('SLS-1796954072070','a36c942b-182e-4239-8407-54adb7c41679','SALES_PETC_2026-12-11.daily','PETC Daily Sales (2026-12-11)','PETC','2026-12-11','ticket testing','Sales','sales','Sales 2026 (PETC)','sales-2026-petc','PETC','2026','DEC',123456.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'ticket testing',NULL,'{\"amount\": 123456, \"entry_type\": \"daily_calendar\", \"description\": \"ticket testing\", \"receipt_date\": \"2026-12-11\", \"establishment\": \"PETC\"}',NULL,'2026-12-11 01:54:32','2026-12-11 01:54:32');
/*!40000 ALTER TABLE `inventory_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `job_batches`
--

DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `job_batches`
--

LOCK TABLES `job_batches` WRITE;
/*!40000 ALTER TABLE `job_batches` DISABLE KEYS */;
/*!40000 ALTER TABLE `job_batches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `jobs`
--

DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` tinyint unsigned NOT NULL,
  `reserved_at` int unsigned DEFAULT NULL,
  `available_at` int unsigned NOT NULL,
  `created_at` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `jobs`
--

LOCK TABLES `jobs` WRITE;
/*!40000 ALTER TABLE `jobs` DISABLE KEYS */;
/*!40000 ALTER TABLE `jobs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `knoah_mari_consumables_receipts`
--

DROP TABLE IF EXISTS `knoah_mari_consumables_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `knoah_mari_consumables_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_knoah_mari_consumables_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_knoah_mari_consumables_receipts_rec_dt` (`receipt_date`),
  KEY `idx_knoah_mari_consumables_receipts_cat_id` (`category_id`),
  KEY `idx_knoah_mari_consumables_receipts_status` (`status`),
  KEY `idx_knoah_mari_consumables_receipts_created` (`created_at`),
  KEY `knoah_mari_consumables_receipts_user_id_index` (`user_id`),
  CONSTRAINT `knoah_mari_consumables_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `knoah_mari_consumables_receipts`
--

LOCK TABLES `knoah_mari_consumables_receipts` WRITE;
/*!40000 ALTER TABLE `knoah_mari_consumables_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `knoah_mari_consumables_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `knoah_mari_expense_receipts`
--

DROP TABLE IF EXISTS `knoah_mari_expense_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `knoah_mari_expense_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'receipt',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'JPG',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_knoah_mari_expense_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_knoah_mari_expense_receipts_rec_dt` (`receipt_date`),
  KEY `idx_knoah_mari_expense_receipts_cat_id` (`category_id`),
  KEY `idx_knoah_mari_expense_receipts_status` (`status`),
  KEY `idx_knoah_mari_expense_receipts_created` (`created_at`),
  KEY `knoah_mari_expense_receipts_user_id_index` (`user_id`),
  CONSTRAINT `knoah_mari_expense_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `knoah_mari_expense_receipts`
--

LOCK TABLES `knoah_mari_expense_receipts` WRITE;
/*!40000 ALTER TABLE `knoah_mari_expense_receipts` DISABLE KEYS */;
INSERT INTO `knoah_mari_expense_receipts` VALUES ('SCN-1796179905759','88dca14b-8bf4-48a1-9028-0479a3f8671b','Scanned_EXP-KM_2-2109.jpg','Scanned_EXP-KM_2-2109','M9-29 Baking & Cafe Needs','2026-11-23','Baking and cafe supplies','Expenses',NULL,'Knoah Mari Expenses 2026',NULL,'Knoah Mari','2026','DEC',12957.00,'PHP',1.00,'receipt','Scanned & Verified','JPG','572 KB','http://localhost:8000/storage/receipts/2026/12/5f2c2afb-18fc-4723-bdc1-ee64e0f5664d.jpg','Establishment: M9-29 Baking & Cafe Needs | Scanned: 2026-12-02 | Date: 2026-11-23 | Classification: Knoah Mari Expense Receipt | Category: Expenses | Description: Baking and cafe supplies | Amount: PHP 12,957 | Reference: 2-2109. | Items (16): 6 EGG TRAY, 15 All purpose nestle cream, 1 ALMOND 1KG, 1 SPECULOOS BISCUIT 200g, 2 OIL GALLON, 1 WHIPPIT CLASSIC 1KG, 2 1KG BERYLS DARK COMPOUND, 1 CHOCOLATE CHIPS 1KG (BERYLS), 1 1KG BAKING POWDER, 1 TRU-MAYO 3.5 L, 1 BIRCH TREE 1 4KG, 1 CRUSHED OREO, 1 ALL PURPOSE 1 SACK, 48 Butter CUP, 1 Wax paper, 2 BOARD 9','[\"Scanned Receipt\", \"M9-29 Baking & Cafe Needs\", \"Knoah Mari Expense Receipt\", \"Knoah Mari\", \"Expenses\"]','{\"rows\": [[\"Establishment\", \"M9-29 Baking & Cafe Needs\"], [\"Receipt Date\", \"2026-11-23\"], [\"Description\", \"Baking and cafe supplies\"], [\"Total Amount\", \"PHP 12,957\"], [\"Official Ref / Invoice No.\", \"2-2109\"], [\"Itemized Entries\", \"16 listed items verified\"], [\"Assigned Category\", \"Expenses\"], [\"Assigned Entity\", \"Knoah Mari\"], [\"Scan Timestamp\", \"12/2/2026, 10:51:45 AM\"]], \"amount\": 12957, \"entity\": \"Knoah Mari\", \"columns\": [\"Receipt Field\", \"Extracted Value\"], \"summary\": {\"Entity\": \"Knoah Mari\", \"Category\": \"Expenses\", \"Listed Items\": \"16 items\", \"Official Ref\": \"2-2109\", \"Receipt Date\": \"2026-11-23\", \"Total Amount\": \"PHP 12,957\", \"Establishment\": \"M9-29 Baking & Cafe Needs\"}, \"category\": \"Expenses\", \"lineItems\": [{\"qty\": \"6\", \"name\": \"EGG TRAY\", \"unit\": \"pc\", \"amount\": 1800, \"unit_price\": 300}, {\"qty\": \"15\", \"name\": \"All purpose nestle cream\", \"unit\": \"pc\", \"amount\": 1170, \"unit_price\": 78}, {\"qty\": \"1\", \"name\": \"ALMOND 1KG\", \"unit\": \"pc\", \"amount\": 1100, \"unit_price\": 1100}, {\"qty\": \"1\", \"name\": \"SPECULOOS BISCUIT 200g\", \"unit\": \"pc\", \"amount\": 185, \"unit_price\": 185}, {\"qty\": \"2\", \"name\": \"OIL GALLON\", \"unit\": \"pc\", \"amount\": 850, \"unit_price\": 425}, {\"qty\": \"1\", \"name\": \"WHIPPIT CLASSIC 1KG\", \"unit\": \"pc\", \"amount\": 310, \"unit_price\": 310}, {\"qty\": \"2\", \"name\": \"1KG BERYLS DARK COMPOUND\", \"unit\": \"pc\", \"amount\": 820, \"unit_price\": 410}, {\"qty\": \"1\", \"name\": \"CHOCOLATE CHIPS 1KG (BERYLS)\", \"unit\": \"pc\", \"amount\": 450, \"unit_price\": 450}, {\"qty\": \"1\", \"name\": \"1KG BAKING POWDER\", \"unit\": \"pc\", \"amount\": 195, \"unit_price\": 195}, {\"qty\": \"1\", \"name\": \"TRU-MAYO 3.5 L\", \"unit\": \"pc\", \"amount\": 375, \"unit_price\": 375}, {\"qty\": \"1\", \"name\": \"BIRCH TREE 1 4KG\", \"unit\": \"pc\", \"amount\": 455, \"unit_price\": 455}, {\"qty\": \"1\", \"name\": \"CRUSHED OREO\", \"unit\": \"pc\", \"amount\": 235, \"unit_price\": 235}, {\"qty\": \"1\", \"name\": \"ALL PURPOSE 1 SACK\", \"unit\": \"pc\", \"amount\": 1625, \"unit_price\": 1625}, {\"qty\": \"48\", \"name\": \"Butter CUP\", \"unit\": \"pc\", \"amount\": 2880, \"unit_price\": 60}, {\"qty\": \"1\", \"name\": \"Wax paper\", \"unit\": \"pc\", \"amount\": 475, \"unit_price\": 475}, {\"qty\": \"2\", \"name\": \"BOARD 9\", \"unit\": \"pc\", \"amount\": 32, \"unit_price\": 16}], \"or_number\": \"2-2109\", \"description\": \"Baking and cafe supplies\", \"receipt_date\": \"2026-11-23\", \"establishment\": \"M9-29 Baking & Cafe Needs\"}','2026-12-01 18:51:45','2026-12-02 02:51:54','2026-12-02 02:51:54');
/*!40000 ALTER TABLE `knoah_mari_expense_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `knoah_mari_income_receipts`
--

DROP TABLE IF EXISTS `knoah_mari_income_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `knoah_mari_income_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_knoah_mari_income_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_knoah_mari_income_receipts_rec_dt` (`receipt_date`),
  KEY `idx_knoah_mari_income_receipts_cat_id` (`category_id`),
  KEY `idx_knoah_mari_income_receipts_status` (`status`),
  KEY `idx_knoah_mari_income_receipts_created` (`created_at`),
  KEY `knoah_mari_income_receipts_user_id_index` (`user_id`),
  CONSTRAINT `knoah_mari_income_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `knoah_mari_income_receipts`
--

LOCK TABLES `knoah_mari_income_receipts` WRITE;
/*!40000 ALTER TABLE `knoah_mari_income_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `knoah_mari_income_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `knoah_mari_insurance_receipts`
--

DROP TABLE IF EXISTS `knoah_mari_insurance_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `knoah_mari_insurance_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_knoah_mari_insurance_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_knoah_mari_insurance_receipts_rec_dt` (`receipt_date`),
  KEY `idx_knoah_mari_insurance_receipts_cat_id` (`category_id`),
  KEY `idx_knoah_mari_insurance_receipts_status` (`status`),
  KEY `idx_knoah_mari_insurance_receipts_created` (`created_at`),
  KEY `knoah_mari_insurance_receipts_user_id_index` (`user_id`),
  CONSTRAINT `knoah_mari_insurance_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `knoah_mari_insurance_receipts`
--

LOCK TABLES `knoah_mari_insurance_receipts` WRITE;
/*!40000 ALTER TABLE `knoah_mari_insurance_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `knoah_mari_insurance_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `knoah_mari_sales_receipts`
--

DROP TABLE IF EXISTS `knoah_mari_sales_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `knoah_mari_sales_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_knoah_mari_sales_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_knoah_mari_sales_receipts_rec_dt` (`receipt_date`),
  KEY `idx_knoah_mari_sales_receipts_cat_id` (`category_id`),
  KEY `idx_knoah_mari_sales_receipts_status` (`status`),
  KEY `idx_knoah_mari_sales_receipts_created` (`created_at`),
  KEY `knoah_mari_sales_receipts_user_id_index` (`user_id`),
  CONSTRAINT `knoah_mari_sales_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `knoah_mari_sales_receipts`
--

LOCK TABLES `knoah_mari_sales_receipts` WRITE;
/*!40000 ALTER TABLE `knoah_mari_sales_receipts` DISABLE KEYS */;
INSERT INTO `knoah_mari_sales_receipts` VALUES ('a3831557-f532-40e1-b542-ae96ed8acf13','88dca14b-8bf4-48a1-9028-0479a3f8671b','Import_KNOAH_MARI_SALES_2026-12-21_1.xlsx','PETC Daily Sales Summary','PETC','2026-12-21','PETC Daily Sales Summary','Sales','sales','Knoah Mari Sales 2026','knoah-mari-sales','Knoah Mari','2026','DEC',500.00,'PHP',1.00,'entry','Imported','XLSX','Imported',NULL,'Imported Sales | Establishment: PETC | Date: 2026-12-21 | OR#: OR-1001 | Details: PETC Daily Sales Summary','[\"imported\", \"sales\", \"knoah-mari\"]','{\"or_number\": \"OR-1001\", \"receipt_date\": \"2026-12-21\", \"establishment\": \"PETC\", \"import_source\": \"excel_import\"}','2026-12-21 06:19:01','2026-12-21 06:19:01','2026-12-21 06:19:01'),('SLS-1796267196208','88dca14b-8bf4-48a1-9028-0479a3f8671b','SALES_KNOAH_MARI_2026-12-03.daily','Knoah Mari Daily Sales (2026-12-03)','Knoah Mari','2026-12-03','gcash','Sales','sales','Knoah Mari Sales 2026','knoah-mari-sales-2026','Knoah Mari','2026','DEC',1500.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'gcash',NULL,'{\"amount\": 1500, \"entry_type\": \"daily_calendar\", \"description\": \"gcash\", \"receipt_date\": \"2026-12-03\", \"establishment\": \"Knoah Mari\"}',NULL,'2026-12-03 03:06:37','2026-12-03 03:06:37'),('SLS-1796353541503','a35c9f14-630d-4cc3-9da5-3e25642bc468','SALES_KNOAH_MARI_2026-12-04.daily','Knoah Mari Daily Sales (2026-12-04)','Knoah Mari','2026-12-04','cashg','Sales','sales','Knoah Mari Sales 2026','knoah-mari-sales-2026','Knoah Mari','2026','DEC',12345.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'cashg',NULL,'{\"amount\": 12345, \"entry_type\": \"daily_calendar\", \"description\": \"cashg\", \"receipt_date\": \"2026-12-04\", \"establishment\": \"Knoah Mari\"}',NULL,'2026-12-04 03:05:42','2026-12-04 03:05:42');
/*!40000 ALTER TABLE `knoah_mari_sales_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `knoah_mari_voucher_receipts`
--

DROP TABLE IF EXISTS `knoah_mari_voucher_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `knoah_mari_voucher_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_knoah_mari_voucher_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_knoah_mari_voucher_receipts_rec_dt` (`receipt_date`),
  KEY `idx_knoah_mari_voucher_receipts_cat_id` (`category_id`),
  KEY `idx_knoah_mari_voucher_receipts_status` (`status`),
  KEY `idx_knoah_mari_voucher_receipts_created` (`created_at`),
  KEY `knoah_mari_voucher_receipts_user_id_index` (`user_id`),
  CONSTRAINT `knoah_mari_voucher_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `knoah_mari_voucher_receipts`
--

LOCK TABLES `knoah_mari_voucher_receipts` WRITE;
/*!40000 ALTER TABLE `knoah_mari_voucher_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `knoah_mari_voucher_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_11_23_071716_create_personal_access_tokens_table',1),(5,'2026_11_23_072000_create_receipt_tables',1),(6,'2026_11_25_000001_create_income_receipts_table',1),(7,'2026_11_25_000002_create_establishment_income_tables',1),(8,'2026_11_27_000001_add_performance_indexes',1),(9,'2026_12_10_000001_create_all_establishment_receipt_tables',2),(10,'2026_12_10_000002_add_position_to_users_table',3),(11,'2026_12_10_000003_create_tickets_table',3);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `password_reset_tokens`
--

DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `password_reset_tokens`
--

LOCK TABLES `password_reset_tokens` WRITE;
/*!40000 ALTER TABLE `password_reset_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `password_reset_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personal_access_tokens`
--

DROP TABLE IF EXISTS `personal_access_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `personal_access_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tokenable_id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `abilities` text COLLATE utf8mb4_unicode_ci,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB AUTO_INCREMENT=111 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
INSERT INTO `personal_access_tokens` VALUES (8,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','559b0c46a7a10eb7d932b6f8110c6050cdc1c998997dc807a8d732a1f5f5bef1','[\"*\"]','2026-12-02 05:55:16',NULL,'2026-12-02 01:19:08','2026-12-02 05:55:16'),(10,'App\\Models\\User','b5e02b69-e736-4c37-b8cc-a7e3f5e3929c','km100-spa-token','363bbe84b5330e29443e50dbac51bb2098e00f3d31a75574b949bd38c047f4ff','[\"*\"]',NULL,NULL,'2026-12-02 02:12:20','2026-12-02 02:12:20'),(11,'App\\Models\\User','b5e02b69-e736-4c37-b8cc-a7e3f5e3929c','km100-spa-token','8bc580420deaca503de427882f1c42755431a067f7b582e096486ffcd8c4c4a8','[\"*\"]',NULL,NULL,'2026-12-02 02:13:12','2026-12-02 02:13:12'),(12,'App\\Models\\User','b5e02b69-e736-4c37-b8cc-a7e3f5e3929c','km100-spa-token','da04ae5d623d456e192ebb302d3bf9a43b95042b728d6b5876de8bebc34feb90','[\"*\"]',NULL,NULL,'2026-12-02 02:13:36','2026-12-02 02:13:36'),(13,'App\\Models\\User','b5e02b69-e736-4c37-b8cc-a7e3f5e3929c','km100-spa-token','f141fc8692fd04d1c8a466c2ab646d03414cf35f8d19c36f2160daca6a3d79e5','[\"*\"]',NULL,NULL,'2026-12-02 02:14:16','2026-12-02 02:14:16'),(14,'App\\Models\\User','b5e02b69-e736-4c37-b8cc-a7e3f5e3929c','km100-spa-token','07a4a730683830f01132fcd0ac88a26c7dcd465449b6d8f590df9d47e5de1174','[\"*\"]',NULL,NULL,'2026-12-02 02:14:55','2026-12-02 02:14:55'),(15,'App\\Models\\User','b5e02b69-e736-4c37-b8cc-a7e3f5e3929c','km100-spa-token','d157ff48915611ceead2e19dd31da9f1ec0d7eea077c6157379408cec1602063','[\"*\"]',NULL,NULL,'2026-12-02 02:15:17','2026-12-02 02:15:17'),(16,'App\\Models\\User','b5e02b69-e736-4c37-b8cc-a7e3f5e3929c','km100-spa-token','598c97701b98dbedffeba411aade6b016665d2bbdd48cba32e485540bc2dde6b','[\"*\"]',NULL,NULL,'2026-12-02 02:16:56','2026-12-02 02:16:56'),(17,'App\\Models\\User','b5e02b69-e736-4c37-b8cc-a7e3f5e3929c','km100-spa-token','5c14a1191a256c56c1c0b2e4a279b49f3feb18a6f3c4ec0f81eb2b1fd35cb2fc','[\"*\"]',NULL,NULL,'2026-12-02 02:17:33','2026-12-02 02:17:33'),(18,'App\\Models\\User','b5e02b69-e736-4c37-b8cc-a7e3f5e3929c','km100-spa-token','1fcb5a2cf7cfc4493113f73c082e1b642a028d242eb12601363139018366cf02','[\"*\"]',NULL,NULL,'2026-12-02 02:17:54','2026-12-02 02:17:54'),(19,'App\\Models\\User','b5e02b69-e736-4c37-b8cc-a7e3f5e3929c','km100-spa-token','a0b9658ac518df42559e16fc19cce0778c2f79b265c695f230b8fbafccd83f52','[\"*\"]',NULL,NULL,'2026-12-02 02:18:23','2026-12-02 02:18:23'),(20,'App\\Models\\User','b5e02b69-e736-4c37-b8cc-a7e3f5e3929c','km100-spa-token','94758be1f431c152eff142028abd0b9282e0d7df2a76b4f0cc95842ab695300d','[\"*\"]',NULL,NULL,'2026-12-02 02:19:20','2026-12-02 02:19:20'),(21,'App\\Models\\User','b5e02b69-e736-4c37-b8cc-a7e3f5e3929c','km100-spa-token','9d5beba50c082ea899686ee74e29ff4df3a105858d65f33864dee982fa968756','[\"*\"]',NULL,NULL,'2026-12-02 02:21:28','2026-12-02 02:21:28'),(26,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','668c7fcfe6a861e675d9fcb39dd52550a273f89d776178785023196d9407b3a7','[\"*\"]','2026-12-03 03:07:00',NULL,'2026-12-02 03:31:25','2026-12-03 03:07:00'),(28,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','76ad212c4f38130cebdefffa537d573eb4a2fce44de99a44617f33c99d5ca516','[\"*\"]','2026-12-02 06:10:32',NULL,'2026-12-02 05:55:30','2026-12-02 06:10:32'),(30,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','770ae9cfce6f5ced914632b70ef64600daad17f2c54b181d754c0ffa6f4ac2b3','[\"*\"]','2026-12-03 02:36:47',NULL,'2026-12-02 06:28:26','2026-12-03 02:36:47'),(34,'App\\Models\\User','a35c9106-2783-4bf0-af39-b48b16991774','km100-spa-token','36c656b2ba0c53f534398388e9bef50600fed51e1bc27011bb087d4d8920bfec','[\"*\"]','2026-12-03 07:08:43',NULL,'2026-12-03 05:57:17','2026-12-03 07:08:43'),(44,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','f5449a7472295593662de127b012cfe695b55cac305642d9841893c113cdf701','[\"*\"]','2026-12-04 08:11:31',NULL,'2026-12-04 07:37:07','2026-12-04 08:11:31'),(45,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','d08319363c3c71eebd299951037f225ba357038128cea8aac6a55c5244bb7baa','[\"*\"]','2026-12-07 05:39:12',NULL,'2026-12-07 00:19:16','2026-12-07 05:39:12'),(46,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','04ecbdf6544634d47050ac6972b3940647a54b644b0bdeaf6fee5e91e676d685','[\"*\"]','2026-12-07 00:40:21',NULL,'2026-12-07 00:40:16','2026-12-07 00:40:21'),(47,'App\\Models\\User','a35c9106-2783-4bf0-af39-b48b16991774','km100-spa-token','39ec4d0499989a97fb0ffbd16701d5fff83a788ceeeb1a40eba305d75d50c464','[\"*\"]',NULL,NULL,'2026-12-07 00:44:39','2026-12-07 00:44:39'),(48,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','7b8c02def50a288598a1b7c7b51d96580a10e4ea8feb7b8f707359e178c3a1fd','[\"*\"]',NULL,NULL,'2026-12-07 00:46:13','2026-12-07 00:46:13'),(49,'App\\Models\\User','a35c9106-2783-4bf0-af39-b48b16991774','km100-spa-token','e7d12f04279c3f5f4a0ad93aac3762eff7b4035702431ea5e7e88982ad45d4a7','[\"*\"]',NULL,NULL,'2026-12-07 01:25:22','2026-12-07 01:25:22'),(50,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','7724726ec9571a601ea4d508d54406b7f89d1c3e8794cbf5058f0922a6d3a37c','[\"*\"]','2026-12-07 01:33:43',NULL,'2026-12-07 01:26:01','2026-12-07 01:33:43'),(51,'App\\Models\\User','a35c9106-2783-4bf0-af39-b48b16991774','km100-spa-token','048383b57b25f0701eb2e201dd028c9785332fbf2c1936992697d02fda6ecd36','[\"*\"]',NULL,NULL,'2026-12-07 01:34:14','2026-12-07 01:34:14'),(52,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','7fcd2c4e6e2e4bf42ce23c27917c15a79fb204309419477580cb044eee6b76f2','[\"*\"]',NULL,NULL,'2026-12-07 01:44:38','2026-12-07 01:44:38'),(53,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','6a0399ed1e9807c32fafe60a523dfa461f0a56d13312297135254a56e657dfef','[\"*\"]','2026-12-07 05:32:54',NULL,'2026-12-07 05:27:53','2026-12-07 05:32:54'),(54,'App\\Models\\User','a35c9106-2783-4bf0-af39-b48b16991774','km100-spa-token','5fb6d9a84ebfdbb97837f7465a44d189caee11d946420216ee9da2667985c6b9','[\"*\"]',NULL,NULL,'2026-12-07 05:33:12','2026-12-07 05:33:12'),(55,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','ce506c16db12de0a355d1e246939e218bfa24513a3f2917bc4d66b98c7a8f808','[\"*\"]',NULL,NULL,'2026-12-07 06:36:03','2026-12-07 06:36:03'),(56,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','1fa965ac647594a0940c5d6d8824de2bd896a12b9e4b5c882f5d7aef6522f93d','[\"*\"]',NULL,NULL,'2026-12-07 08:13:18','2026-12-07 08:13:18'),(57,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','7680183e170513a147d204766d1a939ded3ca2f2778f9070ffb14bbd562dd7ab','[\"*\"]',NULL,NULL,'2026-12-07 08:23:32','2026-12-07 08:23:32'),(58,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','4b4054367c5c7b5a26f5f55d43c29ce0419f860053855589129b138d9826d2d6','[\"*\"]',NULL,NULL,'2026-12-07 08:29:18','2026-12-07 08:29:18'),(59,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','fe4ad0fe058df6f8e81db0ed96129aab0f4757b8180ff02d023f148db9a548b0','[\"*\"]','2026-12-08 02:59:49',NULL,'2026-12-08 02:51:07','2026-12-08 02:59:49'),(60,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','d15a29b5eb08f0c704c972303d1572deb1843b4f24379b011a0903df7a637162','[\"*\"]','2026-12-10 01:51:59',NULL,'2026-12-10 00:30:41','2026-12-10 01:51:59'),(61,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','f7ead967cea423eb83f8257995a4638f789928a0fe965ed3276b1a97de8cd919','[\"*\"]','2026-12-10 00:38:40',NULL,'2026-12-10 00:38:31','2026-12-10 00:38:40'),(62,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','fe6bad209b7a6ad5b7be0116e68107d9227555fef10b44474ff404efdd2e57e6','[\"*\"]',NULL,NULL,'2026-12-10 00:43:58','2026-12-10 00:43:58'),(63,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','3f1302e68af9bb90fe0fadeea06b357c40991ec214e5823f6ae9ba165561919a','[\"*\"]',NULL,NULL,'2026-12-10 00:51:10','2026-12-10 00:51:10'),(64,'App\\Models\\User','a36c942b-182e-4239-8407-54adb7c41679','km100-spa-token','0760f7a3c4f4c9e5f06b6e65871f8dbb16faafa72c7e0cb6ec878a6ded4fe5f7','[\"*\"]',NULL,NULL,'2026-12-10 01:50:00','2026-12-10 01:50:00'),(66,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','27aa3dec27d3a9457fca4545fd7a931391963a06e4c3483e4f6fec0f768a47c3','[\"*\"]',NULL,NULL,'2026-12-10 01:52:49','2026-12-10 01:52:49'),(67,'App\\Models\\User','a35c9f14-630d-4cc3-9da5-3e25642bc468','km100-spa-token','71d5a5d8e30e6cf26691b1adc12d26285d8d065fe32374482e51d872c9389754','[\"*\"]',NULL,NULL,'2026-12-10 01:57:42','2026-12-10 01:57:42'),(68,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','34aba88e6a157682af7ef69c757de911289e85a09587ed422101471e110b9c8d','[\"*\"]',NULL,NULL,'2026-12-10 01:58:27','2026-12-10 01:58:27'),(69,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','4a1a97aa35889634963c71e77f731dfa4c9a37aa3c02b4be3d82677744d6929a','[\"*\"]','2026-12-11 02:11:59',NULL,'2026-12-10 02:25:55','2026-12-11 02:11:59'),(71,'App\\Models\\User','a36c942b-182e-4239-8407-54adb7c41679','km100-spa-token','e5fec663dcc2f38bf4412384c7910675e717c7bb85ef00a90f03c1f47f99f92e','[\"*\"]',NULL,NULL,'2026-12-11 01:53:07','2026-12-11 01:53:07'),(72,'App\\Models\\User','a36c942b-182e-4239-8407-54adb7c41679','km100-spa-token','3cdf934f8f8599818d37c9dd08b679afa961bee320dbe603cb5052f531b8ab14','[\"*\"]','2026-12-11 02:10:19',NULL,'2026-12-11 01:53:30','2026-12-11 02:10:19'),(73,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','a01615094db6be396dd26b10f0aca865e8075eb040701920d572634450a6201d','[\"*\"]','2026-12-11 02:10:37',NULL,'2026-12-11 02:10:33','2026-12-11 02:10:37'),(74,'App\\Models\\User','a36c942b-182e-4239-8407-54adb7c41679','km100-spa-token','f83233696fa07302a650bf72542613893c6a52bfb8ec8172e829e3c31783ccf5','[\"*\"]',NULL,NULL,'2026-12-11 02:12:09','2026-12-11 02:12:09'),(75,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','74c6607ee700ab6f255754236ba73232cfbc17b43bfb88489e57364ea8a536a6','[\"*\"]','2026-12-11 02:14:28',NULL,'2026-12-11 02:12:59','2026-12-11 02:14:28'),(76,'App\\Models\\User','a36e9fb4-82cc-4316-ba13-5774b9bfc4d9','km100-spa-token','18bb1abd52e494f7600f7d579510bec0b588679b88cb217a58e020c59fd5b63d','[\"*\"]',NULL,NULL,'2026-12-11 02:14:34','2026-12-11 02:14:34'),(77,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','eaa6282756757e1161e8c2b959b48e4ec4dad60db20913a191b263c08f3d196d','[\"*\"]',NULL,NULL,'2026-12-11 02:15:21','2026-12-11 02:15:21'),(78,'App\\Models\\User','a36e9fb4-82cc-4316-ba13-5774b9bfc4d9','km100-spa-token','317b5ba3903505c75a29d6e49788140cb0c183afc13c8383a193801e0a7c87b5','[\"*\"]','2026-12-11 02:20:41',NULL,'2026-12-11 02:20:39','2026-12-11 02:20:41'),(79,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','938af313dd0e0329b5b8c03ac9277846b4d595f2144af7650cf8120abcce04db','[\"*\"]','2026-12-11 08:56:58',NULL,'2026-12-11 05:23:05','2026-12-11 08:56:58'),(80,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','c6300c2e3b92725073a01418076b55bc9cadec6a55193221ff9564037ade4fef','[\"*\"]',NULL,NULL,'2026-12-11 08:58:16','2026-12-11 08:58:16'),(81,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','719e32eaa312a16dd11d78f6d498ee268569e2d22c6fc4f960feee1b07a7a88b','[\"*\"]','2026-12-15 00:57:57',NULL,'2026-12-14 03:42:45','2026-12-15 00:57:57'),(82,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','dd16b1db93bc6c7b607eb968bf282b6ade3aac55fd67921e834138f5bcfb0e3e','[\"*\"]','2026-12-15 05:53:17',NULL,'2026-12-14 06:03:36','2026-12-15 05:53:17'),(83,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','9b4be391d3ebaf22c8431e3137147201a7d35979df7c2f08150ecebeb915c226','[\"*\"]',NULL,NULL,'2026-12-15 00:58:24','2026-12-15 00:58:24'),(85,'App\\Models\\User','a36e9fb4-82cc-4316-ba13-5774b9bfc4d9','km100-spa-token','ae3e9fbc86040fc71c22523e11d72923ef41f64e19faefb1bc89c6453e1d4e15','[\"*\"]','2026-12-15 01:00:39',NULL,'2026-12-15 01:00:36','2026-12-15 01:00:39'),(86,'App\\Models\\User','a36c942b-182e-4239-8407-54adb7c41679','km100-spa-token','beb5ec341e62226b4704c087aaf13b8a15a58f0a19f52e5fc2877cf1c0c33808','[\"*\"]','2026-12-15 01:04:06',NULL,'2026-12-15 01:04:04','2026-12-15 01:04:06'),(87,'App\\Models\\User','a36c942b-182e-4239-8407-54adb7c41679','km100-spa-token','8d02a436cf61bc40870c12737b0ea2236982f441f3564755347dd00377f2cad2','[\"*\"]',NULL,NULL,'2026-12-15 01:05:58','2026-12-15 01:05:58'),(88,'App\\Models\\User','a37698b0-14ca-4288-955c-f65a60a131f1','km100-spa-token','186a9ec14f54823e88e4070da0ec4dbc44d15bc19ed727a53dce76e87faf80b8','[\"*\"]',NULL,NULL,'2026-12-15 01:20:56','2026-12-15 01:20:56'),(89,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','251946712707d2b87489a6fe21b8d0c50a03db7c66bc2ca8b72d37499eae358f','[\"*\"]','2026-12-15 05:58:41',NULL,'2026-12-15 05:54:32','2026-12-15 05:58:41'),(90,'App\\Models\\User','a36c942b-182e-4239-8407-54adb7c41679','km100-spa-token','32019b0e89e39d222c8d3c23c7fc7e237e42cacb55cd28bc097e13e6d36d1ef1','[\"*\"]','2026-12-16 00:36:44',NULL,'2026-12-15 08:59:45','2026-12-16 00:36:44'),(92,'App\\Models\\User','a36e9fb4-82cc-4316-ba13-5774b9bfc4d9','km100-spa-token','d3e4599cc1c1ae31cda912ecc674add385f7dbb3fd74f388e07589d5e0f492a0','[\"*\"]',NULL,NULL,'2026-12-16 00:46:40','2026-12-16 00:46:40'),(93,'App\\Models\\User','a36e9fb4-82cc-4316-ba13-5774b9bfc4d9','km100-spa-token','f1ddfc66d56d1beb64f0c611a4b57fcfbf23fd5c7004613c146fc61ead34fc02','[\"*\"]',NULL,NULL,'2026-12-16 00:47:12','2026-12-16 00:47:12'),(94,'App\\Models\\User','a36e9fb4-82cc-4316-ba13-5774b9bfc4d9','km100-spa-token','9739f84b7152838d878c9371ae62610ecbf58a21833333ed2a3877c9f2bd2b4e','[\"*\"]',NULL,NULL,'2026-12-16 00:48:36','2026-12-16 00:48:36'),(95,'App\\Models\\User','a36e9fb4-82cc-4316-ba13-5774b9bfc4d9','km100-spa-token','0c15a16a836229f8ec73e9f8b50ab6382cc3292367f9b2469a50b31bea9240c1','[\"*\"]',NULL,NULL,'2026-12-16 00:51:35','2026-12-16 00:51:35'),(96,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','12732fe86cf64ac9490430c016e3ade61d487bea471fc0c0a7c8630495349ae9','[\"*\"]','2026-12-16 08:21:20',NULL,'2026-12-16 01:30:22','2026-12-16 08:21:20'),(97,'App\\Models\\User','a36c942b-182e-4239-8407-54adb7c41679','km100-spa-token','d4f69025929e7727cc3e329850867647434cb8b63fd43fff80cf1d53727d4f6d','[\"*\"]','2026-12-17 01:12:04',NULL,'2026-12-16 01:31:03','2026-12-17 01:12:04'),(99,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','86c29b66b8ea312e455dfc712ff6833c6c31aed8ed8d6fce84f8f48a88a74e5e','[\"*\"]','2026-12-17 01:42:34',NULL,'2026-12-17 01:42:30','2026-12-17 01:42:34'),(100,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','4b181298e11893f73368d36143a1a8599fe660b0012d9ec60bed7e630969f915','[\"*\"]',NULL,NULL,'2026-12-17 01:50:55','2026-12-17 01:50:55'),(101,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','5265e0732b33b9f2e24dba73ef8174cefb8265236e1dc3f5e3b0a6701ced69ec','[\"*\"]','2026-12-18 06:57:04',NULL,'2026-12-17 07:10:51','2026-12-18 06:57:04'),(102,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','eaabba8d77fad0e9741831433e6d192f0b46473a49eb3e05458f4ed3858b4896','[\"*\"]','2026-12-18 05:57:13',NULL,'2026-12-17 07:28:38','2026-12-18 05:57:13'),(103,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','47096798af5414180ced1c20e02e77672e613f541077f38777d0e019500096ed','[\"*\"]','2026-12-18 08:39:26',NULL,'2026-12-18 07:59:10','2026-12-18 08:39:26'),(104,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','2997e21c5de7c2f77f8b41dfc15d503ce37f6d6c90f0e234404032fcd65c297c','[\"*\"]','2026-12-18 07:59:54',NULL,'2026-12-18 07:59:48','2026-12-18 07:59:54'),(105,'App\\Models\\User','a35c9106-2783-4bf0-af39-b48b16991774','km100-spa-token','d9c7899ee676f6986f033486a5ac4d53785bb30bebf5621e77c0310c19cac985','[\"*\"]','2026-12-18 08:00:13',NULL,'2026-12-18 08:00:10','2026-12-18 08:00:13'),(108,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','9d1871ff9379b74ee56f2d6d79ca2a416c5367526e7b5f7f8dd340281f1d83c9','[\"*\"]','2026-12-21 03:10:42',NULL,'2026-12-21 03:00:55','2026-12-21 03:10:42'),(109,'App\\Models\\User','a36c942b-182e-4239-8407-54adb7c41679','km100-spa-token','b5de46f8edf6d8e58e754ecabd9f9c67eb7e6635f18b77b633b08464eac583c4','[\"*\"]','2026-12-21 05:58:22',NULL,'2026-12-21 03:10:54','2026-12-21 05:58:22'),(110,'App\\Models\\User','88dca14b-8bf4-48a1-9028-0479a3f8671b','km100-spa-token','eb99b5ca1f1ba23f6ad8e89ebc6416d9937fd1ae949e62c770163d0159cffb02','[\"*\"]','2026-12-21 07:32:42',NULL,'2026-12-21 03:23:43','2026-12-21 07:32:42');
/*!40000 ALTER TABLE `personal_access_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `petc_consumables_receipts`
--

DROP TABLE IF EXISTS `petc_consumables_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `petc_consumables_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_petc_consumables_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_petc_consumables_receipts_rec_dt` (`receipt_date`),
  KEY `idx_petc_consumables_receipts_cat_id` (`category_id`),
  KEY `idx_petc_consumables_receipts_status` (`status`),
  KEY `idx_petc_consumables_receipts_created` (`created_at`),
  KEY `petc_consumables_receipts_user_id_index` (`user_id`),
  CONSTRAINT `petc_consumables_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `petc_consumables_receipts`
--

LOCK TABLES `petc_consumables_receipts` WRITE;
/*!40000 ALTER TABLE `petc_consumables_receipts` DISABLE KEYS */;
INSERT INTO `petc_consumables_receipts` VALUES ('CNS-1796867241938','88dca14b-8bf4-48a1-9028-0479a3f8671b','bondpaper.item','bondpaper','j and l','2026-12-10','OR/SI: - | Supplier: j and l | bondpaper (4 reams @ ₱200)','Consumables','consumables','Office supplies','petc-office-supplies','PETC','2026','DEC',800.00,'PHP',4.00,'reams','Low Stock','ITEM','1 KB',NULL,'Supplier: j and l | OR/SI No:  | Supplier: j and l | OR/SI No:',NULL,'{\"date\": \"2026-12-10\", \"notes\": \"Supplier: j and l | OR/SI No:\", \"amount\": 800, \"itemNo\": \"1\", \"orSiNo\": null, \"status\": \"Low Stock\", \"category\": \"Consumables > Office supplies\", \"quantity\": 4, \"supplier\": \"j and l\", \"unitCost\": 200, \"particulars\": \"bondpaper\", \"unitMeasure\": \"reams\", \"establishment\": \"PETC\"}',NULL,'2026-12-10 01:47:22','2026-12-10 01:47:45');
/*!40000 ALTER TABLE `petc_consumables_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `petc_expense_receipts`
--

DROP TABLE IF EXISTS `petc_expense_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `petc_expense_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'receipt',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'JPG',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_petc_expense_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_petc_expense_receipts_rec_dt` (`receipt_date`),
  KEY `idx_petc_expense_receipts_cat_id` (`category_id`),
  KEY `idx_petc_expense_receipts_status` (`status`),
  KEY `idx_petc_expense_receipts_created` (`created_at`),
  KEY `petc_expense_receipts_user_id_index` (`user_id`),
  CONSTRAINT `petc_expense_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `petc_expense_receipts`
--

LOCK TABLES `petc_expense_receipts` WRITE;
/*!40000 ALTER TABLE `petc_expense_receipts` DISABLE KEYS */;
INSERT INTO `petc_expense_receipts` VALUES ('SCN-1796174434823','88dca14b-8bf4-48a1-9028-0479a3f8671b','Scanned_EXP-PETC_8061.jpg','Scanned_EXP-PETC_8061','4 lag','2026-23-11','PETC Operational Expense','Expenses',NULL,'Expenses 2026 (PETC)',NULL,'PETC','2026','DEC',325.00,'PHP',1.00,'receipt','Scanned & Verified','JPG','107 KB','http://localhost:8000/storage/receipts/2026/12/627c5b75-5510-4c10-aff6-0026a07d2bf0.jpg','Establishment: 4 lag | Scanned: 2026-12-02 | Date: 2026-23-11 | Classification: PETC Expense Receipt | Category: Expenses | Description: PETC Operational Expense | Amount: PHP 325 | Reference: 5256.','[\"Scanned Receipt\", \"4 lag\", \"PETC Expense Receipt\", \"PETC\", \"Expenses\"]','{\"rows\": [[\"Establishment\", \"4 lag\"], [\"Receipt Date\", \"2026-23-11\"], [\"Description\", \"PETC Operational Expense\"], [\"Total Amount\", \"PHP 325\"], [\"Official Ref / Invoice No.\", \"5256\"], [\"Assigned Category\", \"Expenses\"], [\"Assigned Entity\", \"PETC\"], [\"Scan Timestamp\", \"12/2/2026, 9:20:34 AM\"]], \"amount\": 325, \"entity\": \"PETC\", \"columns\": [\"Receipt Field\", \"Extracted Value\"], \"summary\": {\"Entity\": \"PETC\", \"Category\": \"Expenses\", \"Official Ref\": \"5256\", \"Receipt Date\": \"2026-23-11\", \"Total Amount\": \"PHP 325\", \"Establishment\": \"4 lag\"}, \"category\": \"Expenses\", \"lineItems\": [], \"or_number\": \"5256\", \"description\": \"PETC Operational Expense\", \"receipt_date\": \"2026-23-11\", \"establishment\": \"4 lag\"}','2026-12-01 17:20:34','2026-12-02 01:20:37','2026-12-02 01:20:37');
/*!40000 ALTER TABLE `petc_expense_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `petc_income_receipts`
--

DROP TABLE IF EXISTS `petc_income_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `petc_income_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_petc_income_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_petc_income_receipts_rec_dt` (`receipt_date`),
  KEY `idx_petc_income_receipts_cat_id` (`category_id`),
  KEY `idx_petc_income_receipts_status` (`status`),
  KEY `idx_petc_income_receipts_created` (`created_at`),
  KEY `petc_income_receipts_user_id_index` (`user_id`),
  CONSTRAINT `petc_income_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `petc_income_receipts`
--

LOCK TABLES `petc_income_receipts` WRITE;
/*!40000 ALTER TABLE `petc_income_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `petc_income_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `petc_insurance_receipts`
--

DROP TABLE IF EXISTS `petc_insurance_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `petc_insurance_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'receipt',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'JPG',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_petc_insurance_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_petc_insurance_receipts_rec_dt` (`receipt_date`),
  KEY `idx_petc_insurance_receipts_cat_id` (`category_id`),
  KEY `idx_petc_insurance_receipts_status` (`status`),
  KEY `idx_petc_insurance_receipts_created` (`created_at`),
  KEY `petc_insurance_receipts_user_id_index` (`user_id`),
  CONSTRAINT `petc_insurance_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `petc_insurance_receipts`
--

LOCK TABLES `petc_insurance_receipts` WRITE;
/*!40000 ALTER TABLE `petc_insurance_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `petc_insurance_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `petc_sales_receipts`
--

DROP TABLE IF EXISTS `petc_sales_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `petc_sales_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'receipt',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'JPG',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_petc_sales_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_petc_sales_receipts_rec_dt` (`receipt_date`),
  KEY `idx_petc_sales_receipts_cat_id` (`category_id`),
  KEY `idx_petc_sales_receipts_status` (`status`),
  KEY `idx_petc_sales_receipts_created` (`created_at`),
  KEY `petc_sales_receipts_user_id_index` (`user_id`),
  CONSTRAINT `petc_sales_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `petc_sales_receipts`
--

LOCK TABLES `petc_sales_receipts` WRITE;
/*!40000 ALTER TABLE `petc_sales_receipts` DISABLE KEYS */;
INSERT INTO `petc_sales_receipts` VALUES ('a37693c2-b9e9-4afa-a951-3ec04f12fdbe','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_petc_2026-12-15_SNNF.ticket','halin sa petc','PETC','2026-12-15',NULL,'Sales','sales','PETC Sales 2026','petc-sales-2026','PETC','2026','DEC',420.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"PETC\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-15\"}',NULL,'2026-12-15 01:06:44','2026-12-15 01:06:44'),('a378a00a-1d2c-4ae1-8569-c59dedc44425','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_petc_2026-12-16_EAFD.ticket','halin ni karon adlawa','PETC','2026-12-16',NULL,'Sales','sales','PETC Sales 2026','petc-sales-2026','PETC','2026','DEC',150.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"PETC\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-16\"}',NULL,'2026-12-16 01:32:44','2026-12-16 01:32:44'),('SCN-1796179325263','88dca14b-8bf4-48a1-9028-0479a3f8671b','Scanned_SALES_#2-2108.jpg','Scanned_SALES_#2-2108','M9-29 Baking & Cafe Needs','2026-12-02','Butter CUP and EGG TRAY','Sales',NULL,NULL,NULL,'PETC','2026','DEC',3900.00,'PHP',1.00,'receipt','Scanned & Verified','JPG','130 KB','http://localhost:8000/storage/receipts/2026/12/60512cc8-7e5c-4b43-8b92-c261f60ac9b5.jpg','Establishment: M9-29 Baking & Cafe Needs | Scanned: 2026-12-02 | Date: 2026-12-02 | Classification: PETC Sales Receipt | Category: Sales | Description: Butter CUP and EGG TRAY | Amount: PHP 3,900 | Reference: #2-2108. | Items (2): 20 Butter CUP, 9 EGG TRAY','[\"Scanned Receipt\", \"M9-29 Baking & Cafe Needs\", \"PETC Sales Receipt\", \"PETC\", \"Sales\"]','{\"rows\": [[\"Establishment\", \"M9-29 Baking & Cafe Needs\"], [\"Receipt Date\", \"2026-12-02\"], [\"Description\", \"Butter CUP and EGG TRAY\"], [\"Total Amount\", \"PHP 3,900\"], [\"Official Ref / Invoice No.\", \"#2-2108\"], [\"Itemized Entries\", \"2 listed items verified\"], [\"Assigned Category\", \"Sales\"], [\"Assigned Entity\", \"PETC\"], [\"Scan Timestamp\", \"12/2/2026, 10:42:05 AM\"]], \"amount\": 3900, \"entity\": \"PETC\", \"columns\": [\"Receipt Field\", \"Extracted Value\"], \"summary\": {\"Entity\": \"PETC\", \"Category\": \"Sales\", \"Listed Items\": \"2 items\", \"Official Ref\": \"#2-2108\", \"Receipt Date\": \"2026-12-02\", \"Total Amount\": \"PHP 3,900\", \"Establishment\": \"M9-29 Baking & Cafe Needs\"}, \"category\": \"Sales\", \"lineItems\": [{\"qty\": \"20\", \"name\": \"Butter CUP\", \"unit\": \"pc\", \"amount\": 1200, \"unit_price\": 60}, {\"qty\": \"9\", \"name\": \"EGG TRAY\", \"unit\": \"pc\", \"amount\": 2700, \"unit_price\": 300}], \"or_number\": \"#2-2108\", \"description\": \"Butter CUP and EGG TRAY\", \"receipt_date\": \"2026-12-02\", \"establishment\": \"M9-29 Baking & Cafe Needs\"}','2026-12-01 18:42:05','2026-12-02 02:42:07','2026-12-02 02:42:07'),('SLS-1796191252918','88dca14b-8bf4-48a1-9028-0479a3f8671b','SALES_PETC_2026-12-03.daily','PETC Daily Sales (2026-12-03)','PETC','2026-12-03','Daily Sales recorded for PETC on 2026-12-03','Sales','sales','Sales 2026 (PETC)','sales-2026-petc','PETC','2026','DEC',150.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,NULL,NULL,'{\"amount\": 150, \"entry_type\": \"daily_calendar\", \"description\": \"Daily Sales for PETC\", \"receipt_date\": \"2026-12-03\", \"establishment\": \"PETC\"}',NULL,'2026-12-02 06:00:53','2026-12-02 06:00:53'),('SLS-1796347551459','88dca14b-8bf4-48a1-9028-0479a3f8671b','SALES_PETC_2026-12-04.daily','PETC Daily Sales (2026-12-04)','PETC','2026-12-04','Gcash','Sales','sales','Sales 2026 (PETC)','sales-2026-petc','PETC','2026','DEC',1500.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'Gcash',NULL,'{\"amount\": 1500, \"entry_type\": \"daily_calendar\", \"description\": \"Gcash\", \"receipt_date\": \"2026-12-04\", \"establishment\": \"PETC\"}',NULL,'2026-12-04 01:25:53','2026-12-04 01:25:53'),('SLS-1796604495529','88dca14b-8bf4-48a1-9028-0479a3f8671b','SALES_PETC_2026-12-07.daily','PETC Daily Sales (2026-12-07)','PETC','2026-12-07','gcash','Sales','sales','Sales 2026 (PETC)','sales-2026-petc','PETC','2026','DEC',67.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'gcash',NULL,'{\"amount\": 67, \"entry_type\": \"daily_calendar\", \"description\": \"gcash\", \"receipt_date\": \"2026-12-07\", \"establishment\": \"PETC\"}',NULL,'2026-12-07 00:48:16','2026-12-07 00:48:16'),('SLS-1796606181341','88dca14b-8bf4-48a1-9028-0479a3f8671b','SALES_PETC_2026-12-08.daily','PETC Daily Sales (2026-12-08)','PETC','2026-12-08','huss huss','Sales','sales','Sales 2026 (PETC)','sales-2026-petc','PETC','2026','DEC',1500.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'huss huss',NULL,'{\"amount\": 1500, \"entry_type\": \"daily_calendar\", \"description\": \"huss huss\", \"receipt_date\": \"2026-12-08\", \"establishment\": \"PETC\"}',NULL,'2026-12-07 01:16:21','2026-12-07 01:16:21'),('SLS-1796864818118','88dca14b-8bf4-48a1-9028-0479a3f8671b','SALES_PETC_2026-12-10.daily','PETC Daily Sales (2026-12-10)','PETC','2026-12-10','cash','Sales','sales','Sales 2026 (PETC)','sales-2026-petc','PETC','2026','DEC',6767.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'cash',NULL,'{\"amount\": 6767, \"entry_type\": \"daily_calendar\", \"description\": \"cash\", \"receipt_date\": \"2026-12-10\", \"establishment\": \"PETC\"}',NULL,'2026-12-10 01:06:58','2026-12-10 01:06:58'),('SLS-1796954036254','a36c942b-182e-4239-8407-54adb7c41679','SALES_PETC_2026-12-11.daily','PETC Daily Sales (2026-12-11)','PETC','2026-12-11','ticket testing','Sales','sales','Sales 2026 (PETC)','sales-2026-petc','PETC','2026','DEC',123456.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'ticket testing',NULL,'{\"amount\": 123456, \"entry_type\": \"daily_calendar\", \"description\": \"ticket testing\", \"receipt_date\": \"2026-12-11\", \"establishment\": \"PETC\"}',NULL,'2026-12-11 01:53:56','2026-12-11 01:53:56'),('SLS-1796954072070','a36c942b-182e-4239-8407-54adb7c41679','SALES_PETC_2026-12-11.daily','PETC Daily Sales (2026-12-11)','PETC','2026-12-11','ticket testing','Sales','sales','Sales 2026 (PETC)','sales-2026-petc','PETC','2026','DEC',123456.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,'ticket testing',NULL,'{\"amount\": 123456, \"entry_type\": \"daily_calendar\", \"description\": \"ticket testing\", \"receipt_date\": \"2026-12-11\", \"establishment\": \"PETC\"}',NULL,'2026-12-11 01:54:32','2026-12-11 01:54:32');
/*!40000 ALTER TABLE `petc_sales_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `petc_voucher_receipts`
--

DROP TABLE IF EXISTS `petc_voucher_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `petc_voucher_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_petc_voucher_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_petc_voucher_receipts_rec_dt` (`receipt_date`),
  KEY `idx_petc_voucher_receipts_cat_id` (`category_id`),
  KEY `idx_petc_voucher_receipts_status` (`status`),
  KEY `idx_petc_voucher_receipts_created` (`created_at`),
  KEY `petc_voucher_receipts_user_id_index` (`user_id`),
  CONSTRAINT `petc_voucher_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `petc_voucher_receipts`
--

LOCK TABLES `petc_voucher_receipts` WRITE;
/*!40000 ALTER TABLE `petc_voucher_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `petc_voucher_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `red_goose_consumables_receipts`
--

DROP TABLE IF EXISTS `red_goose_consumables_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `red_goose_consumables_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_red_goose_consumables_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_red_goose_consumables_receipts_rec_dt` (`receipt_date`),
  KEY `idx_red_goose_consumables_receipts_cat_id` (`category_id`),
  KEY `idx_red_goose_consumables_receipts_status` (`status`),
  KEY `idx_red_goose_consumables_receipts_created` (`created_at`),
  KEY `red_goose_consumables_receipts_user_id_index` (`user_id`),
  CONSTRAINT `red_goose_consumables_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `red_goose_consumables_receipts`
--

LOCK TABLES `red_goose_consumables_receipts` WRITE;
/*!40000 ALTER TABLE `red_goose_consumables_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `red_goose_consumables_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `red_goose_expense_receipts`
--

DROP TABLE IF EXISTS `red_goose_expense_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `red_goose_expense_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'receipt',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'JPG',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_red_goose_expense_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_red_goose_expense_receipts_rec_dt` (`receipt_date`),
  KEY `idx_red_goose_expense_receipts_cat_id` (`category_id`),
  KEY `idx_red_goose_expense_receipts_status` (`status`),
  KEY `idx_red_goose_expense_receipts_created` (`created_at`),
  KEY `red_goose_expense_receipts_user_id_index` (`user_id`),
  CONSTRAINT `red_goose_expense_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `red_goose_expense_receipts`
--

LOCK TABLES `red_goose_expense_receipts` WRITE;
/*!40000 ALTER TABLE `red_goose_expense_receipts` DISABLE KEYS */;
INSERT INTO `red_goose_expense_receipts` VALUES ('SCN-1796179463838','88dca14b-8bf4-48a1-9028-0479a3f8671b','Scanned_EXP-RG_#2-2114.jpg','Scanned_EXP-RG_#2-2114','M9-29 Baking & Cafe Needs','2026-12-02','MOSA CHARGER','Expenses',NULL,'Red Goose Expenses 2026',NULL,'Red Goose','2026','DEC',325.00,'PHP',1.00,'receipt','Scanned & Verified','JPG','138 KB','http://localhost:8000/storage/receipts/2026/12/3e24f377-00c4-4673-9ec7-4e56fea68fbd.jpg','Establishment: M9-29 Baking & Cafe Needs | Scanned: 2026-12-02 | Date: 2026-12-02 | Classification: Red Goose Expense Receipt | Category: Expenses | Description: MOSA CHARGER | Amount: PHP 325 | Reference: #2-2114. | Items (1): 1 MOSA CHARGER','[\"Scanned Receipt\", \"M9-29 Baking & Cafe Needs\", \"Red Goose Expense Receipt\", \"Red Goose\", \"Expenses\"]','{\"rows\": [[\"Establishment\", \"M9-29 Baking & Cafe Needs\"], [\"Receipt Date\", \"2026-12-02\"], [\"Description\", \"MOSA CHARGER\"], [\"Total Amount\", \"PHP 325\"], [\"Official Ref / Invoice No.\", \"#2-2114\"], [\"Itemized Entries\", \"1 listed items verified\"], [\"Assigned Category\", \"Expenses\"], [\"Assigned Entity\", \"Red Goose\"], [\"Scan Timestamp\", \"12/2/2026, 10:44:23 AM\"]], \"amount\": 325, \"entity\": \"Red Goose\", \"columns\": [\"Receipt Field\", \"Extracted Value\"], \"summary\": {\"Entity\": \"Red Goose\", \"Category\": \"Expenses\", \"Listed Items\": \"1 items\", \"Official Ref\": \"#2-2114\", \"Receipt Date\": \"2026-12-02\", \"Total Amount\": \"PHP 325\", \"Establishment\": \"M9-29 Baking & Cafe Needs\"}, \"category\": \"Expenses\", \"lineItems\": [{\"qty\": \"1\", \"name\": \"MOSA CHARGER\", \"unit\": \"pc\", \"amount\": 325, \"unit_price\": 325}], \"or_number\": \"#2-2114\", \"description\": \"MOSA CHARGER\", \"receipt_date\": \"2026-12-02\", \"establishment\": \"M9-29 Baking & Cafe Needs\"}','2026-12-01 18:44:23','2026-12-02 02:44:29','2026-12-02 02:44:29'),('SCN-1796191741443','88dca14b-8bf4-48a1-9028-0479a3f8671b','Scanned_EXP-RG_2-2110.jpg','Scanned_EXP-RG_2-2110','M9-29 Baking & Cafe Needs','2026-11-23','Arla Barista Milk, Jersey Condensed, Creamer Sachet','Expenses',NULL,'Red Goose Expenses 2026',NULL,'Red Goose','2026','DEC',6080.00,'PHP',1.00,'receipt','Scanned & Verified','JPG','125 KB','http://localhost:8000/storage/receipts/2026/12/d2c9c2c1-1449-453b-8069-9db1d5db81a8.jpg','Establishment: M9-29 Baking & Cafe Needs | Scanned: 2026-12-02 | Date: 2026-11-23 | Classification: Red Goose Expense Receipt | Category: Expenses | Description: Arla Barista Milk, Jersey Condensed, Creamer Sachet | Amount: PHP 6,080 | Reference: 2-2110. | Items (3): 5 ARLA BARISTA MILK 12 LITERS, 5 JERSEY CONDENSED 390G, 2 CREAMER SACHET 50\'S','[\"Scanned Receipt\", \"M9-29 Baking & Cafe Needs\", \"Red Goose Expense Receipt\", \"Red Goose\", \"Expenses\"]','{\"rows\": [[\"Establishment\", \"M9-29 Baking & Cafe Needs\"], [\"Receipt Date\", \"2026-11-23\"], [\"Description\", \"Arla Barista Milk, Jersey Condensed, Creamer Sachet\"], [\"Total Amount\", \"PHP 6,080\"], [\"Official Ref / Invoice No.\", \"2-2110\"], [\"Itemized Entries\", \"3 listed items verified\"], [\"Assigned Category\", \"Expenses\"], [\"Assigned Entity\", \"Red Goose\"], [\"Scan Timestamp\", \"12/2/2026, 2:09:01 PM\"]], \"amount\": 6080, \"entity\": \"Red Goose\", \"columns\": [\"Receipt Field\", \"Extracted Value\"], \"summary\": {\"Entity\": \"Red Goose\", \"Category\": \"Expenses\", \"Listed Items\": \"3 items\", \"Official Ref\": \"2-2110\", \"Receipt Date\": \"2026-11-23\", \"Total Amount\": \"PHP 6,080\", \"Establishment\": \"M9-29 Baking & Cafe Needs\"}, \"category\": \"Expenses\", \"lineItems\": [{\"qty\": \"5\", \"name\": \"ARLA BARISTA MILK 12 LITERS\", \"unit\": \"liters\", \"amount\": 5500, \"unit_price\": 1100}, {\"qty\": \"5\", \"name\": \"JERSEY CONDENSED 390G\", \"unit\": \"pc\", \"amount\": 250, \"unit_price\": 50}, {\"qty\": \"2\", \"name\": \"CREAMER SACHET 50\'S\", \"unit\": \"pc\", \"amount\": 330, \"unit_price\": 165}], \"or_number\": \"2-2110\", \"description\": \"Arla Barista Milk, Jersey Condensed, Creamer Sachet\", \"receipt_date\": \"2026-11-23\", \"establishment\": \"M9-29 Baking & Cafe Needs\"}','2026-12-01 22:09:01','2026-12-02 06:09:03','2026-12-02 06:09:03');
/*!40000 ALTER TABLE `red_goose_expense_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `red_goose_income_receipts`
--

DROP TABLE IF EXISTS `red_goose_income_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `red_goose_income_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_red_goose_income_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_red_goose_income_receipts_rec_dt` (`receipt_date`),
  KEY `idx_red_goose_income_receipts_cat_id` (`category_id`),
  KEY `idx_red_goose_income_receipts_status` (`status`),
  KEY `idx_red_goose_income_receipts_created` (`created_at`),
  KEY `red_goose_income_receipts_user_id_index` (`user_id`),
  CONSTRAINT `red_goose_income_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `red_goose_income_receipts`
--

LOCK TABLES `red_goose_income_receipts` WRITE;
/*!40000 ALTER TABLE `red_goose_income_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `red_goose_income_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `red_goose_insurance_receipts`
--

DROP TABLE IF EXISTS `red_goose_insurance_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `red_goose_insurance_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_red_goose_insurance_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_red_goose_insurance_receipts_rec_dt` (`receipt_date`),
  KEY `idx_red_goose_insurance_receipts_cat_id` (`category_id`),
  KEY `idx_red_goose_insurance_receipts_status` (`status`),
  KEY `idx_red_goose_insurance_receipts_created` (`created_at`),
  KEY `red_goose_insurance_receipts_user_id_index` (`user_id`),
  CONSTRAINT `red_goose_insurance_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `red_goose_insurance_receipts`
--

LOCK TABLES `red_goose_insurance_receipts` WRITE;
/*!40000 ALTER TABLE `red_goose_insurance_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `red_goose_insurance_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `red_goose_sales_receipts`
--

DROP TABLE IF EXISTS `red_goose_sales_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `red_goose_sales_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_red_goose_sales_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_red_goose_sales_receipts_rec_dt` (`receipt_date`),
  KEY `idx_red_goose_sales_receipts_cat_id` (`category_id`),
  KEY `idx_red_goose_sales_receipts_status` (`status`),
  KEY `idx_red_goose_sales_receipts_created` (`created_at`),
  KEY `red_goose_sales_receipts_user_id_index` (`user_id`),
  CONSTRAINT `red_goose_sales_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `red_goose_sales_receipts`
--

LOCK TABLES `red_goose_sales_receipts` WRITE;
/*!40000 ALTER TABLE `red_goose_sales_receipts` DISABLE KEYS */;
INSERT INTO `red_goose_sales_receipts` VALUES ('a36ea076-11ec-457d-8f3e-dc0de270e5c3','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_red-goose_2026-12-11_SZJP.ticket','Red Goose Daily Sales (2026-12-11)','Red Goose','2026-12-11','ticket testing','Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',420.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,'ticket testing','[\"Sales\", \"Red Goose\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-11\"}',NULL,'2026-12-11 02:15:38','2026-12-11 02:15:38'),('a36ea5a2-2f8a-49f1-8366-e0bba55f2249','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_red-goose_2026-12-11_LF8G.ticket','sksksks','Red Goose','2026-12-11',NULL,'Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',10.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"Red Goose\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-11\"}',NULL,'2026-12-11 02:30:06','2026-12-11 02:30:06'),('a36ea82c-9dba-4c9c-b93e-0c3e6d9a3af7','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_red-goose_2026-12-11_DHJQ.ticket','ez','Red Goose','2026-12-11',NULL,'Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',123.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"Red Goose\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-11\"}',NULL,'2026-12-11 02:37:12','2026-12-11 02:37:12'),('a36ee610-b971-4794-b30d-2e6d305b67c5','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_red-goose_2026-12-11_XORN.ticket','tzy','Red Goose','2026-12-11','kwarta ni karon','Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',120.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,'kwarta ni karon','[\"Sales\", \"Red Goose\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-11\"}',NULL,'2026-12-11 05:30:15','2026-12-11 05:30:15'),('a37693c5-a57f-45f9-860a-db7ae01db440','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_red-goose_2026-12-15_0UG0.ticket','halin karon adlawa','Red Goose','2026-12-15',NULL,'Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',6767.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"Red Goose\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-15\"}',NULL,'2026-12-15 01:06:46','2026-12-15 01:06:46'),('a37d30ed-3677-4cc9-8cff-a5e8c31f5671','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_red-goose_2026-12-18_CNOY.ticket','halin sa dec 18','Red Goose','2026-12-18',NULL,'Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',140.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"Red Goose\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-18\"}',NULL,'2026-12-18 08:01:10','2026-12-18 08:01:10'),('a37d3e53-1a20-4fc2-9d99-a1acf7cd0ab2','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_red-goose_2026-12-18_JBZX.ticket','sales','Red Goose','2026-12-18',NULL,'Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',100.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"Red Goose\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-18\"}',NULL,'2026-12-18 08:38:38','2026-12-18 08:38:38'),('SLS-1796191963177','a35c9106-2783-4bf0-af39-b48b16991774','SALES_RED_GOOSE_2026-12-02.daily','Red Goose Daily Sales (2026-12-02)','Red Goose','2026-12-02','Daily Sales recorded for Red Goose on 2026-12-02','Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',500.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,NULL,NULL,'{\"amount\": 500, \"entry_type\": \"daily_calendar\", \"description\": \"Daily Sales for Red Goose\", \"receipt_date\": \"2026-12-02\", \"establishment\": \"Red Goose\"}',NULL,'2026-12-02 06:12:43','2026-12-02 06:12:43'),('SLS-1796276301995','a35c9106-2783-4bf0-af39-b48b16991774','SALES_RED_GOOSE_2026-12-04.daily','Red Goose Daily Sales (2026-12-04)','Red Goose','2026-12-04','Daily Sales recorded for Red Goose on 2026-12-04','Sales','sales','Red Goose Sales 2026','red-goose-sales-2026','Red Goose','2026','DEC',1500000.00,'PHP',1.00,'day','Recorded','DAILY','1 KB',NULL,NULL,NULL,'{\"amount\": 1500000, \"entry_type\": \"daily_calendar\", \"description\": \"Daily Sales for Red Goose\", \"receipt_date\": \"2026-12-04\", \"establishment\": \"Red Goose\"}',NULL,'2026-12-03 05:38:23','2026-12-03 05:38:23');
/*!40000 ALTER TABLE `red_goose_sales_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `red_goose_voucher_receipts`
--

DROP TABLE IF EXISTS `red_goose_voucher_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `red_goose_voucher_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_red_goose_voucher_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_red_goose_voucher_receipts_rec_dt` (`receipt_date`),
  KEY `idx_red_goose_voucher_receipts_cat_id` (`category_id`),
  KEY `idx_red_goose_voucher_receipts_status` (`status`),
  KEY `idx_red_goose_voucher_receipts_created` (`created_at`),
  KEY `red_goose_voucher_receipts_user_id_index` (`user_id`),
  CONSTRAINT `red_goose_voucher_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `red_goose_voucher_receipts`
--

LOCK TABLES `red_goose_voucher_receipts` WRITE;
/*!40000 ALTER TABLE `red_goose_voucher_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `red_goose_voucher_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` VALUES ('00BIkjsxUiBHNqSR8jUATQ733wNXO2ixP9eOXqCs',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','YTozOntzOjY6Il90b2tlbiI7czo0MDoic1pLUFF2cVAzcXBNaGxlR1UwZFRnWmdBUFpwTzRHVFcxSWx3OGxLaCI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6NjQ6Imh0dHA6Ly9zdGVhbS1jYW5ub3QtdW5sdWNraWx5Lm5ncm9rLWZyZWUuZGV2L3NhbmN0dW0vY3NyZi1jb29raWUiO31zOjY6Il9mbGFzaCI7YToyOntzOjM6Im9sZCI7YTowOnt9czozOiJuZXciO2E6MDp7fX19',1797814623),('4Z62VB7pZIn8EehmU7PUEQyPAH8DQrlSY1PQxvbK',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','YTozOntzOjY6Il90b2tlbiI7czo0MDoiakFIZHBObEhScVE1TlFNS1pmRVFXOXkwWWd0SWpuNFY0NG81VlFheCI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6MzY6Imh0dHA6Ly9sb2NhbGhvc3Q6ODAwMC9hcGkvdjEvdGlja2V0cyI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=',1797814282),('gJuQIhzW1XtZ7YpETtsZ0uKrKwJiGaF7OLwbMts9',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','YTozOntzOjY6Il90b2tlbiI7czo0MDoiUVJVdnU0NzBlQ0hQOHVPQ2kzdFRBd0NHVHJTU01YUVMzSXJjUGZwUyI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6MzY6Imh0dHA6Ly9sb2NhbGhvc3Q6ODAwMC9hcGkvdjEvdGlja2V0cyI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=',1797814281),('HVJlp5RfFhxXZB9LkNBwKGjVSP6NplRYUvwyjIVN',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','YTozOntzOjY6Il90b2tlbiI7czo0MDoiZXdnaE5Wamx3MkxTTjllOWZRd1dEY3lBRGNYUTdTRG0xTGlzOHNNNiI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6NjQ6Imh0dHA6Ly9zdGVhbS1jYW5ub3QtdW5sdWNraWx5Lm5ncm9rLWZyZWUuZGV2L3NhbmN0dW0vY3NyZi1jb29raWUiO31zOjY6Il9mbGFzaCI7YToyOntzOjM6Im9sZCI7YTowOnt9czozOiJuZXciO2E6MDp7fX19',1797822653),('I8aA87CUEoGwPQ62IGkOhfsAS832JQNNsqqVf0BD',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','YTozOntzOjY6Il90b2tlbiI7czo0MDoiNlFYd3hKdkVpSW54SVhSWFdIcmU0MExBTW1ZWXN3MFhPMXloM3ZzdiI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6Njk6Imh0dHA6Ly9sb2NhbGhvc3Q6ODAwMC9hcGkvdjEvcmVjZWlwdHM/bGltaXQ9NTAwJnRhYmxlPWludmVudG9yeV9pdGVtcyI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=',1797814282),('mVXTgQhYCgQa479mK222jgkgJcdvGBry8ouRKs6w',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','YTozOntzOjY6Il90b2tlbiI7czo0MDoid0dNdWdMQU53c1ZCRlVIVFZ5cmp1SUc0dWNGRDBwdHJJM1I1cE00VSI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6Mzg6Imh0dHA6Ly9sb2NhbGhvc3Q6ODAwMC9hcGkvdjEvZW1wbG95ZWVzIjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==',1797814278),('NvUY1hZYADAJGL9qbG6l2V826qB22riUVJtEmWB1',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','YTozOntzOjY6Il90b2tlbiI7czo0MDoiVGZsY3V6aVF0dFpkaDZzMEZ0QXU0M2paUjM4cDJhT3o4Q3hvNENZOCI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6NjQ6Imh0dHA6Ly9zdGVhbS1jYW5ub3QtdW5sdWNraWx5Lm5ncm9rLWZyZWUuZGV2L3NhbmN0dW0vY3NyZi1jb29raWUiO31zOjY6Il9mbGFzaCI7YToyOntzOjM6Im9sZCI7YTowOnt9czozOiJuZXciO2E6MDp7fX19',1797822053),('nWOF4sLEkiyPeamgsqe1E5E16mCV0CsrQG7v9KCp',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','YTozOntzOjY6Il90b2tlbiI7czo0MDoid3A0WHhlcWRUc0pEanoyUkx4amExQmdZZUFUQXVnbEg1MlN4MTRrVSI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6Njk6Imh0dHA6Ly9sb2NhbGhvc3Q6ODAwMC9hcGkvdjEvcmVjZWlwdHM/bGltaXQ9NTAwJnRhYmxlPWludmVudG9yeV9pdGVtcyI7fXM6NjoiX2ZsYXNoIjthOjI6e3M6Mzoib2xkIjthOjA6e31zOjM6Im5ldyI7YTowOnt9fX0=',1797814281),('pUHoPZwvQ2KZw169e9t4luwsRInOSMsPN0I68e7I',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36 Edg/159.0.0.0','YTozOntzOjY6Il90b2tlbiI7czo0MDoiZUtxZDZRTE8wRWRPOGFRUHlYTlo2R3lqNGFUREI1TGhTRklXZkpTcSI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6NDE6Imh0dHA6Ly9sb2NhbGhvc3Q6ODAwMC9zYW5jdHVtL2NzcmYtY29va2llIjt9czo2OiJfZmxhc2giO2E6Mjp7czozOiJvbGQiO2E6MDp7fXM6MzoibmV3IjthOjA6e319fQ==',1797823422),('wSB8g15cFRqv9Ei1VFtI0l1cmgmi9iPyGCLlp3dK',NULL,'127.0.0.1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36','YTozOntzOjY6Il90b2tlbiI7czo0MDoiUXJjdGtheEE4QUNEWDFMVzhxQnlWOVp1YjhIMU9TcUtrQ3ZEaDVRaiI7czo5OiJfcHJldmlvdXMiO2E6MTp7czozOiJ1cmwiO3M6NjQ6Imh0dHA6Ly9zdGVhbS1jYW5ub3QtdW5sdWNraWx5Lm5ncm9rLWZyZWUuZGV2L3NhbmN0dW0vY3NyZi1jb29raWUiO31zOjY6Il9mbGFzaCI7YToyOntzOjM6Im9sZCI7YTowOnt9czozOiJuZXciO2E6MDp7fX19',1797814288);
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stc_consumables_receipts`
--

DROP TABLE IF EXISTS `stc_consumables_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stc_consumables_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_stc_consumables_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_stc_consumables_receipts_rec_dt` (`receipt_date`),
  KEY `idx_stc_consumables_receipts_cat_id` (`category_id`),
  KEY `idx_stc_consumables_receipts_status` (`status`),
  KEY `idx_stc_consumables_receipts_created` (`created_at`),
  KEY `stc_consumables_receipts_user_id_index` (`user_id`),
  CONSTRAINT `stc_consumables_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stc_consumables_receipts`
--

LOCK TABLES `stc_consumables_receipts` WRITE;
/*!40000 ALTER TABLE `stc_consumables_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `stc_consumables_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stc_expense_receipts`
--

DROP TABLE IF EXISTS `stc_expense_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stc_expense_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_stc_expense_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_stc_expense_receipts_rec_dt` (`receipt_date`),
  KEY `idx_stc_expense_receipts_cat_id` (`category_id`),
  KEY `idx_stc_expense_receipts_status` (`status`),
  KEY `idx_stc_expense_receipts_created` (`created_at`),
  KEY `stc_expense_receipts_user_id_index` (`user_id`),
  CONSTRAINT `stc_expense_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stc_expense_receipts`
--

LOCK TABLES `stc_expense_receipts` WRITE;
/*!40000 ALTER TABLE `stc_expense_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `stc_expense_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stc_income_receipts`
--

DROP TABLE IF EXISTS `stc_income_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stc_income_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_stc_income_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_stc_income_receipts_rec_dt` (`receipt_date`),
  KEY `idx_stc_income_receipts_cat_id` (`category_id`),
  KEY `idx_stc_income_receipts_status` (`status`),
  KEY `idx_stc_income_receipts_created` (`created_at`),
  KEY `stc_income_receipts_user_id_index` (`user_id`),
  CONSTRAINT `stc_income_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stc_income_receipts`
--

LOCK TABLES `stc_income_receipts` WRITE;
/*!40000 ALTER TABLE `stc_income_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `stc_income_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stc_insurance_receipts`
--

DROP TABLE IF EXISTS `stc_insurance_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stc_insurance_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_stc_insurance_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_stc_insurance_receipts_rec_dt` (`receipt_date`),
  KEY `idx_stc_insurance_receipts_cat_id` (`category_id`),
  KEY `idx_stc_insurance_receipts_status` (`status`),
  KEY `idx_stc_insurance_receipts_created` (`created_at`),
  KEY `stc_insurance_receipts_user_id_index` (`user_id`),
  CONSTRAINT `stc_insurance_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stc_insurance_receipts`
--

LOCK TABLES `stc_insurance_receipts` WRITE;
/*!40000 ALTER TABLE `stc_insurance_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `stc_insurance_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stc_sales_receipts`
--

DROP TABLE IF EXISTS `stc_sales_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stc_sales_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_stc_sales_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_stc_sales_receipts_rec_dt` (`receipt_date`),
  KEY `idx_stc_sales_receipts_cat_id` (`category_id`),
  KEY `idx_stc_sales_receipts_status` (`status`),
  KEY `idx_stc_sales_receipts_created` (`created_at`),
  KEY `stc_sales_receipts_user_id_index` (`user_id`),
  CONSTRAINT `stc_sales_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stc_sales_receipts`
--

LOCK TABLES `stc_sales_receipts` WRITE;
/*!40000 ALTER TABLE `stc_sales_receipts` DISABLE KEYS */;
INSERT INTO `stc_sales_receipts` VALUES ('a3769d1c-0716-4506-a7a9-a90958ec705a','88dca14b-8bf4-48a1-9028-0479a3f8671b','SAL_stc_2026-12-15_QLJF.ticket','first incom sa stc','STC','2026-12-15',NULL,'Sales','sales','STC Sales 2026','stc-sales-2026','STC','2026','DEC',100.00,'PHP',1.00,'day','Active','TICKET','1 KB',NULL,NULL,'[\"Sales\", \"STC\", \"Ticket-Verified\"]','{\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-15\"}',NULL,'2026-12-15 01:32:53','2026-12-15 01:32:53');
/*!40000 ALTER TABLE `stc_sales_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stc_voucher_receipts`
--

DROP TABLE IF EXISTS `stc_voucher_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stc_voucher_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'day',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DAILY',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_stc_voucher_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_stc_voucher_receipts_rec_dt` (`receipt_date`),
  KEY `idx_stc_voucher_receipts_cat_id` (`category_id`),
  KEY `idx_stc_voucher_receipts_status` (`status`),
  KEY `idx_stc_voucher_receipts_created` (`created_at`),
  KEY `stc_voucher_receipts_user_id_index` (`user_id`),
  CONSTRAINT `stc_voucher_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stc_voucher_receipts`
--

LOCK TABLES `stc_voucher_receipts` WRITE;
/*!40000 ALTER TABLE `stc_voucher_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `stc_voucher_receipts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tickets`
--

DROP TABLE IF EXISTS `tickets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tickets` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ticket_number` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_by` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reviewed_by` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `branch` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ticket_type` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `target_table` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` json NOT NULL,
  `manager_notes` text COLLATE utf8mb4_unicode_ci,
  `admin_notes` text COLLATE utf8mb4_unicode_ci,
  `stored_receipt_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `confirmation_message` text COLLATE utf8mb4_unicode_ci,
  `confirmation_read_at` timestamp NULL DEFAULT NULL,
  `verified_at` timestamp NULL DEFAULT NULL,
  `closed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `tickets_ticket_number_unique` (`ticket_number`),
  KEY `idx_tickets_branch_status` (`branch`,`status`),
  KEY `idx_tickets_creator_status` (`created_by`,`status`),
  KEY `tickets_created_by_index` (`created_by`),
  KEY `tickets_reviewed_by_index` (`reviewed_by`),
  KEY `tickets_branch_index` (`branch`),
  KEY `tickets_ticket_type_index` (`ticket_type`),
  KEY `tickets_status_index` (`status`),
  CONSTRAINT `tickets_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `tickets_reviewed_by_foreign` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tickets`
--

LOCK TABLES `tickets` WRITE;
/*!40000 ALTER TABLE `tickets` DISABLE KEYS */;
INSERT INTO `tickets` VALUES ('a36ea03b-eb12-4152-86f6-91331c1b17bc','TKT-20261211-7TZUO','a36e9fb4-82cc-4316-ba13-5774b9bfc4d9','88dca14b-8bf4-48a1-9028-0479a3f8671b','Red Goose','sales','red_goose_sales_receipts','closed','Red Goose Daily Sales (2026-12-11)','{\"tags\": [\"Sales\", \"Red Goose\", \"Ticket-Verified\"], \"unit\": \"day\", \"year\": \"2026\", \"month\": \"DEC\", \"notes\": \"ticket testing\", \"title\": \"Red Goose Daily Sales (2026-12-11)\", \"amount\": 420, \"entity\": \"Red Goose\", \"status\": \"Active\", \"category\": \"Sales\", \"currency\": \"PHP\", \"quantity\": 1, \"file_name\": \"SAL_red-goose_2026-12-11_SZJP.ticket\", \"file_path\": null, \"file_size\": \"1 KB\", \"category_id\": \"sales\", \"description\": \"ticket testing\", \"file_format\": \"TICKET\", \"preview_data\": {\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-11\"}, \"receipt_date\": \"2026-12-11\", \"sub_category\": \"Red Goose Sales 2026\", \"establishment\": \"Red Goose\", \"sub_category_id\": \"red-goose-sales-2026\"}','ticket testing',NULL,'a36ea076-11ec-457d-8f3e-dc0de270e5c3','Ticket TKT-20261211-7TZUO (Sales for Red Goose) has been verified, approved, and stored in the database.','2026-12-11 02:33:00','2026-12-11 02:15:38','2026-12-11 02:15:38','2026-12-11 02:15:00','2026-12-11 02:33:00'),('a36ea26e-717e-4892-b0d0-26a42cea2ee0','TKT-20261211-RUIY5','a36e9fb4-82cc-4316-ba13-5774b9bfc4d9','88dca14b-8bf4-48a1-9028-0479a3f8671b','Red Goose','sales','red_goose_sales_receipts','closed','halin','{\"tags\": [\"Sales\", \"Red Goose\", \"Ticket-Verified\"], \"unit\": \"day\", \"year\": \"2026\", \"month\": \"DEC\", \"notes\": \"esmeringhoy\", \"title\": \"halin\", \"amount\": 69, \"entity\": \"Red Goose\", \"status\": \"Active\", \"category\": \"Sales\", \"currency\": \"PHP\", \"quantity\": 1, \"file_name\": \"SAL_red-goose_2026-12-11_UJEN.ticket\", \"file_path\": null, \"file_size\": \"1 KB\", \"category_id\": \"sales\", \"description\": \"esmeringhoy\", \"file_format\": \"TICKET\", \"preview_data\": {\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-11\"}, \"receipt_date\": \"2026-12-11\", \"sub_category\": \"Red Goose Sales 2026\", \"establishment\": \"redgoose\", \"sub_category_id\": \"red-goose-sales-2026\"}',NULL,'di na mao ayg pangurakot',NULL,'Ticket TKT-20261211-RUIY5 (Sales for Red Goose) was reviewed and declined. No data was stored. Admin note: di na mao ayg pangurakot','2026-12-11 02:33:02','2026-12-11 02:21:49','2026-12-11 02:21:53','2026-12-11 02:21:08','2026-12-11 02:33:02'),('a36ea563-e0e9-4979-91c0-e6b5bd9d7622','TKT-20261211-X8J1Q','a36e9fb4-82cc-4316-ba13-5774b9bfc4d9','88dca14b-8bf4-48a1-9028-0479a3f8671b','Red Goose','sales','red_goose_sales_receipts','closed','sksksks','{\"tags\": [\"Sales\", \"Red Goose\", \"Ticket-Verified\"], \"unit\": \"day\", \"year\": \"2026\", \"month\": \"DEC\", \"notes\": null, \"title\": \"sksksks\", \"amount\": 10, \"entity\": \"Red Goose\", \"status\": \"Active\", \"category\": \"Sales\", \"currency\": \"PHP\", \"quantity\": 1, \"file_name\": \"SAL_red-goose_2026-12-11_LF8G.ticket\", \"file_path\": null, \"file_size\": \"1 KB\", \"category_id\": \"sales\", \"description\": null, \"file_format\": \"TICKET\", \"preview_data\": {\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-11\"}, \"receipt_date\": \"2026-12-11\", \"sub_category\": \"Red Goose Sales 2026\", \"establishment\": \"Red Goose\", \"sub_category_id\": \"red-goose-sales-2026\"}',NULL,NULL,'a36ea5a2-2f8a-49f1-8366-e0bba55f2249','Ticket TKT-20261211-X8J1Q (Sales for Red Goose) has been verified, approved, and stored in the database.','2026-12-11 02:32:59','2026-12-11 02:30:06','2026-12-11 02:30:09','2026-12-11 02:29:25','2026-12-11 02:32:59'),('a36ea80c-862e-45d3-8084-3da05390b851','TKT-20261211-RRP9U','a36e9fb4-82cc-4316-ba13-5774b9bfc4d9','88dca14b-8bf4-48a1-9028-0479a3f8671b','Red Goose','sales','red_goose_sales_receipts','closed','ez','{\"tags\": [\"Sales\", \"Red Goose\", \"Ticket-Verified\"], \"unit\": \"day\", \"year\": \"2026\", \"month\": \"DEC\", \"notes\": null, \"title\": \"ez\", \"amount\": 123, \"entity\": \"Red Goose\", \"status\": \"Active\", \"category\": \"Sales\", \"currency\": \"PHP\", \"quantity\": 1, \"file_name\": \"SAL_red-goose_2026-12-11_DHJQ.ticket\", \"file_path\": null, \"file_size\": \"1 KB\", \"category_id\": \"sales\", \"description\": null, \"file_format\": \"TICKET\", \"preview_data\": {\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-11\"}, \"receipt_date\": \"2026-12-11\", \"sub_category\": \"Red Goose Sales 2026\", \"establishment\": \"Red Goose\", \"sub_category_id\": \"red-goose-sales-2026\"}',NULL,NULL,'a36ea82c-9dba-4c9c-b93e-0c3e6d9a3af7','Ticket TKT-20261211-RRP9U (Sales for Red Goose) has been verified, approved, and stored in the database.','2026-12-11 02:42:50','2026-12-11 02:37:12','2026-12-11 02:37:12','2026-12-11 02:36:51','2026-12-11 02:42:50'),('a36ee5e6-567f-4bc0-905b-e6552baa0483','TKT-20261211-HBXKB','a36e9fb4-82cc-4316-ba13-5774b9bfc4d9','88dca14b-8bf4-48a1-9028-0479a3f8671b','Red Goose','sales','red_goose_sales_receipts','closed','tzy','{\"tags\": [\"Sales\", \"Red Goose\", \"Ticket-Verified\"], \"unit\": \"day\", \"year\": \"2026\", \"month\": \"DEC\", \"notes\": \"kwarta ni karon\", \"title\": \"tzy\", \"amount\": 120, \"entity\": \"Red Goose\", \"status\": \"Active\", \"category\": \"Sales\", \"currency\": \"PHP\", \"quantity\": 1, \"file_name\": \"SAL_red-goose_2026-12-11_XORN.ticket\", \"file_path\": null, \"file_size\": \"1 KB\", \"category_id\": \"sales\", \"description\": \"kwarta ni karon\", \"file_format\": \"TICKET\", \"preview_data\": {\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-11\"}, \"receipt_date\": \"2026-12-11\", \"sub_category\": \"Red Goose Sales 2026\", \"establishment\": \"Red Goose\", \"sub_category_id\": \"red-goose-sales-2026\"}',NULL,NULL,'a36ee610-b971-4794-b30d-2e6d305b67c5','Ticket TKT-20261211-HBXKB (Sales for Red Goose) has been verified, approved, and stored in the database.','2026-12-11 05:30:25','2026-12-11 05:30:15','2026-12-11 05:30:15','2026-12-11 05:29:48','2026-12-11 05:30:25'),('a3769225-cec7-482e-b495-1f3489f730ef','TKT-20261215-R7NXI','a36e9fb4-82cc-4316-ba13-5774b9bfc4d9','88dca14b-8bf4-48a1-9028-0479a3f8671b','Red Goose','sales','red_goose_sales_receipts','closed','halin karon adlawa','{\"tags\": [\"Sales\", \"Red Goose\", \"Ticket-Verified\"], \"unit\": \"day\", \"year\": \"2026\", \"month\": \"DEC\", \"notes\": null, \"title\": \"halin karon adlawa\", \"amount\": 6767, \"entity\": \"Red Goose\", \"status\": \"Active\", \"category\": \"Sales\", \"currency\": \"PHP\", \"quantity\": 1, \"file_name\": \"SAL_red-goose_2026-12-15_0UG0.ticket\", \"file_path\": null, \"file_size\": \"1 KB\", \"category_id\": \"sales\", \"description\": null, \"file_format\": \"TICKET\", \"preview_data\": {\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-15\"}, \"receipt_date\": \"2026-12-15\", \"sub_category\": \"Red Goose Sales 2026\", \"establishment\": \"Red Goose\", \"sub_category_id\": \"red-goose-sales-2026\"}',NULL,NULL,'a37693c5-a57f-45f9-860a-db7ae01db440','Ticket TKT-20261215-R7NXI (Sales for Red Goose) has been verified, approved, and stored in the database.',NULL,'2026-12-15 01:06:46','2026-12-15 01:06:46','2026-12-15 01:02:14','2026-12-15 01:06:46'),('a37693a4-550c-4222-ba3b-8fe6db7360f7','TKT-20261215-WUSPT','a36c942b-182e-4239-8407-54adb7c41679','88dca14b-8bf4-48a1-9028-0479a3f8671b','PETC','sales','petc_sales_receipts','closed','halin sa petc','{\"tags\": [\"Sales\", \"PETC\", \"Ticket-Verified\"], \"unit\": \"day\", \"year\": \"2026\", \"month\": \"DEC\", \"notes\": null, \"title\": \"halin sa petc\", \"amount\": 420, \"entity\": \"PETC\", \"status\": \"Active\", \"category\": \"Sales\", \"currency\": \"PHP\", \"quantity\": 1, \"file_name\": \"SAL_petc_2026-12-15_SNNF.ticket\", \"file_path\": null, \"file_size\": \"1 KB\", \"category_id\": \"sales\", \"description\": null, \"file_format\": \"TICKET\", \"preview_data\": {\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-15\"}, \"receipt_date\": \"2026-12-15\", \"sub_category\": \"PETC Sales 2026\", \"establishment\": \"PETC\", \"sub_category_id\": \"petc-sales-2026\"}',NULL,NULL,'a37693c2-b9e9-4afa-a951-3ec04f12fdbe','Ticket TKT-20261215-WUSPT (Sales for PETC) has been verified, approved, and stored in the database.','2026-12-15 01:07:48','2026-12-15 01:06:44','2026-12-15 01:06:44','2026-12-15 01:06:24','2026-12-15 01:07:48'),('a37698f2-ca6e-4103-a7ac-320885c20f23','TKT-20261215-WREUF','a37698b0-14ca-4288-955c-f65a60a131f1','88dca14b-8bf4-48a1-9028-0479a3f8671b','STC','sales','stc_sales_receipts','closed','first incom sa stc','{\"tags\": [\"Sales\", \"STC\", \"Ticket-Verified\"], \"unit\": \"day\", \"year\": \"2026\", \"month\": \"DEC\", \"notes\": null, \"title\": \"first incom sa stc\", \"amount\": 100, \"entity\": \"STC\", \"status\": \"Active\", \"category\": \"Sales\", \"currency\": \"PHP\", \"quantity\": 1, \"file_name\": \"SAL_stc_2026-12-15_QLJF.ticket\", \"file_path\": null, \"file_size\": \"1 KB\", \"category_id\": \"sales\", \"description\": null, \"file_format\": \"TICKET\", \"preview_data\": {\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-15\"}, \"receipt_date\": \"2026-12-15\", \"sub_category\": \"STC Sales 2026\", \"establishment\": \"STC\", \"sub_category_id\": \"stc-sales-2026\"}',NULL,NULL,'a3769d1c-0716-4506-a7a9-a90958ec705a','Ticket TKT-20261215-WREUF (Sales for STC) has been verified, approved, and stored in the database.','2026-12-15 01:36:15','2026-12-15 01:32:53','2026-12-15 01:32:53','2026-12-15 01:21:15','2026-12-15 01:36:15'),('a3789fee-943f-4a29-8715-7c860e0627af','TKT-20261216-STTN6','a36c942b-182e-4239-8407-54adb7c41679','88dca14b-8bf4-48a1-9028-0479a3f8671b','PETC','sales','petc_sales_receipts','closed','halin ni karon adlawa','{\"tags\": [\"Sales\", \"PETC\", \"Ticket-Verified\"], \"unit\": \"day\", \"year\": \"2026\", \"month\": \"DEC\", \"notes\": null, \"title\": \"halin ni karon adlawa\", \"amount\": 150, \"entity\": \"PETC\", \"status\": \"Active\", \"category\": \"Sales\", \"currency\": \"PHP\", \"quantity\": 1, \"file_name\": \"SAL_petc_2026-12-16_EAFD.ticket\", \"file_path\": null, \"file_size\": \"1 KB\", \"category_id\": \"sales\", \"description\": null, \"file_format\": \"TICKET\", \"preview_data\": {\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-16\"}, \"receipt_date\": \"2026-12-16\", \"sub_category\": \"PETC Sales 2026\", \"establishment\": \"PETC\", \"sub_category_id\": \"petc-sales-2026\"}',NULL,NULL,'a378a00a-1d2c-4ae1-8569-c59dedc44425','Sales for PETC approved and saved.','2026-12-16 01:32:55','2026-12-16 01:32:44','2026-12-16 01:32:44','2026-12-16 01:32:26','2026-12-16 01:32:55'),('a37d30dc-329b-440c-b458-bbb2ecaec384','TKT-20261218-XRU0G','a35c9106-2783-4bf0-af39-b48b16991774','88dca14b-8bf4-48a1-9028-0479a3f8671b','Red Goose','sales','red_goose_sales_receipts','closed','halin sa dec 18','{\"tags\": [\"Sales\", \"Red Goose\", \"Ticket-Verified\"], \"unit\": \"day\", \"year\": \"2026\", \"month\": \"DEC\", \"notes\": null, \"title\": \"halin sa dec 18\", \"amount\": 140, \"entity\": \"Red Goose\", \"status\": \"Active\", \"category\": \"Sales\", \"currency\": \"PHP\", \"quantity\": 1, \"file_name\": \"SAL_red-goose_2026-12-18_CNOY.ticket\", \"file_path\": null, \"file_size\": \"1 KB\", \"category_id\": \"sales\", \"description\": null, \"file_format\": \"TICKET\", \"preview_data\": {\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-18\"}, \"receipt_date\": \"2026-12-18\", \"sub_category\": \"Red Goose Sales 2026\", \"establishment\": \"Red Goose\", \"sub_category_id\": \"red-goose-sales-2026\"}',NULL,NULL,'a37d30ed-3677-4cc9-8cff-a5e8c31f5671','Sales for Red Goose approved and saved.','2026-12-18 08:01:16','2026-12-18 08:01:10','2026-12-18 08:01:10','2026-12-18 08:01:00','2026-12-18 08:01:16'),('a37d3e45-1b0c-4ff9-a76c-7f8e004a9f2b','TKT-20261218-NC5KQ','a35c9106-2783-4bf0-af39-b48b16991774','88dca14b-8bf4-48a1-9028-0479a3f8671b','Red Goose','sales','red_goose_sales_receipts','closed','sales','{\"tags\": [\"Sales\", \"Red Goose\", \"Ticket-Verified\"], \"unit\": \"day\", \"year\": \"2026\", \"month\": \"DEC\", \"notes\": null, \"title\": \"sales\", \"amount\": 100, \"entity\": \"Red Goose\", \"status\": \"Active\", \"category\": \"Sales\", \"currency\": \"PHP\", \"quantity\": 1, \"file_name\": \"SAL_red-goose_2026-12-18_JBZX.ticket\", \"file_path\": null, \"file_size\": \"1 KB\", \"category_id\": \"sales\", \"description\": null, \"file_format\": \"TICKET\", \"preview_data\": {\"source\": \"manager_ticket\", \"receipt_date\": \"2026-12-18\"}, \"receipt_date\": \"2026-12-18\", \"sub_category\": \"Red Goose Sales 2026\", \"establishment\": \"Red Goose\", \"sub_category_id\": \"red-goose-sales-2026\"}',NULL,NULL,'a37d3e53-1a20-4fc2-9d99-a1acf7cd0ab2','Sales for Red Goose approved and saved.',NULL,'2026-12-18 08:38:38','2026-12-18 08:38:38','2026-12-18 08:38:29','2026-12-18 08:38:38');
/*!40000 ALTER TABLE `tickets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('admin','employee') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'employee',
  `position` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `branch` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `department` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  KEY `idx_users_role_branch` (`role`,`branch`),
  KEY `idx_users_role_name` (`role`,`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('88dca14b-8bf4-48a1-9028-0479a3f8671b','Necolie James Canales','necoliejamescanales@gmail.com',NULL,'$2y$12$pPV4fmHh/ETFq9Gw3D4sv.vWQZCy3p4iba1Wxnysb0PvqowBRa6xq','admin',NULL,'All','Administration',1,NULL,'2026-12-02 01:16:35','2026-12-02 01:16:35'),('a35c9106-2783-4bf0-af39-b48b16991774','redgoose','redgoose@gmail.com',NULL,'$2y$12$xwq/lYJvt7gziRUBQY1M3OzQRJ2Uaxy5Nf/0kr0tHzXBU2ObSGRHe','employee','Manager','Red Goose','Red Goose',1,NULL,'2026-12-02 02:47:34','2026-12-17 07:11:33'),('a35c9f14-630d-4cc3-9da5-3e25642bc468','knoah mari','knoahmari@gmail.com',NULL,'$2y$12$1q6eLPtGhw8MLEz.qFIoVOFjjOOL5HytpaDu5coaUsQxhpi.ZZV/6','employee','Manager','Knoah Mari','Knoah Mari',1,NULL,'2026-12-02 03:26:52','2026-12-17 07:11:24'),('a36c942b-182e-4239-8407-54adb7c41679','petc','petc@gmail.com',NULL,'$2y$12$C7OlNZWBavyi6RmxzR0efeqiKAs6DY574.GHQnKK5wO7eZCJFngvW','employee','Manager','PETC','PETC',1,NULL,'2026-12-10 01:49:36','2026-12-15 01:05:46'),('a36e9fb4-82cc-4316-ba13-5774b9bfc4d9','test','test@gmail.com',NULL,'$2y$12$gW674joxvaTETr88cVUMs.kWlXT7phTPHwAL5QTGuwfLiA/Z25liW','employee','Manager','Red Goose','Red Goose',1,NULL,'2026-12-11 02:13:31','2026-12-11 02:13:31'),('a37698b0-14ca-4288-955c-f65a60a131f1','stc','stc@gmail.com',NULL,'$2y$12$6YvtzunLC2KC/gk2I72M3eUssoY.yIDL4DH2joiRuaufL6TLQwlk.','employee','Manager','STC','STC',1,NULL,'2026-12-15 01:20:31','2026-12-15 01:20:31');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `voucher_receipts`
--

DROP TABLE IF EXISTS `voucher_receipts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `voucher_receipts` (
  `id` char(36) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `establishment` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `receipt_date` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sub_category_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `year` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PHP',
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `unit` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'receipt',
  `status` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  `file_format` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'JPG',
  `file_size` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0 KB',
  `file_path` longtext COLLATE utf8mb4_unicode_ci,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `tags` json DEFAULT NULL,
  `preview_data` json DEFAULT NULL,
  `scanned_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_voucher_receipts_ent_yr` (`entity`,`year`),
  KEY `idx_voucher_receipts_rec_dt` (`receipt_date`),
  KEY `idx_voucher_receipts_cat_id` (`category_id`),
  KEY `idx_voucher_receipts_status` (`status`),
  KEY `idx_voucher_receipts_created` (`created_at`),
  KEY `voucher_receipts_user_id_index` (`user_id`),
  CONSTRAINT `voucher_receipts_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `voucher_receipts`
--

LOCK TABLES `voucher_receipts` WRITE;
/*!40000 ALTER TABLE `voucher_receipts` DISABLE KEYS */;
/*!40000 ALTER TABLE `voucher_receipts` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-21 15:34:50
