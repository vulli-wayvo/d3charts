-- Customer Ordering Portal Sample Data Insert Scripts

-- 1. Users (Metro One employees)
INSERT INTO cop_users (user_id, first_name, last_name, email, roles, region, account_status, created_by, creation_date, last_update_date, last_updated_by)
VALUES
(1, 'Joe', 'Marchese', 'jmarchese@metroonelpsg.com',  ARRAY['user_administrator'], 'all_regions', 'Active', 1, '2024-01-15 09:00:00', '2024-01-15 09:00:00', 1),
(2, 'Chuck', 'Voleti', 'cvoleti@metroonelpsg.com',  ARRAY['user_administrator', 'work_coordinator'], 'all_regions', 'Active', 1, '2024-01-15 09:15:00', '2024-01-15 09:15:00', 1),
(3, 'Giselle', 'Mejia', 'gmejia@metroonelpsg.com', ARRAY['work_coordinator'], 'west', 'Active', 1, '2024-01-16 10:30:00', '2024-01-16 10:30:00', 1),
(4, 'Kyle', 'Bowman', 'kbowman@metroonelpsg.com', ARRAY['work_coordinator'], 'northeast', 'Active', 1, '2024-01-16 11:45:00', '2024-01-16 11:45:00', 1),
(5, 'Stephanie', 'De Martino', 'sdemartino@metroonelpsg.com',  ARRAY['senior_work_coordinator'], 'central_south', 'Active', 1, '2024-01-17 08:30:00', '2024-01-17 08:30:00', 1),
(6, 'Kaleb', 'James', 'kjames@metroonelpsg.com', ARRAY['user_administrator', 'logic_coordinator'], 'all_regions', 'Active', 1, '2024-01-17 09:45:00', '2024-01-17 09:45:00', 1),
(7, 'John', 'Tullouch', 'jtullouch@metroonelpsg.com', ARRAY['work_coordinator'], 'west', 'Active', 1, '2024-01-18 10:15:00', '2024-01-18 10:15:00', 1);

-- 2. User Permissions
INSERT INTO cop_user_permissions (permission_id, user_id, can_modify_user_accounts, can_create_work_requests, can_manage_work_requests, can_view_all_work_requests, can_modify_system_logic, created_by, creation_date, last_update_date, last_updated_by)
VALUES
('perm-1001', 1, TRUE, FALSE, FALSE, TRUE, TRUE, 1, '2024-01-15 09:00:00', '2024-01-15 09:00:00', 1),
('perm-1002', 2, TRUE, TRUE, TRUE, TRUE, TRUE, 1, '2024-01-15 09:15:00', '2024-01-15 09:15:00', 1),
('perm-1003', 3, FALSE, TRUE, TRUE, FALSE, FALSE, 1, '2024-01-16 10:30:00', '2024-01-16 10:30:00', 1),
('perm-1004', 4, FALSE, TRUE, TRUE, FALSE, FALSE, 1, '2024-01-16 11:45:00', '2024-01-16 11:45:00', 1),
('perm-1005', 5, FALSE, TRUE, TRUE, TRUE, FALSE, 1, '2024-01-17 08:30:00', '2024-01-17 08:30:00', 1),
('perm-1006', 6, TRUE, FALSE, FALSE, TRUE, TRUE, 1, '2024-01-17 09:45:00', '2024-01-17 09:45:00', 1),
('perm-1007', 7, FALSE, TRUE, TRUE, FALSE, FALSE, 1, '2024-01-18 10:15:00', '2024-01-18 10:15:00', 1);

-- 3. Guard Types
INSERT INTO cop_guard_types (guard_type_id, name, description, base_hourly_rate, overtime_multiplier, holiday_rate_multiplier, created_by, creation_date, last_update_date, last_updated_by)
VALUES
('gt-1001',  'Standard Unarmed Guard', 'Basic security guard for general duties', 18.50, 1.5, 2.0, 1, '2024-01-20 09:00:00', '2024-01-20 09:00:00', 1),
('gt-1002', 'Armed Security Officer', 'Armed security for high-risk areas', 25.75, 1.5, 2.0, 1, '2024-01-20 09:15:00', '2024-01-20 09:15:00', 1),
('gt-1003', 'Mobile Patrol Officer', 'Mobile security patrol using company vehicle', 22.00, 1.5, 2.0, 1, '2024-01-20 09:30:00', '2024-01-20 09:30:00', 1),
('gt-1004',  'Off-Duty Law Enforcement', 'Off-duty police officers providing security services', 35.00, 1.5, 2.0, 1, '2024-01-20 09:45:00', '2024-01-20 09:45:00', 1);

