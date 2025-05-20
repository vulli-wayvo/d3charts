-- Customer Ordering Portal Comprehensive Database Schema

-- Drop all tables in a specific order to handle foreign key constraints
DROP TABLE IF EXISTS cop_work_request_documents CASCADE;
DROP TABLE IF EXISTS cop_work_request_invoices CASCADE;
DROP TABLE IF EXISTS cop_work_request_locations CASCADE;
DROP TABLE IF EXISTS cop_work_request_bidding CASCADE;
DROP TABLE IF EXISTS cop_work_request_shifts CASCADE;
DROP TABLE IF EXISTS cop_work_requests CASCADE;
DROP TABLE IF EXISTS cop_affiliate_guard_types CASCADE;
DROP TABLE IF EXISTS cop_affiliate_operating_states CASCADE;
DROP TABLE IF EXISTS cop_affiliates CASCADE;
DROP TABLE IF EXISTS cop_client_holidays CASCADE;
DROP TABLE IF EXISTS cop_client_standard_rates CASCADE;
DROP TABLE IF EXISTS cop_clients CASCADE;
DROP TABLE IF EXISTS cop_location_guard_types CASCADE;
DROP TABLE IF EXISTS cop_locations CASCADE;
DROP TABLE IF EXISTS cop_contacts CASCADE;
DROP TABLE IF EXISTS cop_partners CASCADE;
DROP TABLE IF EXISTS cop_user_permissions CASCADE;
DROP TABLE IF EXISTS cop_users CASCADE;
DROP TABLE IF EXISTS cop_guard_types CASCADE;
DROP TABLE IF EXISTS cop_billing_rates CASCADE;
DROP TABLE IF EXISTS cop_billing_rate_history CASCADE;

-- 1. MASTER TABLES

-- Users Table
CREATE TABLE cop_users (
    user_id integer PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone_number VARCHAR(30),
    roles TEXT[] NOT NULL,
    region VARCHAR(50) NOT NULL,
    account_status VARCHAR(20) NOT NULL 
        CHECK (account_status IN ('Active', 'Inactive', 'Suspended')),
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL,
    CONSTRAINT uq_cop_users_email 
        UNIQUE (email)
);

-- Guard Types Table
CREATE TABLE cop_guard_types (
    guard_type_id VARCHAR(40) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    base_hourly_rate NUMERIC(10, 2) NOT NULL,
    overtime_multiplier NUMERIC(4, 2) DEFAULT 1,
    holiday_rate_multiplier NUMERIC(4, 2) DEFAULT 1,
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL,
    CONSTRAINT uq_cop_guard_types_name 
        UNIQUE (name)
);

-- Clients Table
CREATE TABLE cop_clients (
    client_id VARCHAR(40) PRIMARY KEY,
    ukg_customer_number VARCHAR(50) NOT NULL UNIQUE,
    ukg_client_id VARCHAR(50) NOT NULL UNIQUE,
    ukg_name VARCHAR(255) NOT NULL,
    tracktik_client_id VARCHAR(50),
    docusign_id VARCHAR(50),
    netsuite_id VARCHAR(50),
    netsuite_project_id VARCHAR(50),
    client_name VARCHAR(255) NOT NULL,
    account_status VARCHAR(20) NOT NULL 
        CHECK (account_status IN ('Active', 'Inactive')),
    deactivation_date TIMESTAMPTZ,
    reactivation_date TIMESTAMPTZ,
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL
);

-- Affiliates Table
CREATE TABLE cop_affiliates (
    affiliate_id VARCHAR(40) PRIMARY KEY,
    affiliate_name VARCHAR(255) NOT NULL,
    account_status VARCHAR(20) NOT NULL 
        CHECK (account_status IN ('Active', 'Inactive')),
    docusign_id VARCHAR(50),
    net_terms INTEGER CHECK (net_terms >= 0),
    total_work_requests_bid INTEGER DEFAULT 0,
    successful_work_requests_bid INTEGER DEFAULT 0,
    bid_acceptance_rate NUMERIC(5,2) 
        CHECK (bid_acceptance_rate >= 0 AND bid_acceptance_rate <= 100),
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL
);

