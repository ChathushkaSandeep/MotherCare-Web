-- MySQL dump 10.13  Distrib 8.3.0, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: mothercare_db
-- ------------------------------------------------------
-- Server version	8.3.0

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
-- Table structure for table `admin`
--

DROP TABLE IF EXISTS `admin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin` (
  `admin_id` int NOT NULL AUTO_INCREMENT,
  `created_at` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`admin_id`),
  UNIQUE KEY `UK_c0r9atamxvbhjjvy5j8da1kam` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin`
--

LOCK TABLES `admin` WRITE;
/*!40000 ALTER TABLE `admin` DISABLE KEYS */;
INSERT INTO `admin` VALUES (1,'2026-10-01 11:47:40','admin@mothercare.lk','Dr. Nimal Wickramasinghe (Admin)','$2a$10$MzhNBPdNG59xu/WYuCNHKehUBiCVn0JvOD56MtnaK3oozzR4y2H6y','0771234567');
/*!40000 ALTER TABLE `admin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `appointment`
--

DROP TABLE IF EXISTS `appointment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `appointment` (
  `appointment_id` int NOT NULL AUTO_INCREMENT,
  `appointment_date` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `appointment_time` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `doctor_id` int NOT NULL,
  `mother_id` int NOT NULL,
  `reason` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`appointment_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `appointment`
--