-- 5. Client Standard Rates
INSERT INTO cop_client_standard_rates (standard_rate_id, client_id, work_type, rate, created_by, creation_date, last_update_date, last_updated_by)
VALUES
('csr-1001', 'client-1001', 'Temporary', 28.50, 1, '2024-01-25 10:05:00', '2024-01-25 10:05:00', 1),
('csr-1002', 'client-1001', 'Permanent', 26.75, 1, '2024-01-25 10:05:00', '2024-01-25 10:05:00', 1),
('csr-1003', 'client-1001', 'Emergency', 35.00, 1, '2024-01-25 10:05:00', '2024-01-25 10:05:00', 1),
('csr-1004', 'client-1002', 'Temporary', 32.00, 1, '2024-01-25 10:35:00', '2024-01-25 10:35:00', 1),
('csr-1005', 'client-1002', 'Permanent', 30.50, 1, '2024-01-25 10:35:00', '2024-01-25 10:35:00', 1),
('csr-1006', 'client-1002', 'Emergency', 40.00, 1, '2024-01-25 10:35:00', '2024-01-25 10:35:00', 1),
('csr-1007', 'client-1003', 'Temporary', 29.00, 1, '2024-01-25 11:05:00', '2024-01-25 11:05:00', 1),
('csr-1008', 'client-1003', 'Permanent', 27.50, 1, '2024-01-25 11:05:00', '2024-01-25 11:05:00', 1),
('csr-1009', 'client-1003', 'Emergency', 37.50, 1, '2024-01-25 11:05:00', '2024-01-25 11:05:00', 1),
('csr-1010', 'client-1004', 'Temporary', 30.00, 1, '2024-01-25 11:35:00', '2024-01-25 11:35:00', 1),
('csr-1011', 'client-1004', 'Permanent', 28.00, 1, '2024-01-25 11:35:00', '2024-01-25 11:35:00', 1),
('csr-1012', 'client-1004', 'Emergency', 38.00, 1, '2024-01-25 11:35:00', '2024-01-25 11:35:00', 1),
('csr-1013', 'client-1005', 'Temporary', 31.00, 1, '2024-01-26 09:05:00', '2024-01-26 09:05:00', 1),
('csr-1014', 'client-1005', 'Permanent', 29.00, 1, '2024-01-26 09:05:00', '2024-01-26 09:05:00', 1),
('csr-1015', 'client-1005', 'Emergency', 39.00, 1, '2024-01-26 09:05:00', '2024-01-26 09:05:00', 1);

-- 6. Client Holidays
INSERT INTO cop_client_holidays (holiday_id, client_id, holiday_date, holiday_name, created_by, creation_date, last_update_date, last_updated_by)
VALUES
('ch-1001', 'client-1001', '2025-01-01', 'New Year''s Day',  1, '2024-01-25 10:10:00', '2024-01-25 10:10:00', 1),
('ch-1002', 'client-1001', '2025-05-26', 'Memorial Day',     1, '2024-01-25 10:10:00', '2024-01-25 10:10:00', 1),
('ch-1003', 'client-1001', '2025-07-04', 'Independence Day',  1, '2024-01-25 10:10:00', '2024-01-25 10:10:00', 1),
('ch-1004', 'client-1002', '2025-01-01', 'New Year''s Day',  1, '2024-01-25 10:40:00', '2024-01-25 10:40:00', 1),
('ch-1005', 'client-1002', '2025-05-26', 'Memorial Day',     1, '2024-01-25 10:40:00', '2024-01-25 10:40:00', 1),
('ch-1006', 'client-1002', '2025-07-04', 'Independence Day',  1, '2024-01-25 10:40:00', '2024-01-25 10:40:00', 1),
('ch-1007', 'client-1003', '2025-01-01', 'New Year''s Day',    1, '2024-01-25 11:10:00', '2024-01-25 11:10:00', 1),
('ch-1008', 'client-1003', '2025-12-25', 'Christmas Day',     1, '2024-01-25 11:10:00', '2024-01-25 11:10:00', 1),
('ch-1009', 'client-1004', '2025-01-01', 'New Year''s Day',  1, '2024-01-25 11:40:00', '2024-01-25 11:40:00', 1),
('ch-1010', 'client-1004', '2025-07-04', 'Independence Day',  1, '2024-01-25 11:40:00', '2024-01-25 11:40:00', 1),
('ch-1011', 'client-1004', '2025-11-27', 'Thanksgiving',     1, '2024-01-25 11:40:00', '2024-01-25 11:40:00', 1);