-- 2. SUPPORTING TABLES

-- Contacts Table
CREATE TABLE cop_contacts (
    contact_id VARCHAR(40) PRIMARY KEY,
    reference_id VARCHAR(40) NOT NULL,
    reference_type VARCHAR(20) NOT NULL 
        CHECK (reference_type IN ('Client', 'Affiliate')),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone_number VARCHAR(30),
    contact_type VARCHAR(20) NOT NULL 
        CHECK (contact_type IN ('Primary', 'Secondary')),
    is_primary_contact BOOLEAN NOT NULL DEFAULT FALSE,
    account_status VARCHAR(20) NOT NULL 
        CHECK (account_status IN ('Active', 'Inactive', 'Pending')),
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL,
    CONSTRAINT uq_cop_contacts_email_reference 
        UNIQUE (email, reference_type)
);

-- User Permissions Table
CREATE TABLE cop_user_permissions (
    permission_id VARCHAR(40) PRIMARY KEY,
    user_id integer,
    can_modify_user_accounts BOOLEAN DEFAULT FALSE,
    can_create_work_requests BOOLEAN DEFAULT FALSE,
    can_manage_work_requests BOOLEAN DEFAULT FALSE,
    can_view_all_work_requests BOOLEAN DEFAULT FALSE,
    can_modify_system_logic BOOLEAN DEFAULT FALSE,
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL
);

-- Locations Table
CREATE TABLE cop_locations (
    location_id VARCHAR(40) PRIMARY KEY,
    client_id VARCHAR(40) NOT NULL,
    ukg_site_id VARCHAR(50),
    tracktik_site_id VARCHAR(50),
    store_number VARCHAR(50) NOT NULL,
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state_province VARCHAR(100) NOT NULL,
    zip_postal_code VARCHAR(20) NOT NULL,
    location_status VARCHAR(20) NOT NULL 
        CHECK (location_status IN ('Draft', 'Active', 'Inactive')) DEFAULT 'Draft',
    region VARCHAR(20) NOT NULL 
        CHECK (region IN ('West', 'Northeast', 'Central South', 'All Regions')),
    alternate_state_code VARCHAR(10),
    is_geofenced BOOLEAN NOT NULL DEFAULT FALSE,
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL
);

-- Location Guard Types Table
CREATE TABLE cop_location_guard_types (
    location_guard_type_id VARCHAR(40) PRIMARY KEY,
    location_id VARCHAR(40) NOT NULL,
    guard_type_id VARCHAR(40) NOT NULL,
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL
);



CREATE TABLE cop_client_standard_rates (
    standard_rate_id VARCHAR(40) PRIMARY KEY,
    client_id VARCHAR(40) NOT NULL,
    work_type VARCHAR(20) NOT NULL 
        CHECK (work_type IN ('Temporary', 'Permanent', 'Emergency')),
    rate NUMERIC(10, 2) NOT NULL,
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL,
    CONSTRAINT uq_cop_client_standard_rates_client_type 
        UNIQUE (client_id, work_type)
);

CREATE TABLE cop_client_holidays (
    holiday_id VARCHAR(40) PRIMARY KEY,
    client_id VARCHAR(40) NOT NULL,
    holiday_date DATE NOT NULL,
    holiday_name VARCHAR(100),
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL,
        CONSTRAINT cop_client_holidays_u1
        UNIQUE (client_id, holiday_date)
);

-- Affiliate Supporting Tables
CREATE TABLE cop_affiliate_operating_states (
    operating_state_id VARCHAR(40) PRIMARY KEY,
    affiliate_id VARCHAR(40) NOT NULL,
    state_code VARCHAR(2) NOT NULL,
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL,
    CONSTRAINT uq_cop_affiliate_operating_states 
        UNIQUE (affiliate_id, state_code)
);

