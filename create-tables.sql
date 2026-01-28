-- إنشاء جدول الأسئلة المخصصة للخدمات
CREATE TABLE IF NOT EXISTS service_questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  service_id INT NOT NULL,
  question_type VARCHAR(50) NOT NULL,
  question_text VARCHAR(500) NOT NULL,
  question_text_en VARCHAR(500),
  help_text VARCHAR(500),
  options TEXT,
  is_required BOOLEAN DEFAULT FALSE NOT NULL,
  min_value INT,
  max_value INT,
  min_length INT,
  max_length INT,
  display_order INT DEFAULT 0 NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
);

-- إنشاء جدول إجابات الأسئلة
CREATE TABLE IF NOT EXISTS booking_answers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  question_id INT NOT NULL,
  answer_text TEXT,
  answer_json TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- إنشاء جدول خصومات الخدمات
CREATE TABLE IF NOT EXISTS service_discounts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  service_id INT NOT NULL,
  discount_type VARCHAR(20) NOT NULL,
  discount_value DECIMAL(10,2) NOT NULL,
  name VARCHAR(200),
  description TEXT,
  min_quantity INT,
  min_days INT,
  valid_from TIMESTAMP,
  valid_to TIMESTAMP,
  max_usage INT,
  current_usage INT DEFAULT 0 NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
);

-- إنشاء جدول إعدادات العربون
CREATE TABLE IF NOT EXISTS service_deposit_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  service_id INT NOT NULL UNIQUE,
  is_enabled BOOLEAN DEFAULT FALSE NOT NULL,
  deposit_type VARCHAR(20) NOT NULL DEFAULT 'percentage',
  deposit_value DECIMAL(10,2) NOT NULL DEFAULT 0,
  min_deposit DECIMAL(10,2),
  max_deposit DECIMAL(10,2),
  refund_policy VARCHAR(50) DEFAULT 'full',
  refund_percentage DECIMAL(5,2) DEFAULT 100,
  refund_deadline_hours INT DEFAULT 24,
  customer_note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
);

-- إنشاء جدول إعدادات ظهور الخدمة
CREATE TABLE IF NOT EXISTS service_visibility_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  service_id INT NOT NULL UNIQUE,
  visibility VARCHAR(20) NOT NULL DEFAULT 'all',
  show_in_search BOOLEAN DEFAULT TRUE NOT NULL,
  show_price BOOLEAN DEFAULT TRUE NOT NULL,
  show_availability BOOLEAN DEFAULT TRUE NOT NULL,
  meta_title VARCHAR(200),
  meta_description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
);

-- إنشاء جدول معرض الصور
CREATE TABLE IF NOT EXISTS service_gallery (
  id INT AUTO_INCREMENT PRIMARY KEY,
  service_id INT NOT NULL,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,
  title VARCHAR(200),
  alt_text VARCHAR(200),
  caption TEXT,
  image_type VARCHAR(20) DEFAULT 'gallery',
  display_order INT DEFAULT 0 NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  width INT,
  height INT,
  file_size INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- إنشاء جدول البيانات الوصفية للخدمة
CREATE TABLE IF NOT EXISTS service_metadata (
  id INT AUTO_INCREMENT PRIMARY KEY,
  service_id INT NOT NULL UNIQUE,
  sku VARCHAR(100),
  barcode VARCHAR(100),
  pricing_terms TEXT,
  brand VARCHAR(200),
  model VARCHAR(200),
  manufacturer VARCHAR(200),
  weight DECIMAL(10,2),
  weight_unit VARCHAR(10) DEFAULT 'kg',
  length DECIMAL(10,2),
  width DECIMAL(10,2),
  height DECIMAL(10,2),
  dimension_unit VARCHAR(10) DEFAULT 'cm',
  stock_quantity INT,
  low_stock_threshold INT,
  track_inventory BOOLEAN DEFAULT FALSE NOT NULL,
  tags TEXT,
  custom_attributes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
);

-- إنشاء جدول الاشتراكات
CREATE TABLE IF NOT EXISTS subscription_products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  facility_id INT NOT NULL,
  user_id INT NOT NULL,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'SAR' NOT NULL,
  billing_cycle VARCHAR(20) NOT NULL,
  billing_interval INT DEFAULT 1 NOT NULL,
  trial_days INT DEFAULT 0 NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  visibility VARCHAR(20) DEFAULT 'all' NOT NULL,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
);

-- إنشاء جدول المنتجات
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  facility_id INT NOT NULL,
  user_id INT NOT NULL,
  category_id INT,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  compare_at_price DECIMAL(10,2),
  currency VARCHAR(3) DEFAULT 'SAR' NOT NULL,
  sku VARCHAR(100),
  stock_quantity INT DEFAULT 0 NOT NULL,
  track_inventory BOOLEAN DEFAULT TRUE NOT NULL,
  allow_backorder BOOLEAN DEFAULT FALSE NOT NULL,
  weight DECIMAL(10,2),
  requires_shipping BOOLEAN DEFAULT TRUE NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  visibility VARCHAR(20) DEFAULT 'all' NOT NULL,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
);

-- إنشاء جدول قسائم الهدايا
CREATE TABLE IF NOT EXISTS gift_cards (
  id INT AUTO_INCREMENT PRIMARY KEY,
  facility_id INT NOT NULL,
  user_id INT NOT NULL,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'SAR' NOT NULL,
  validity_days INT DEFAULT 365 NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  visibility VARCHAR(20) DEFAULT 'all' NOT NULL,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
);

-- إنشاء جدول الباقات
CREATE TABLE IF NOT EXISTS service_packages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  facility_id INT NOT NULL,
  user_id INT NOT NULL,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2),
  currency VARCHAR(3) DEFAULT 'SAR' NOT NULL,
  sessions_count INT DEFAULT 1 NOT NULL,
  validity_days INT DEFAULT 30 NOT NULL,
  is_active BOOLEAN DEFAULT TRUE NOT NULL,
  visibility VARCHAR(20) DEFAULT 'all' NOT NULL,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
);

-- إنشاء جدول خدمات الباقة
CREATE TABLE IF NOT EXISTS package_services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  package_id INT NOT NULL,
  service_id INT NOT NULL,
  sessions_included INT DEFAULT 1 NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);