-- 9. Affiliate Operating States
INSERT INTO cop_affiliate_operating_states (operating_state_id, affiliate_id, state_code, created_by, creation_date, last_update_date, last_updated_by)
VALUES
('aos-1001', 'affiliate-1001', 'CA', 1, '2024-01-30 09:05:00', '2024-01-30 09:05:00', 1),
('aos-1002', 'affiliate-1001', 'OR', 1, '2024-01-30 09:05:00', '2024-01-30 09:05:00', 1),
('aos-1003', 'affiliate-1001', 'WA', 1, '2024-01-30 09:05:00', '2024-01-30 09:05:00', 1),
('aos-1004', 'affiliate-1002', 'NY', 1, '2024-01-30 09:35:00', '2024-01-30 09:35:00', 1),
('aos-1005', 'affiliate-1002', 'NJ', 1, '2024-01-30 09:35:00', '2024-01-30 09:35:00', 1),
('aos-1006', 'affiliate-1002', 'CT', 1, '2024-01-30 09:35:00', '2024-01-30 09:35:00', 1),
('aos-1007', 'affiliate-1003', 'TX', 1, '2024-01-30 10:05:00', '2024-01-30 10:05:00', 1),
('aos-1008', 'affiliate-1003', 'FL', 1, '2024-01-30 10:05:00', '2024-01-30 10:05:00', 1),
('aos-1009', 'affiliate-1003', 'GA', 1, '2024-01-30 10:05:00', '2024-01-30 10:05:00', 1),
('aos-1010', 'affiliate-1004', 'OH', 1, '2024-01-30 10:35:00', '2024-01-30 10:35:00', 1),
('aos-1011', 'affiliate-1004', 'MI', 1, '2024-01-30 10:35:00', '2024-01-30 10:35:00', 1),
('aos-1012', 'affiliate-1004', 'IL', 1, '2024-01-30 10:35:00', '2024-01-30 10:35:00', 1),
('aos-1013', 'affiliate-1005', 'AZ', 1, '2024-01-30 11:05:00', '2024-01-30 11:05:00', 1),
('aos-1014', 'affiliate-1005', 'NV', 1, '2024-01-30 11:05:00', '2024-01-30 11:05:00', 1),
('aos-1015', 'affiliate-1005', 'UT', 1, '2024-01-30 11:05:00', '2024-01-30 11:05:00', 1);

-- 10. Affiliate Guard Types
INSERT INTO cop_affiliate_guard_types (affiliate_guard_type_id, affiliate_id, guard_type_id, created_by, creation_date, last_update_date, last_updated_by)
VALUES
('agt-1001', 'affiliate-1001', 'gt-1001', 1, '2024-01-30 09:10:00', '2024-01-30 09:10:00', 1),
('agt-1002', 'affiliate-1001', 'gt-1002', 1, '2024-01-30 09:10:00', '2024-01-30 09:10:00', 1),
('agt-1003', 'affiliate-1001', 'gt-1003', 1, '2024-01-30 09:10:00', '2024-01-30 09:10:00', 1),
('agt-1004', 'affiliate-1002', 'gt-1001', 1, '2024-01-30 09:40:00', '2024-01-30 09:40:00', 1),
('agt-1005', 'affiliate-1002', 'gt-1004', 1, '2024-01-30 09:40:00', '2024-01-30 09:40:00', 1),
('agt-1006', 'affiliate-1003', 'gt-1001', 1, '2024-01-30 10:10:00', '2024-01-30 10:10:00', 1),
('agt-1007', 'affiliate-1003', 'gt-1002', 1, '2024-01-30 10:10:00', '2024-01-30 10:10:00', 1),
('agt-1008', 'affiliate-1004', 'gt-1001', 1, '2024-01-30 10:40:00', '2024-01-30 10:40:00', 1),
('agt-1009', 'affiliate-1004', 'gt-1003', 1, '2024-01-30 10:40:00', '2024-01-30 10:40:00', 1),
('agt-1010', 'affiliate-1005', 'gt-1001', 1, '2024-01-30 11:10:00', '2024-01-30 11:10:00', 1),
('agt-1011', 'affiliate-1005', 'gt-1002', 1, '2024-01-30 11:10:00', '2024-01-30 11:10:00', 1);