CREATE TABLE cop_affiliate_guard_types (
    affiliate_guard_type_id VARCHAR(40) PRIMARY KEY,
    affiliate_id VARCHAR(40) NOT NULL,
    guard_type_id VARCHAR(40) NOT NULL,
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL,
    CONSTRAINT uq_cop_affiliate_guard_types 
        UNIQUE (affiliate_id, guard_type_id)
);

-- 3. TRANSACTION TABLES

-- Work Requests Table
CREATE TABLE cop_work_requests (
    work_request_id VARCHAR(40) PRIMARY KEY,
    client_id VARCHAR(40) NOT NULL,
    location_id VARCHAR(40),
    client_contact_id VARCHAR(40),
    affiliate_id VARCHAR(40),
    affiliate_contact_id VARCHAR(40),
    coordinator integer,
    status VARCHAR(50) NOT NULL,
    work_duration VARCHAR(20),
    guard_type_id VARCHAR(40),
    start_date DATE,
    end_date DATE,
    client_bill_rate NUMERIC(10, 2),
    affiliate_bill_rate NUMERIC(10, 2),
    instructions TEXT,
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL,
    CONSTRAINT chk_work_request_dates 
        CHECK (end_date IS NULL OR end_date >= start_date)
);

-- Work Request Shifts Table
CREATE TABLE cop_work_request_shifts (
    shift_id VARCHAR(40) PRIMARY KEY,
    work_request_id VARCHAR(40) NOT NULL,
    shift_date DATE,
    day_of_week VARCHAR(20) NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    guards_required INTEGER NOT NULL,
    is_holiday_shift BOOLEAN NOT NULL DEFAULT FALSE,
    client_bill_rate NUMERIC(10, 2),
    affiliate_bill_rate NUMERIC(10, 2),
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL
);

-- Work Request Bidding Table
CREATE TABLE cop_work_request_bidding (
    bidding_id VARCHAR(40) PRIMARY KEY,
    work_request_id VARCHAR(40) NOT NULL,
    affiliate_id VARCHAR(40),
    metro_one_coordinator_id integer,
    bid_status VARCHAR(20) NOT NULL,
    affiliate_bill_rate NUMERIC(10, 2),
    client_bill_rate NUMERIC(10, 2),
    bid_date TIMESTAMPTZ NOT NULL,
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL
);

-- Work Request Documents Table
CREATE TABLE cop_work_request_documents (
    document_id VARCHAR(40) PRIMARY KEY,
    work_request_id VARCHAR(40) NOT NULL,
    document_type VARCHAR(50) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(124),
    file_size INTEGER,
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL
);

-- Work Request Locations Table
CREATE TABLE cop_work_request_locations (
    work_request_location_id VARCHAR(40) PRIMARY KEY,
    work_request_id VARCHAR(40) NOT NULL,
    location_id VARCHAR(40) NOT NULL,
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL
);

-- Work Request Invoices Table
CREATE TABLE cop_work_request_invoices (
    invoice_id VARCHAR(40) PRIMARY KEY,
    work_request_id VARCHAR(40) NOT NULL,
    invoice_type VARCHAR(20) NOT NULL ,
    invoice_period_start_date DATE NOT NULL,
    invoice_period_end_date DATE NOT NULL,
    total_hours NUMERIC(10, 2) NOT NULL,
    total_amount NUMERIC(10, 2) NOT NULL,
    invoice_status VARCHAR(20) NOT NULL,
    -- Reference IDs based on invoice type
    client_id VARCHAR(40),
    affiliate_id VARCHAR(40),
    -- File storage details
    invoice_file_path VARCHAR(255),
    invoice_file_name VARCHAR(255),
    invoice_file_type VARCHAR(124),
    invoice_file_size INTEGER,
    -- Breakdown details
    holiday_hours NUMERIC(10, 2) DEFAULT 0,
    overtime_hours NUMERIC(10, 2) DEFAULT 0,
    regular_hours NUMERIC(10, 2) DEFAULT 0,
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL
);

