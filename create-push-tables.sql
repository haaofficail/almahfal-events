-- Push Tokens table
CREATE TABLE IF NOT EXISTS push_tokens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  token VARCHAR(255) NOT NULL UNIQUE,
  platform ENUM('ios', 'android', 'web') NOT NULL,
  device_name VARCHAR(100),
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  last_used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Push Notifications Log table
CREATE TABLE IF NOT EXISTS push_notifications_log (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  target_role ENUM('all', 'user', 'provider', 'admin'),
  title VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  data JSON,
  type ENUM('booking_new', 'booking_confirmed', 'booking_cancelled', 'payment_success', 'payment_failed', 'reminder', 'subscription_expiring', 'subscription_expired', 'general', 'promo') NOT NULL,
  status ENUM('pending', 'sent', 'failed', 'partial') DEFAULT 'pending' NOT NULL,
  sent_count INT DEFAULT 0,
  failed_count INT DEFAULT 0,
  error_message TEXT,
  sent_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  sent_at TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_push_tokens_user ON push_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_push_notifications_user ON push_notifications_log(user_id);
CREATE INDEX IF NOT EXISTS idx_push_notifications_type ON push_notifications_log(type);