-- 13. Location Guard Types
INSERT INTO cop_location_guard_types (location_guard_type_id, location_id, guard_type_id, created_by, creation_date, last_update_date, last_updated_by)
VALUES
('lgt-1001', 'loc-1001', 'gt-1001', 1, '2024-02-01 09:05:00', '2024-02-01 09:05:00', 1),
('lgt-1002', 'loc-1002', 'gt-1001', 1, '2024-02-01 09:35:00', '2024-02-01 09:35:00', 1),
('lgt-1003', 'loc-1003', 'gt-1001', 1, '2024-02-01 10:05:00', '2024-02-01 10:05:00', 1),
('lgt-1004', 'loc-1003', 'gt-1002', 1, '2024-02-01 10:06:00', '2024-02-01 10:06:00', 1),
('lgt-1005', 'loc-1004', 'gt-1001', 1, '2024-02-01 10:35:00', '2024-02-01 10:35:00', 1),
('lgt-1006', 'loc-1004', 'gt-1002', 1, '2024-02-01 10:36:00', '2024-02-01 10:36:00', 1),
('lgt-1007', 'loc-1005', 'gt-1001', 1, '2024-02-01 11:05:00', '2024-02-01 11:05:00', 1),
('lgt-1008', 'loc-1006', 'gt-1001', 1, '2024-02-01 11:35:00', '2024-02-01 11:35:00', 1),
('lgt-1009', 'loc-1006', 'gt-1003', 1, '2024-02-01 11:36:00', '2024-02-01 11:36:00', 1),
('lgt-1010', 'loc-1007', 'gt-1001', 1, '2024-02-02 09:05:00', '2024-02-02 09:05:00', 1),
('lgt-1011', 'loc-1008', 'gt-1001', 1, '2024-02-02 09:35:00', '2024-02-02 09:35:00', 1),
('lgt-1012', 'loc-1008', 'gt-1002', 1, '2024-02-02 09:36:00', '2024-02-02 09:36:00', 1),
('lgt-1013', 'loc-1009', 'gt-1001', 1, '2024-02-02 10:05:00', '2024-02-02 10:05:00', 1),
('lgt-1014', 'loc-1010', 'gt-1001', 1, '2024-02-02 10:35:00', '2024-02-02 10:35:00', 1),
('lgt-1015', 'loc-1011', 'gt-1002', 1, '2024-02-02 11:05:00', '2024-02-02 11:05:00', 1),
('lgt-1016', 'loc-1012', 'gt-1001', 1, '2024-02-02 11:35:00', '2024-02-02 11:35:00', 1),
('lgt-1017', 'loc-1012', 'gt-1003', 1, '2024-02-02 11:36:00', '2024-02-02 11:36:00', 1);

-- 22. Billing Rates
INSERT INTO cop_billing_rates (billing_rate_id, rate_type, client_id, affiliate_id, base_rate, overtime_multiplier, holiday_multiplier, effective_start_date, effective_end_date, is_active, created_by, creation_date, last_update_date, last_updated_by)
VALUES
-- Client billing rates
('br-1001', 'Temporary', 'client-1001', NULL, 28.50, 1.5, 2.0, '2025-01-01', NULL, TRUE, 1, '2024-12-15 10:00:00', '2024-12-15 10:00:00', 1),
('br-1002', 'Permanent', 'client-1001', NULL, 26.75, 1.5, 2.0, '2025-01-01', NULL, TRUE, 1, '2024-12-15 10:00:00', '2024-12-15 10:00:00', 1),
('br-1003', 'Emergency', 'client-1001', NULL, 35.00, 1.5, 2.0, '2025-01-01', NULL, TRUE, 1, '2024-12-15 10:00:00', '2024-12-15 10:00:00', 1),
('br-1004', 'Temporary', 'client-1002', NULL, 32.00, 1.5, 2.0, '2025-01-01', NULL, TRUE, 1, '2024-12-15 11:00:00', '2024-12-15 11:00:00', 1),
('br-1005', 'Permanent', 'client-1002', NULL, 30.50, 1.5, 2.0, '2025-01-01', NULL, TRUE, 1, '2024-12-15 11:00:00', '2024-12-15 11:00:00', 1),
('br-1006', 'Emergency', 'client-1002', NULL, 40.00, 1.5, 2.0, '2025-01-01', NULL, TRUE, 1, '2024-12-15 11:00:00', '2024-12-15 11:00:00', 1),

-- Affiliate billing rates
('br-1007', 'Temporary', NULL, 'affiliate-1001', 22.00, 1.5, 2.0, '2025-01-01', NULL, TRUE, 1, '2024-12-16 10:00:00', '2024-12-16 10:00:00', 1),
('br-1008', 'Permanent', NULL, 'affiliate-1001', 21.00, 1.5, 2.0, '2025-01-01', NULL, TRUE, 1, '2024-12-16 10:00:00', '2024-12-16 10:00:00', 1),
('br-1009', 'Emergency', NULL, 'affiliate-1001', 27.50, 1.5, 2.0, '2025-01-01', NULL, TRUE, 1, '2024-12-16 10:00:00', '2024-12-16 10:00:00', 1),
('br-1010', 'Temporary', NULL, 'affiliate-1002', 24.50, 1.5, 2.0, '2025-01-01', NULL, TRUE, 1, '2024-12-16 11:00:00', '2024-12-16 11:00:00', 1),
('br-1011', 'Permanent', NULL, 'affiliate-1002', 23.50, 1.5, 2.0, '2025-01-01', NULL, TRUE, 1, '2024-12-16 11:00:00', '2024-12-16 11:00:00', 1),
('br-1012', 'Emergency', NULL, 'affiliate-1002', 31.00, 1.5, 2.0, '2025-01-01', NULL, TRUE, 1, '2024-12-16 11:00:00', '2024-12-16 11:00:00', 1);
