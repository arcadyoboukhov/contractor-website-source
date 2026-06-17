-- Create database
CREATE DATABASE IF NOT EXISTS user_accounts_contract;

-- Grant all privileges to courses_website user
GRANT ALL PRIVILEGES ON user_accounts_contract.* TO 'courses_website'@'localhost';
FLUSH PRIVILEGES;

-- Use the database
USE user_accounts_contract;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    age INT,
    phone VARCHAR(20),
    username VARCHAR(100) NOT NULL UNIQUE,
    is_available BOOLEAN DEFAULT FALSE,
    user_role ENUM('client', 'contractor') DEFAULT NULL,
    has_agreed_to_contractor_terms BOOLEAN DEFAULT FALSE,
    has_agreed_to_client_terms BOOLEAN DEFAULT FALSE,
    description TEXT,
    keyKnowledge TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    language_framework_software VARCHAR(255),
    error_or_feature_to_implement TEXT,
    time_out BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_is_available ON users(is_available);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_time_out ON orders(time_out);
