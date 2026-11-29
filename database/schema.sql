CREATE DATABASE IF NOT EXISTS smarttiffin
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE smarttiffin;
-- Spring Data JPA creates/updates the application tables on first backend start.
-- This script intentionally creates only the database so Hibernate can manage the schema.