LOCK TABLES `appointment` WRITE;
/*!40000 ALTER TABLE `appointment` DISABLE KEYS */;
INSERT INTO `appointment` VALUES (1,'2026-10-01','09:30 AM',1,1,'Routine 24-week ultrasound & anatomy review','Completed'),(2,'2026-10-01','11:00 AM',1,2,'High BP follow-up & Doppler scan','Pending'),(3,'2026-10-02','02:00 PM',2,3,'First trimester anomaly screening & blood test','Confirmed'),(4,'2026-09-29','10:00 AM',1,4,'36-week pre-delivery consultation & fetal monitoring','Completed'),(5,'2026-10-05','04:00 PM',2,1,'Nutritional & gestational guidance consultation','Pending');
/*!40000 ALTER TABLE `appointment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `article`
--

DROP TABLE IF EXISTS `article`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `article` (
  `article_id` int NOT NULL AUTO_INCREMENT,
  `admin_id` int NOT NULL,
  `content` text COLLATE utf8mb4_unicode_ci,
  `created_at` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `image_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`article_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `article`
--

LOCK TABLES `article` WRITE;
/*!40000 ALTER TABLE `article` DISABLE KEYS */;
INSERT INTO `article` VALUES (1,1,'The second trimester is often called the golden period of pregnancy. Morning sickness usually diminishes, and your appetite returns. During this stage, your baby\'s bones, brain, and muscles develop rapidly. Key nutrients needed include Iron (to support the 50% increase in maternal blood volume), Calcium, Vitamin D, and Omega-3 fatty acids. Drink at least 2.5 to 3 liters of water daily to maintain optimal amniotic fluid levels.','2026-10-01 11:47:40','https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=500','Essential Nutrition and Hydration During the Second Trimester'),(2,1,'While many aches and sensations are normal throughout pregnancy, certain symptoms warrant immediate medical evaluation. Contact your healthcare provider right away if you experience: sudden swelling of the face, hands, or feet; severe persistent headaches; vision disturbances such as flashing lights or spots; severe upper abdominal pain; fluid leakage or bleeding; or a noticeable decrease in baby movements after 28 weeks.','2026-10-01 11:47:40','https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=500','Recognizing the Warning Signs: When to Call Your Doctor Immediately'),(3,1,'Staying physically active during pregnancy reduces lower back pain, eases labor, improves mood, and lowers the risk of gestational diabetes and pre-eclampsia. Recommended activities include brisk walking, prenatal swimming, gentle stationary cycling, and tailored prenatal yoga. Always warm up, avoid strenuous abdominal crunches and lying flat on your back after 20 weeks.','2026-10-01 11:47:40','https://images.unsplash.com/photo-1518611012118-696072aa579a?w=500','Safe Exercises and Gentle Pelvic Floor Routines for Expectant Mothers');
/*!40000 ALTER TABLE `article` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `baby_growth`
--

DROP TABLE IF EXISTS `baby_growth`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `baby_growth` (
  `growth_id` int NOT NULL AUTO_INCREMENT,
  `length` double DEFAULT NULL,
  `notes` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `pregnancy_id` int NOT NULL,
  `week` int DEFAULT NULL,
  `weight` double DEFAULT NULL,
  PRIMARY KEY (`growth_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `baby_growth`
--

LOCK TABLES `baby_growth` WRITE;
/*!40000 ALTER TABLE `baby_growth` DISABLE KEYS */;
INSERT INTO `baby_growth` VALUES (1,11.6,'Normal growth trajectory.',1,16,146),(2,25.6,'Anatomy scan confirmed all organs normal.',1,20,300),(3,30,'Healthy baby weight and movement.',1,24,600),(4,30.2,'Growth steady.',2,24,610),(5,37.6,'Good amniotic volume.',2,28,1005),(6,42.4,'Baby head positioned downward (cephalic).',2,32,1700);
/*!40000 ALTER TABLE `baby_growth` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `diagnosis`
--

DROP TABLE IF EXISTS `diagnosis`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `diagnosis` (
  `diagnosis_id` int NOT NULL AUTO_INCREMENT,
  `appointment_id` int NOT NULL,
  `diagnosis` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `diagnosis_date` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `doctor_id` int NOT NULL,
  `notes` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`diagnosis_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `diagnosis`
--

LOCK TABLES `diagnosis` WRITE;
/*!40000 ALTER TABLE `diagnosis` DISABLE KEYS */;
INSERT INTO `diagnosis` VALUES (1,4,'Gestational hypertension with mild ankle edema. Fetal heart rate stable at 144 bpm. Amniotic fluid index normal.','2026-09-29',1,'Patient instructed to maintain daily BP log, reduce sodium intake, and elevate legs when resting. Follow up in 7 days.'),(2,1,'Normal pregnancy progression. Mild iron deficiency anemia suspected.','2026-10-01',1,'Recommended daily prenatal iron & calcium supplements. Schedule follow-up scan in 4 weeks.');
/*!40000 ALTER TABLE `diagnosis` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `doctor`
--

DROP TABLE IF EXISTS `doctor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `doctor` (
  `doctor_id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `specialization` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  PRIMARY KEY (`doctor_id`),
  UNIQUE KEY `UK_jdtgexk368pq6d2yb3neec59d` (`email`),
  UNIQUE KEY `UK_3q0j5r6i4e9k3afhypo6uljph` (`user_id`),
  CONSTRAINT `FK9roto9ydtnjfkixvexq5vxyl5` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `doctor`
--

LOCK TABLES `doctor` WRITE;
/*!40000 ALTER TABLE `doctor` DISABLE KEYS */;
INSERT INTO `doctor` VALUES (1,'doctor@mothercare.lk','Dr. Anoma Wijesinghe','$2a$10$rMQCljXCs65on.gWc8T9w.nzHqwczK.qFaihjMbli6Iv016/eE6.K','0772345678','Senior Consultant Obstetrician & Gynecologist',2),(2,'doctor2@mothercare.lk','Dr. Kanishka Jayawardena','$2a$10$rMQCljXCs65on.gWc8T9w.nzHqwczK.qFaihjMbli6Iv016/eE6.K','0773456789','Maternal-Fetal Medicine Specialist',3);
/*!40000 ALTER TABLE `doctor` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exercise_plan`
--

DROP TABLE IF EXISTS `exercise_plan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `exercise_plan` (
  `exercise_id` int NOT NULL AUTO_INCREMENT,
  `admin_id` int NOT NULL,
  `created_at` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `image_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`exercise_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exercise_plan`
--

LOCK TABLES `exercise_plan` WRITE;
/*!40000 ALTER TABLE `exercise_plan` DISABLE KEYS */;
INSERT INTO `exercise_plan` VALUES (1,1,'2026-10-01 11:47:40','Tighten the muscles you use to stop urination for 5 seconds, relax for 5 seconds. Repeat 10-15 times, 3 sessions daily. Helps prevent incontinence and prepares the birth canal.','https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400','Gentle Pelvic Floor Strengthening (Kegels)'),(2,1,'2026-10-01 11:47:40','Gentle cat-cow stretches, butterfly pose, and deep diaphragmatic breathing. Helps relieve lower back compression and calm the nervous system.','https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400','Second Trimester Prenatal Yoga & Breathing');
/*!40000 ALTER TABLE `exercise_plan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `feedback`
--

DROP TABLE IF EXISTS `feedback`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `feedback` (
  `feedback_id` int NOT NULL AUTO_INCREMENT,
  `created_at` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `message` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mother_id` int NOT NULL,
  `rating` int DEFAULT NULL,
  PRIMARY KEY (`feedback_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `feedback`
--

LOCK TABLES `feedback` WRITE;
/*!40000 ALTER TABLE `feedback` DISABLE KEYS */;
INSERT INTO `feedback` VALUES (1,'2026-10-01 11:47:40','Dr. Anoma and midwife Nirmala have been absolute lifesavers throughout my second trimester! Highly recommend MotherCarePlus.',1,5),(2,'2026-10-01 11:47:40','The instant alerts for my high risk blood pressure monitoring gave me peace of mind. Excellent hospital team.',2,5),(3,'2026-10-01 11:47:40','Very clear consultation notes and easy to track test reports.',3,4);
/*!40000 ALTER TABLE `feedback` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `health_record`
--

DROP TABLE IF EXISTS `health_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `health_record` (
  `health_id` int NOT NULL AUTO_INCREMENT,
  `blood_pressure` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `blood_sugar` double DEFAULT NULL,
  `notes` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `pregnancy_id` int NOT NULL,
  `record_date` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `water_intake` double DEFAULT NULL,
  `weight` double DEFAULT NULL,
  PRIMARY KEY (`health_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `health_record`
--

LOCK TABLES `health_record` WRITE;
/*!40000 ALTER TABLE `health_record` DISABLE KEYS */;
INSERT INTO `health_record` VALUES (1,'118/78',88,'Good maternal vitals. Fetal movements felt regularly.',1,'2026-09-21',2.8,62.5),(2,'142/92',105,'High BP noted. Urine test negative for protein. Advised bed rest.',2,'2026-09-28',2.5,71),(3,'138/88',94,'Blood sugar controlled on diet. Recommended light walking.',4,'2026-09-29',3,68.4);
/*!40000 ALTER TABLE `health_record` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `home_visit`
--

DROP TABLE IF EXISTS `home_visit`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `home_visit` (
  `visit_id` int NOT NULL AUTO_INCREMENT,
  `advice` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `assignment_id` int NOT NULL,
  `observations` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `pregnancy_progress` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `visit_date` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`visit_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `home_visit`
--

LOCK TABLES `home_visit` WRITE;
/*!40000 ALTER TABLE `home_visit` DISABLE KEYS */;
/*!40000 ALTER TABLE `home_visit` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `medical_report`
--

DROP TABLE IF EXISTS `medical_report`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `medical_report` (
  `report_id` int NOT NULL AUTO_INCREMENT,
  `doctor_id` int NOT NULL,
  `mother_id` int NOT NULL,
  `report_file` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `report_title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `upload_date` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`report_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `medical_report`
--

LOCK TABLES `medical_report` WRITE;
/*!40000 ALTER TABLE `medical_report` DISABLE KEYS */;
INSERT INTO `medical_report` VALUES (1,1,1,'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=400','24-Week Anomaly Ultrasound Scan.pdf','2026-09-20'),(2,1,2,'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=400','Fetal Doppler Ultrasound & Placental Flow.pdf','2026-09-25'),(3,1,4,'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=400','Full Blood Count & Oral Glucose Tolerance Test.pdf','2026-09-28');
/*!40000 ALTER TABLE `medical_report` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `midwife`
--

DROP TABLE IF EXISTS `midwife`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `midwife` (
  `midwife_id` int NOT NULL AUTO_INCREMENT,
  `area` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  PRIMARY KEY (`midwife_id`),
  UNIQUE KEY `UK_2juem0slb0vpfpjgju8xswp4f` (`email`),
  UNIQUE KEY `UK_lj282ltlv8ygx8oyyyevk3gr` (`user_id`),
  CONSTRAINT `FK5ki6mjkdfinca1nikekh75kan` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `midwife`
--

LOCK TABLES `midwife` WRITE;
/*!40000 ALTER TABLE `midwife` DISABLE KEYS */;
INSERT INTO `midwife` VALUES (1,'Colombo Central - Ward 4','midwife@mothercare.lk','Nirmala Bandara','$2a$10$uFd5tvmcFGa./bshD90kBusSzHoJhag2iuz70xTCTeVkdInRmS1ee','0714567890',4),(2,'Kandy Municipal - Zone B','midwife2@mothercare.lk','Kanthi Samarasinghe','$2a$10$uFd5tvmcFGa./bshD90kBusSzHoJhag2iuz70xTCTeVkdInRmS1ee','0715678901',5);
/*!40000 ALTER TABLE `midwife` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `midwife_profile`
--

DROP TABLE IF EXISTS `midwife_profile`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `midwife_profile` (
  `midwife_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  PRIMARY KEY (`midwife_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `midwife_profile`
--

LOCK TABLES `midwife_profile` WRITE;
/*!40000 ALTER TABLE `midwife_profile` DISABLE KEYS */;
/*!40000 ALTER TABLE `midwife_profile` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mother_assignment`
--

DROP TABLE IF EXISTS `mother_assignment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mother_assignment` (
  `assignment_id` int NOT NULL AUTO_INCREMENT,
  `assigned_date` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `midwife_id` int NOT NULL,
  `mother_id` int NOT NULL,
  `status` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`assignment_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mother_assignment`
--

LOCK TABLES `mother_assignment` WRITE;
/*!40000 ALTER TABLE `mother_assignment` DISABLE KEYS */;
INSERT INTO `mother_assignment` VALUES (1,'2026-04-15',1,1,'Active'),(2,'2026-02-20',1,2,'Active'),(3,'2026-06-05',2,3,'Active'),(4,'2026-01-25',1,4,'Active');
/*!40000 ALTER TABLE `mother_assignment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notification`
--

DROP TABLE IF EXISTS `notification`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notification` (
  `notification_id` int NOT NULL AUTO_INCREMENT,
  `created_at` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_read` bit(1) DEFAULT NULL,
  `message` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mother_id` int NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`notification_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notification`
--

LOCK TABLES `notification` WRITE;
/*!40000 ALTER TABLE `notification` DISABLE KEYS */;
INSERT INTO `notification` VALUES (1,'2026-10-01 11:47:40',_binary '\0','Your routine 24-week scan with Dr. Anoma Wijesinghe is scheduled for today at 09:30 AM.',1,'Clinic Appointment Reminder','Appointment'),(2,'2026-10-01 11:47:40',_binary '\0','Please remember to record your morning and evening blood pressure and bring your log book to today\'s appointment.',2,'High BP Advisory','Urgent Alert'),(3,'2026-10-01 11:47:40',_binary '\0','Join our free interactive prenatal breathing and newborn care workshop this Saturday at 10:00 AM.',0,'Maternity Care Workshop','Broadcast');
/*!40000 ALTER TABLE `notification` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `nutrition_guide`
--

DROP TABLE IF EXISTS `nutrition_guide`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `nutrition_guide` (
  `nutrition_id` int NOT NULL AUTO_INCREMENT,
  `admin_id` int NOT NULL,
  `created_at` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `image_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`nutrition_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `nutrition_guide`
--

LOCK TABLES `nutrition_guide` WRITE;
/*!40000 ALTER TABLE `nutrition_guide` DISABLE KEYS */;
INSERT INTO `nutrition_guide` VALUES (1,1,'2026-10-01 11:47:40','Include spinach, lentils, chickpeas, lean poultry, beetroot, and fortified oats in your meals. Pair iron-rich meals with Vitamin C (oranges, bell peppers) to boost absorption.','https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400','Iron & Folate Rich Superfoods for Healthy Hemoglobin'),(2,1,'2026-10-01 11:47:40','Distribute carbohydrates evenly across 3 meals and 2 snacks. Choose low-glycemic carbs like brown basmati, quinoa, and legumes paired with lean protein and fiber to avoid blood sugar spikes.','https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400','Gestational Diabetes Meal Planning: Balancing Carbs & Proteins');
/*!40000 ALTER TABLE `nutrition_guide` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pregnancy`
--

DROP TABLE IF EXISTS `pregnancy`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pregnancy` (
  `pregnancy_id` int NOT NULL AUTO_INCREMENT,
  `current_week` int DEFAULT NULL,
  `due_date` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mother_id` int NOT NULL,
  `start_date` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`pregnancy_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pregnancy`
--

LOCK TABLES `pregnancy` WRITE;
/*!40000 ALTER TABLE `pregnancy` DISABLE KEYS */;
INSERT INTO `pregnancy` VALUES (1,24,'2026-11-20',1,'2026-04-10','Active'),(2,32,'2026-10-15',2,'2026-02-15','High Risk'),(3,16,'2027-01-30',3,'2026-06-01','Active'),(4,36,'2026-10-05',4,'2026-01-18','High Risk');
/*!40000 ALTER TABLE `pregnancy` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pregnant_mother`
--

DROP TABLE IF EXISTS `pregnant_mother`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pregnant_mother` (
  `mother_id` int NOT NULL AUTO_INCREMENT,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_of_birth` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `registered_at` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  PRIMARY KEY (`mother_id`),
  UNIQUE KEY `UK_gcdf9rbjgcemarhj8c8i27tns` (`email`),
  UNIQUE KEY `UK_geffmglpapp5xch6dplsdxybv` (`user_id`),
  CONSTRAINT `FK4slyr9xlcdra04dis59iviaj1` FOREIGN KEY (`user_id`) REFERENCES `user` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pregnant_mother`
--

LOCK TABLES `pregnant_mother` WRITE;
/*!40000 ALTER TABLE `pregnant_mother` DISABLE KEYS */;
INSERT INTO `pregnant_mother` VALUES (1,'142/A, Galle Road, Colombo 03','1994-08-14','dilani@gmail.com','Dilani Kumari','$2a$10$NLoAPwO3TO9jbb.1lasXBuVmAILZrWkVvq/nXDGOjyvf6F8Bn2l3W','0712233445','2026-10-01 11:47:40',6),(2,'58, High Level Road, Nugegoda','1992-03-22','sachini@gmail.com','Sachini Silva','$2a$10$NLoAPwO3TO9jbb.1lasXBuVmAILZrWkVvq/nXDGOjyvf6F8Bn2l3W','0723344556','2026-10-01 11:47:40',7),(3,'22/1, Temple Road, Maharagama','1996-11-05','kavindi@gmail.com','Kavindi Perera','$2a$10$NLoAPwO3TO9jbb.1lasXBuVmAILZrWkVvq/nXDGOjyvf6F8Bn2l3W','0774455667','2026-10-01 11:47:40',8),(4,'89, Kandy Road, Kiribathgoda','1993-05-19','hiruni@gmail.com','Hiruni De Silva','$2a$10$NLoAPwO3TO9jbb.1lasXBuVmAILZrWkVvq/nXDGOjyvf6F8Bn2l3W','0785566778','2026-10-01 11:47:40',9);
/*!40000 ALTER TABLE `pregnant_mother` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `prescription`
--

DROP TABLE IF EXISTS `prescription`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `prescription` (
  `prescription_id` int NOT NULL AUTO_INCREMENT,
  `diagnosis_id` int NOT NULL,
  `dosage` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duration` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `frequency` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `medicine_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`prescription_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `prescription`
--

LOCK TABLES `prescription` WRITE;
/*!40000 ALTER TABLE `prescription` DISABLE KEYS */;
INSERT INTO `prescription` VALUES (1,1,'1 tablet','14 days','Twice daily after meals','Labetalol 100mg'),(2,1,'1 capsule','30 days','Once daily in the morning','Pregnancy Multivitamin + Folate'),(3,1,'1 tablet','30 days','Once daily with food','Calcium Carbonate 500mg'),(4,2,'200mg','30 days','Once daily with orange juice','Ferrous Sulfate (Iron)'),(5,2,'500mg','30 days','Once daily after dinner','Calcium & Vitamin D3');
/*!40000 ALTER TABLE `prescription` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reminder`
--

DROP TABLE IF EXISTS `reminder`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reminder` (
  `reminder_id` int NOT NULL AUTO_INCREMENT,
  `mother_id` int NOT NULL,
  `prescription_id` int NOT NULL,
  `reminder_date` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reminder_time` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `type` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`reminder_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reminder`
--

LOCK TABLES `reminder` WRITE;
/*!40000 ALTER TABLE `reminder` DISABLE KEYS */;
/*!40000 ALTER TABLE `reminder` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_of_birth` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `UK_ob8kqyqqgmefl0aco34akdtpe` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES (1,NULL,'2026-10-01 11:47:40',NULL,'admin@mothercare.lk','Dr. Nimal Wickramasinghe (Admin)','$2a$10$MzhNBPdNG59xu/WYuCNHKehUBiCVn0JvOD56MtnaK3oozzR4y2H6y','0771234567','admin'),(2,NULL,'2026-10-01 11:47:40',NULL,'doctor@mothercare.lk','Dr. Anoma Wijesinghe','$2a$10$rMQCljXCs65on.gWc8T9w.nzHqwczK.qFaihjMbli6Iv016/eE6.K','0772345678','doctor'),(3,NULL,'2026-10-01 11:47:40',NULL,'doctor2@mothercare.lk','Dr. Kanishka Jayawardena','$2a$10$rMQCljXCs65on.gWc8T9w.nzHqwczK.qFaihjMbli6Iv016/eE6.K','0773456789','doctor'),(4,'Colombo Central - Ward 4','2026-10-01 11:47:40',NULL,'midwife@mothercare.lk','Nirmala Bandara','$2a$10$uFd5tvmcFGa./bshD90kBusSzHoJhag2iuz70xTCTeVkdInRmS1ee','0714567890','midwife'),(5,'Kandy Municipal - Zone B','2026-10-01 11:47:40',NULL,'midwife2@mothercare.lk','Kanthi Samarasinghe','$2a$10$uFd5tvmcFGa./bshD90kBusSzHoJhag2iuz70xTCTeVkdInRmS1ee','0715678901','midwife'),(6,'142/A, Galle Road, Colombo 03','2026-10-01 11:47:40','1994-08-14','dilani@gmail.com','Dilani Kumari','$2a$10$NLoAPwO3TO9jbb.1lasXBuVmAILZrWkVvq/nXDGOjyvf6F8Bn2l3W','0712233445','mother'),(7,'58, High Level Road, Nugegoda','2026-10-01 11:47:40','1992-03-22','sachini@gmail.com','Sachini Silva','$2a$10$NLoAPwO3TO9jbb.1lasXBuVmAILZrWkVvq/nXDGOjyvf6F8Bn2l3W','0723344556','mother'),(8,'22/1, Temple Road, Maharagama','2026-10-01 11:47:40','1996-11-05','kavindi@gmail.com','Kavindi Perera','$2a$10$NLoAPwO3TO9jbb.1lasXBuVmAILZrWkVvq/nXDGOjyvf6F8Bn2l3W','0774455667','mother'),(9,'89, Kandy Road, Kiribathgoda','2026-10-01 11:47:40','1993-05-19','hiruni@gmail.com','Hiruni De Silva','$2a$10$NLoAPwO3TO9jbb.1lasXBuVmAILZrWkVvq/nXDGOjyvf6F8Bn2l3W','0785566778','mother');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vaccination`
--

DROP TABLE IF EXISTS `vaccination`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vaccination` (
  `vaccination_id` int NOT NULL AUTO_INCREMENT,
  `mother_id` int NOT NULL,
  `next_date` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `vaccination_date` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `vaccine_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`vaccination_id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vaccination`
--

LOCK TABLES `vaccination` WRITE;
/*!40000 ALTER TABLE `vaccination` DISABLE KEYS */;
INSERT INTO `vaccination` VALUES (1,1,'2026-06-15','Completed','2026-05-10','Tetanus Toxoid 1'),(2,1,'2026-11-01','Completed','2026-06-15','Tetanus Toxoid 2'),(3,2,'2026-04-18','Completed','2026-03-12','Tetanus Toxoid 1'),(4,2,'N/A','Completed','2026-04-05','Influenza (Flu) Vaccine');
/*!40000 ALTER TABLE `vaccination` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-10-01 12:12:10
