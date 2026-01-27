import mysql from 'mysql2/promise';

async function main() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  const tables = [
    // Tenants table
    `CREATE TABLE IF NOT EXISTS tenants (
      id int AUTO_INCREMENT PRIMARY KEY,
      owner_id int NOT NULL,
      name varchar(255) NOT NULL,
      name_en varchar(255),
      slug varchar(100) UNIQUE,
      description text,
      short_description varchar(300),
      business_type enum('salon','venue','kosha','catering','photography','rental','store','other') NOT NULL,
      logo varchar(500),
      cover_image varchar(500),
      theme_color varchar(20) DEFAULT '#8B1538',
      phone varchar(20),
      whatsapp varchar(20),
      email varchar(255),
      website varchar(255),
      instagram varchar(100),
      twitter varchar(100),
      address text,
      city varchar(100),
      region varchar(100),
      latitude decimal(10,8),
      longitude decimal(11,8),
      commercial_register varchar(50),
      tax_number varchar(50),
      rating decimal(3,2) DEFAULT 0.00,
      total_reviews int DEFAULT 0,
      total_bookings int DEFAULT 0,
      is_verified boolean DEFAULT false,
      is_featured boolean DEFAULT false,
      is_active boolean DEFAULT true NOT NULL,
      plan_id int,
      subscription_id int,
      created_at timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )`,
    
    // Tenant Features table
    `CREATE TABLE IF NOT EXISTS tenant_features (
      id int AUTO_INCREMENT PRIMARY KEY,
      tenant_id int NOT NULL,
      private_mode boolean DEFAULT true NOT NULL,
      marketplace_enabled boolean DEFAULT false NOT NULL,
      events_enabled boolean DEFAULT true NOT NULL,
      services_enabled boolean DEFAULT true NOT NULL,
      products_enabled boolean DEFAULT false NOT NULL,
      rentals_enabled boolean DEFAULT false NOT NULL,
      venues_enabled boolean DEFAULT false NOT NULL,
      team_enabled boolean DEFAULT false NOT NULL,
      invoices_enabled boolean DEFAULT true NOT NULL,
      reports_advanced boolean DEFAULT false NOT NULL,
      api_access boolean DEFAULT false NOT NULL,
      custom_branding boolean DEFAULT false NOT NULL,
      multi_location boolean DEFAULT false NOT NULL,
      max_services int DEFAULT 10,
      max_products int DEFAULT 20,
      max_employees int DEFAULT 3,
      max_bookings_per_month int,
      created_at timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )`,
    
    // Tenant Marketplace Settings
    `CREATE TABLE IF NOT EXISTS tenant_marketplace_settings (
      id int AUTO_INCREMENT PRIMARY KEY,
      tenant_id int NOT NULL UNIQUE,
      cities_served json,
      auto_accept boolean DEFAULT false NOT NULL,
      require_deposit boolean DEFAULT true NOT NULL,
      deposit_percentage int DEFAULT 25,
      cancellation_policy enum('flexible','moderate','strict','super_strict') DEFAULT 'moderate',
      working_hours json,
      min_booking_hours int DEFAULT 1,
      min_booking_days int DEFAULT 0,
      max_advance_booking_days int DEFAULT 90,
      delivery_fee decimal(10,2),
      setup_fee decimal(10,2),
      created_at timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )`,
    
    // Catalog Items
    `CREATE TABLE IF NOT EXISTS catalog_items (
      id int AUTO_INCREMENT PRIMARY KEY,
      tenant_id int NOT NULL,
      item_type enum('service','product','rental','venue') NOT NULL,
      name varchar(255) NOT NULL,
      name_en varchar(255),
      description text,
      short_description varchar(300),
      category_id int,
      tags json,
      price decimal(10,2) NOT NULL,
      price_type enum('fixed','per_hour','per_day','per_person','custom') DEFAULT 'fixed',
      marketplace_price decimal(10,2),
      duration int,
      setup_time int,
      teardown_time int,
      capacity int,
      min_capacity int,
      area int,
      stock int,
      min_rental_days int,
      max_rental_days int,
      images json,
      features json,
      specifications json,
      visibility enum('private','marketplace','both') DEFAULT 'both',
      is_active boolean DEFAULT true NOT NULL,
      is_featured boolean DEFAULT false,
      rating decimal(3,2) DEFAULT 0.00,
      total_reviews int DEFAULT 0,
      total_bookings int DEFAULT 0,
      created_at timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )`,
    
    // Availability Rules
    `CREATE TABLE IF NOT EXISTS availability_rules (
      id int AUTO_INCREMENT PRIMARY KEY,
      tenant_id int NOT NULL,
      catalog_item_id int,
      rule_type enum('working_hours','blackout','slot','capacity') NOT NULL,
      day_of_week int,
      start_time varchar(10),
      end_time varchar(10),
      start_date timestamp,
      end_date timestamp,
      slot_duration int,
      slot_interval int,
      max_bookings int,
      max_capacity int,
      is_active boolean DEFAULT true NOT NULL,
      reason varchar(255),
      created_at timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )`,
    
    // Booked Slots
    `CREATE TABLE IF NOT EXISTS booked_slots (
      id int AUTO_INCREMENT PRIMARY KEY,
      tenant_id int NOT NULL,
      catalog_item_id int NOT NULL,
      booking_id int,
      event_item_id int,
      start_time timestamp NOT NULL,
      end_time timestamp NOT NULL,
      slot_type enum('booking','event','blocked','setup','teardown') DEFAULT 'booking',
      status enum('tentative','confirmed','cancelled') DEFAULT 'tentative',
      quantity int DEFAULT 1,
      created_at timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )`,
    
    // Client Events Advanced
    `CREATE TABLE IF NOT EXISTS client_events_advanced (
      id int AUTO_INCREMENT PRIMARY KEY,
      user_id int NOT NULL,
      name varchar(255) NOT NULL,
      event_type enum('wedding','birthday','graduation','corporate','baby_shower','engagement','anniversary','other') NOT NULL,
      event_date timestamp NOT NULL,
      event_end_date timestamp,
      location text,
      city varchar(100),
      latitude decimal(10,8),
      longitude decimal(11,8),
      expected_guests int,
      confirmed_guests int DEFAULT 0,
      total_budget decimal(12,2),
      spent_amount decimal(12,2) DEFAULT 0.00,
      template_id int,
      status enum('planning','confirmed','in_progress','completed','cancelled') DEFAULT 'planning',
      notes text,
      created_at timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )`,
    
    // Event Items
    `CREATE TABLE IF NOT EXISTS event_items (
      id int AUTO_INCREMENT PRIMARY KEY,
      event_id int NOT NULL,
      tenant_id int NOT NULL,
      catalog_item_id int NOT NULL,
      category enum('venue','catering','decoration','photography','music','beauty','rental','other') NOT NULL,
      start_time timestamp NOT NULL,
      end_time timestamp NOT NULL,
      setup_time timestamp,
      teardown_time timestamp,
      quantity int DEFAULT 1,
      unit_price decimal(10,2) NOT NULL,
      total_price decimal(10,2) NOT NULL,
      status enum('pending','confirmed','rejected','completed','cancelled') DEFAULT 'pending',
      booking_id int,
      notes text,
      vendor_notes text,
      created_at timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )`,
    
    // Event Timeline
    `CREATE TABLE IF NOT EXISTS event_timeline (
      id int AUTO_INCREMENT PRIMARY KEY,
      event_id int NOT NULL,
      event_item_id int,
      time timestamp NOT NULL,
      end_time timestamp,
      activity varchar(255) NOT NULL,
      description text,
      assigned_to_tenant_id int,
      assigned_to_name varchar(255),
      status enum('pending','in_progress','completed','skipped') DEFAULT 'pending',
      sort_order int DEFAULT 0,
      created_at timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )`,
    
    // Event Guests
    `CREATE TABLE IF NOT EXISTS event_guests (
      id int AUTO_INCREMENT PRIMARY KEY,
      event_id int NOT NULL,
      name varchar(255) NOT NULL,
      phone varchar(20),
      email varchar(255),
      relationship varchar(100),
      side enum('groom','bride','both','other') DEFAULT 'both',
      status enum('invited','confirmed','declined','pending') DEFAULT 'pending',
      plus_ones int DEFAULT 0,
      confirmed_plus_ones int DEFAULT 0,
      table_number int,
      seat_number int,
      dietary_restrictions varchar(255),
      notes text,
      invitation_sent_at timestamp,
      invitation_method enum('sms','whatsapp','email','manual'),
      response_at timestamp,
      created_at timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )`,
    
    // Event Templates Advanced
    `CREATE TABLE IF NOT EXISTS event_templates_advanced (
      id int AUTO_INCREMENT PRIMARY KEY,
      name varchar(255) NOT NULL,
      name_en varchar(255),
      description text,
      event_type enum('wedding','birthday','graduation','corporate','baby_shower','engagement','anniversary','other') NOT NULL,
      cover_image varchar(500),
      suggested_items json,
      suggested_timeline json,
      budget_distribution json,
      is_active boolean DEFAULT true NOT NULL,
      is_default boolean DEFAULT false,
      usage_count int DEFAULT 0,
      created_at timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )`,
    
    // Custom Templates
    `CREATE TABLE IF NOT EXISTS custom_templates (
      id int AUTO_INCREMENT PRIMARY KEY,
      user_id int NOT NULL,
      base_template_id int,
      name varchar(255) NOT NULL,
      description text,
      event_type enum('wedding','birthday','graduation','corporate','baby_shower','engagement','anniversary','other') NOT NULL,
      custom_items json,
      custom_timeline json,
      custom_budget_distribution json,
      created_at timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )`,
    
    // Field Guidance
    `CREATE TABLE IF NOT EXISTS field_guidance (
      id int AUTO_INCREMENT PRIMARY KEY,
      field_key varchar(100) NOT NULL,
      entity_type varchar(50) NOT NULL,
      business_type enum('salon','venue','kosha','catering','photography','rental','store','all') DEFAULT 'all',
      mode enum('private','marketplace','all') DEFAULT 'all',
      label varchar(100) NOT NULL,
      placeholder varchar(255),
      helper_text varchar(500),
      example varchar(255),
      tooltip text,
      validation_message varchar(500),
      sort_order int DEFAULT 0,
      is_active boolean DEFAULT true NOT NULL,
      created_at timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
      updated_at timestamp DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP NOT NULL
    )`,
    
    // Audit Log
    `CREATE TABLE IF NOT EXISTS audit_log (
      id int AUTO_INCREMENT PRIMARY KEY,
      user_id int,
      tenant_id int,
      action varchar(100) NOT NULL,
      entity_type varchar(100) NOT NULL,
      entity_id int,
      previous_value json,
      new_value json,
      metadata json,
      ip_address varchar(45),
      user_agent text,
      request_id varchar(64),
      status enum('success','failure','warning') DEFAULT 'success',
      error_message text,
      created_at timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL
    )`
  ];
  
  for (const sql of tables) {
    try {
      await conn.query(sql);
      const tableName = sql.match(/CREATE TABLE IF NOT EXISTS (\w+)/)?.[1];
      console.log('Created: ' + tableName);
    } catch (err) {
      console.error('Error: ' + err.message);
    }
  }
  
  await conn.end();
  console.log('Done!');
}

main().catch(console.error);