-- Billing Rates Table
CREATE TABLE cop_billing_rates (
    billing_rate_id VARCHAR(40) PRIMARY KEY,
    rate_type VARCHAR(50) NOT NULL,
    client_id VARCHAR(40),
    affiliate_id VARCHAR(40),
    base_rate NUMERIC(10, 2) NOT NULL,
    overtime_multiplier NUMERIC(4, 2) DEFAULT 1,
    holiday_multiplier NUMERIC(4, 2) DEFAULT 1,
    effective_start_date DATE NOT NULL,
    effective_end_date DATE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL
);

-- Billing Rate History Table
CREATE TABLE cop_billing_rate_history (
    history_id VARCHAR(40) PRIMARY KEY,
    billing_rate_id VARCHAR(40) NOT NULL,
    previous_base_rate NUMERIC(10, 2),
    new_base_rate NUMERIC(10, 2) NOT NULL,
    previous_overtime_multiplier NUMERIC(4, 2),
    new_overtime_multiplier NUMERIC(4, 2),
    previous_holiday_multiplier NUMERIC(4, 2),
    new_holiday_multiplier NUMERIC(4, 2),
    change_reason TEXT,
    created_by INTEGER NOT NULL,
    creation_date TIMESTAMPTZ NOT NULL,
    last_update_date TIMESTAMPTZ NOT NULL,
    last_updated_by INTEGER NOT NULL
);

-- Indexes for Performance
CREATE INDEX cop_work_requests_n1 ON cop_work_requests(client_id);
CREATE INDEX cop_work_requests_n2 ON cop_work_requests(location_id);
CREATE INDEX cop_work_requests_n3 ON cop_work_requests(status);

CREATE INDEX cop_work_request_invoices_n1 ON cop_work_request_invoices(work_request_id);
CREATE INDEX cop_work_request_invoices_n2 ON cop_work_request_invoices(invoice_type);
CREATE INDEX cop_work_request_invoices_n3 ON cop_work_request_invoices(invoice_status);
CREATE INDEX cop_work_request_invoices_n4 ON cop_work_request_invoices(invoice_period_start_date, invoice_period_end_date);


INSERT INTO wv_roles(role_code, role_name, description, created_at, created_by, updated_at,
    updated_by, start_date)
    VALUES ('CLIENT', 'Client', 'Client role', NOW(), 'system', NOW(), 'system', NOW());

INSERT INTO wv_roles(role_code, role_name, description, created_at, created_by, updated_at,
    updated_by, start_date)
    VALUES ('WORK_COORDINATOR', 'Work Coordinator', 'Work Coordinator role', NOW(), 'system', NOW(), 'system', NOW());

INSERT INTO wv_roles(role_code, role_name, description, created_at, created_by, updated_at,
    updated_by, start_date)
    VALUES ('SENIOR_WORK_COORDINATOR', 'Senior Work Coordinator', 'Senior Work Coordinator role', NOW(), 'system', NOW(), 'system', NOW());

INSERT INTO wv_roles(role_code, role_name, description, created_at, created_by, updated_at,
    updated_by, start_date)
    VALUES ('AFFILIATE_COORDINATOR', 'Affiliate Coordinator', 'Affiliate Coordinator role', NOW(), 'system', NOW(), 'system', NOW());

INSERT INTO wv_roles(role_code, role_name, description, created_at, created_by, updated_at,
    updated_by, start_date)
    VALUES ('AFFILIATE', 'Affiliate', 'Affiliate role', NOW(), 'system', NOW(), 'system', NOW());

INSERT INTO wv_user_roles(role_code, user_name, created_at, created_by, updated_at, updated_by, start_date)
    VALUES ('WORK_COORDINATOR', 'admin', NOW(), 'system', NOW(), 'system', NOW());
