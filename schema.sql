-- GitHub Profile Analyzer - Database Schema
-- Run this in your MySQL database

CREATE DATABASE IF NOT EXISTS github_analyzer;
USE github_analyzer;

CREATE TABLE IF NOT EXISTS profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  name VARCHAR(200),
  bio TEXT,
  location VARCHAR(200),
  company VARCHAR(200),
  email VARCHAR(200),
  avatar_url TEXT,
  public_repos INT DEFAULT 0,
  followers INT DEFAULT 0,
  following INT DEFAULT 0,
  total_stars INT DEFAULT 0,
  most_used_language VARCHAR(100),
  top_repos JSON,
  profile_score INT DEFAULT 0,
  joined_at VARCHAR(50),
  analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
