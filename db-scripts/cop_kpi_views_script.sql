-- Drop script for all Customer Ordering Portal KPI views
-- Execute this script to remove all views before recreating them

-- Metro One Dashboard Views
DROP VIEW IF EXISTS cop_metro_work_request_volume_v;
DROP VIEW IF EXISTS cop_metro_financial_performance_v;
DROP VIEW IF EXISTS cop_metro_operational_efficiency_v;
DROP VIEW IF EXISTS cop_metro_affiliate_management_v;
DROP VIEW IF EXISTS cop_metro_client_satisfaction_v;
DROP VIEW IF EXISTS cop_metro_pending_bids_v;
DROP VIEW IF EXISTS cop_metro_active_contracts_v;
DROP VIEW IF EXISTS cop_metro_invoice_overview_v;
DROP VIEW IF EXISTS cop_metro_request_bid_comparison_v;
DROP VIEW IF EXISTS cop_metro_historical_comparisons_v;

-- Client Dashboard Views
DROP VIEW IF EXISTS cop_client_request_status_v;
DROP VIEW IF EXISTS cop_client_financial_insights_v;
DROP VIEW IF EXISTS cop_client_guard_coverage_v;
DROP VIEW IF EXISTS cop_client_request_performance_v;
DROP VIEW IF EXISTS cop_client_location_intelligence_v;
DROP VIEW IF EXISTS cop_client_active_contracts_v;
DROP VIEW IF EXISTS cop_client_invoice_summary_v;
DROP VIEW IF EXISTS cop_client_historical_comparisons_v;

-- Affiliate Dashboard Views
DROP VIEW IF EXISTS cop_affiliate_work_opportunity_v;
DROP VIEW IF EXISTS cop_affiliate_financial_performance_v;
DROP VIEW IF EXISTS cop_affiliate_work_efficiency_v;
DROP VIEW IF EXISTS cop_affiliate_guard_type_analysis_v;
DROP VIEW IF EXISTS cop_affiliate_relationship_strength_v;
DROP VIEW IF EXISTS cop_affiliate_active_contracts_v;
DROP VIEW IF EXISTS cop_affiliate_invoice_status_v;
DROP VIEW IF EXISTS cop_affiliate_pending_bids_v;
DROP VIEW IF EXISTS cop_affiliate_request_bid_comparison_v;
DROP VIEW IF EXISTS cop_affiliate_historical_comparisons_v;

-- Verify drops were successful
SELECT table_name 
FROM information_schema.views 
WHERE table_schema = 'public' 
AND table_name LIKE 'cop\_v\_%' ESCAPE '\';

-- ============================================================
-- METRO ONE DASHBOARD VIEWS
-- ============================================================

-- 1. Work Request Volume & Status
CREATE OR REPLACE VIEW cop_metro_work_request_volume_v AS
SELECT
    DATE_TRUNC('month', wr.creation_date) AS month,
    wr.status,
    COUNT(*) AS request_count,
    l.region,
    wr.work_duration
FROM 
    cop_work_requests wr
JOIN 
    cop_locations l ON wr.location_id = l.location_id
GROUP BY 
    DATE_TRUNC('month', wr.creation_date),
    wr.status,
    l.region,
    wr.work_duration;

-- 2. Financial Performance
CREATE OR REPLACE VIEW cop_metro_financial_performance_v AS
SELECT
    DATE_TRUNC('month', wr.creation_date) AS month,
    wr.work_duration,
    COUNT(*) AS request_count,
    SUM(wr.client_bill_rate * 
        (SELECT SUM(guards_required * 
                    EXTRACT(EPOCH FROM (end_time - start_time))/3600)
         FROM cop_work_request_shifts
         WHERE work_request_id = wr.work_request_id)) AS total_client_billing,
    SUM(COALESCE(wr.affiliate_bill_rate, 0) * 
        (SELECT SUM(guards_required * 
                    EXTRACT(EPOCH FROM (end_time - start_time))/3600)
         FROM cop_work_request_shifts
         WHERE work_request_id = wr.work_request_id)) AS total_affiliate_cost,
    SUM((wr.client_bill_rate - COALESCE(wr.affiliate_bill_rate, 0)) * 
        (SELECT SUM(guards_required * 
                    EXTRACT(EPOCH FROM (end_time - start_time))/3600)
         FROM cop_work_request_shifts
         WHERE work_request_id = wr.work_request_id)) AS profit_margin,
    AVG(CASE WHEN wr.affiliate_bill_rate > 0 
             THEN (wr.client_bill_rate / wr.affiliate_bill_rate - 1) * 100 
             ELSE NULL END) AS avg_markup_percentage
FROM 
    cop_work_requests wr
WHERE 
    wr.status IN ('completed', 'invoicing')
GROUP BY 
    DATE_TRUNC('month', wr.creation_date),
    wr.work_duration;

-- 3. Operational Efficiency
CREATE OR REPLACE VIEW cop_metro_operational_efficiency_v AS
SELECT
    DATE_TRUNC('month', wr.creation_date) AS month,
    AVG(EXTRACT(EPOCH FROM (
        (SELECT MIN(bid_date) 
         FROM cop_work_request_bidding 
         WHERE work_request_id = wr.work_request_id) - wr.creation_date))/86400) AS avg_days_to_bid,
    AVG(EXTRACT(EPOCH FROM (wr.start_date - 
        (SELECT MIN(creation_date) 
         FROM cop_work_request_bidding 
         WHERE work_request_id = wr.work_request_id AND bid_status = 'accepted')))/86400) 
        AS avg_days_bid_to_start,
    COUNT(CASE WHEN wr.status = 'completed' THEN 1 ELSE NULL END) * 100.0 / 
        NULLIF(COUNT(*), 0) AS completion_rate,
    COUNT(CASE WHEN wr.status = 'cancelled' THEN 1 ELSE NULL END) * 100.0 / 
        NULLIF(COUNT(*), 0) AS cancellation_rate
FROM 
    cop_work_requests wr
GROUP BY 
    DATE_TRUNC('month', wr.creation_date);

-- 4. Affiliate Management
CREATE OR REPLACE VIEW cop_metro_affiliate_management_v AS
SELECT
    a.affiliate_id,
    a.affiliate_name,
    aos.state_code,
    COUNT(DISTINCT wr.work_request_id) AS total_work_requests,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'accepted' THEN wr.work_request_id ELSE NULL END) AS accepted_requests,
    AVG(EXTRACT(EPOCH FROM (wrb.bid_date - wr.creation_date))/3600) AS avg_response_time_hours,
    COUNT(DISTINCT CASE WHEN wr.status = 'completed' THEN wr.work_request_id ELSE NULL END) * 100.0 / 
        NULLIF(COUNT(DISTINCT CASE WHEN wrb.bid_status = 'accepted' THEN wr.work_request_id ELSE NULL END), 0) AS completion_rate
FROM 
    cop_affiliates a
LEFT JOIN 
    cop_affiliate_operating_states aos ON a.affiliate_id = aos.affiliate_id
LEFT JOIN 
    cop_work_requests wr ON a.affiliate_id = wr.affiliate_id
LEFT JOIN 
    cop_work_request_bidding wrb ON wr.work_request_id = wrb.work_request_id AND wrb.affiliate_id = a.affiliate_id
WHERE 
    a.account_status = 'active'
GROUP BY 
    a.affiliate_id, a.affiliate_name, aos.state_code;

-- 5. Client Satisfaction & Retention (Fixed version without window functions)
CREATE OR REPLACE VIEW cop_metro_client_satisfaction_v AS
WITH monthly_requests AS (
    SELECT
        c.client_id,
        c.client_name,
        DATE_TRUNC('month', wr.creation_date) AS month,
        COUNT(DISTINCT wr.work_request_id) AS total_requests,
        COUNT(DISTINCT CASE WHEN EXISTS (
            SELECT 1 FROM cop_work_request_bidding wrb 
            WHERE wrb.work_request_id = wr.work_request_id 
            AND wrb.bid_status = 'accepted') 
            THEN wr.work_request_id ELSE NULL END) AS accepted_requests
    FROM 
        cop_clients c
    LEFT JOIN 
        cop_work_requests wr ON c.client_id = wr.client_id
    GROUP BY 
        c.client_id, c.client_name, DATE_TRUNC('month', wr.creation_date)
),
monthly_client_counts AS (
    SELECT
        month,
        COUNT(DISTINCT client_id) AS total_clients,
        COUNT(DISTINCT CASE WHEN client_id IN (
            SELECT DISTINCT mr2.client_id 
            FROM monthly_requests mr2 
            WHERE mr2.month = mr.month - INTERVAL '1 month')
            THEN client_id ELSE NULL END) AS returning_clients
    FROM 
        monthly_requests mr
    GROUP BY 
        month
)
SELECT
    mr.client_id,
    mr.client_name,
    mr.month,
    mr.total_requests,
    mr.accepted_requests,
    CASE WHEN mr.total_requests > 0 
         THEN mr.accepted_requests * 100.0 / mr.total_requests 
         ELSE NULL END AS acceptance_rate,
    mcc.total_clients,
    mcc.returning_clients
FROM 
    monthly_requests mr
JOIN 
    monthly_client_counts mcc ON mr.month = mcc.month;

-- 6. Pending Bids
CREATE OR REPLACE VIEW cop_metro_pending_bids_v AS
SELECT
    DATE_TRUNC('month', wrb.bid_date) AS month,
    l.region,
    c.client_name,
    COUNT(*) AS pending_bid_count,
    AVG(EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - wrb.bid_date))/86400) AS avg_pending_days
FROM 
    cop_work_request_bidding wrb
JOIN 
    cop_work_requests wr ON wrb.work_request_id = wr.work_request_id
JOIN 
    cop_locations l ON wr.location_id = l.location_id
JOIN 
    cop_clients c ON wr.client_id = c.client_id
WHERE 
    wrb.bid_status = 'pending'
GROUP BY 
    DATE_TRUNC('month', wrb.bid_date),
    l.region,
    c.client_name;

-- 7. Active Contracts
CREATE OR REPLACE VIEW cop_metro_active_contracts_v AS
SELECT
    DATE_TRUNC('month', CURRENT_DATE) AS month,
    l.region,
    gt.category AS guard_type_category,
    COUNT(*) AS active_contract_count,
    COUNT(CASE WHEN wr.end_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days' 
               THEN 1 ELSE NULL END) AS contracts_ending_soon
FROM 
    cop_work_requests wr
JOIN 
    cop_locations l ON wr.location_id = l.location_id
JOIN 
    cop_guard_types gt ON wr.guard_type_id = gt.guard_type_id
WHERE 
    wr.status = 'active'
GROUP BY 
    DATE_TRUNC('month', CURRENT_DATE),
    l.region,
    gt.category;

-- 8. Total Invoices and Amount
CREATE OR REPLACE VIEW cop_metro_invoice_overview_v AS
SELECT
    DATE_TRUNC('month', wri.creation_date) AS month,
    wri.invoice_type,
    wri.invoice_status,
    COUNT(*) AS invoice_count,
    SUM(wri.total_amount) AS total_amount,
    AVG(CASE WHEN wri.invoice_status = 'paid'
             THEN EXTRACT(EPOCH FROM (wri.last_update_date - wri.creation_date))/86400
             ELSE NULL END) AS avg_days_to_payment
FROM 
    cop_work_request_invoices wri
GROUP BY 
    DATE_TRUNC('month', wri.creation_date),
    wri.invoice_type,
    wri.invoice_status;

-- 9. Work Requests vs Bids Month-over-Month
CREATE OR REPLACE VIEW cop_metro_request_bid_comparison_v AS
SELECT
    DATE_TRUNC('month', wr.creation_date) AS month,
    COUNT(DISTINCT wr.work_request_id) AS total_requests,
    COUNT(DISTINCT wrb.bidding_id) AS total_bids,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'accepted' THEN wrb.bidding_id ELSE NULL END) AS accepted_bids,
    COUNT(DISTINCT wrb.bidding_id) * 100.0 / 
        NULLIF(COUNT(DISTINCT wr.work_request_id), 0) AS bid_per_request_ratio,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'accepted' THEN wrb.bidding_id ELSE NULL END) * 100.0 / 
        NULLIF(COUNT(DISTINCT wrb.bidding_id), 0) AS bid_win_rate,
    AVG(EXTRACT(EPOCH FROM (
        (SELECT MIN(bid_date) FROM cop_work_request_bidding WHERE work_request_id = wr.work_request_id) - 
        wr.creation_date))/3600) AS avg_hours_to_first_bid
FROM 
    cop_work_requests wr
LEFT JOIN 
    cop_work_request_bidding wrb ON wr.work_request_id = wrb.work_request_id
GROUP BY 
    DATE_TRUNC('month', wr.creation_date);

-- 10. Historical Comparisons - Metro One (Fixed version without window functions)
CREATE OR REPLACE VIEW cop_metro_historical_comparisons_v AS
WITH monthly_metrics AS (
    SELECT
        DATE_TRUNC('month', wr.creation_date) AS month,
        COUNT(DISTINCT wr.work_request_id) AS request_count,
        COUNT(DISTINCT wrb.bidding_id) AS bid_count,
        COUNT(DISTINCT CASE WHEN wr.status = 'active' THEN wr.work_request_id ELSE NULL END) AS active_count,
        SUM(wri.total_amount) AS revenue
    FROM 
        cop_work_requests wr
    LEFT JOIN 
        cop_work_request_bidding wrb ON wr.work_request_id = wrb.work_request_id
    LEFT JOIN 
        cop_work_request_invoices wri ON wr.work_request_id = wri.work_request_id AND wri.invoice_type = 'client'
    GROUP BY 
        DATE_TRUNC('month', wr.creation_date)
)
SELECT
    current.month,
    current.request_count,
    current.bid_count,
    current.active_count,
    current.revenue,
    -- MoM comparisons
    prev_month.request_count AS prev_month_request_count,
    CASE WHEN prev_month.request_count > 0 
         THEN (current.request_count - prev_month.request_count) * 100.0 / prev_month.request_count 
         ELSE NULL END AS mom_request_change,
    CASE WHEN prev_month.bid_count > 0 
         THEN (current.bid_count - prev_month.bid_count) * 100.0 / prev_month.bid_count 
         ELSE NULL END AS mom_bid_change,
    CASE WHEN prev_month.active_count > 0 
         THEN (current.active_count - prev_month.active_count) * 100.0 / prev_month.active_count 
         ELSE NULL END AS mom_active_change,
    CASE WHEN prev_month.revenue > 0 
         THEN (current.revenue - prev_month.revenue) * 100.0 / prev_month.revenue 
         ELSE NULL END AS mom_revenue_change,
    -- QoQ comparisons
    prev_quarter.request_count AS prev_quarter_request_count,
    CASE WHEN prev_quarter.request_count > 0 
         THEN (current.request_count - prev_quarter.request_count) * 100.0 / prev_quarter.request_count 
         ELSE NULL END AS qoq_request_change,
    -- YoY comparisons
    prev_year.request_count AS prev_year_request_count,
    CASE WHEN prev_year.request_count > 0 
         THEN (current.request_count - prev_year.request_count) * 100.0 / prev_year.request_count 
         ELSE NULL END AS yoy_request_change,
    CASE WHEN prev_year.revenue > 0 
         THEN (current.revenue - prev_year.revenue) * 100.0 / prev_year.revenue 
         ELSE NULL END AS yoy_revenue_change
FROM 
    monthly_metrics current
LEFT JOIN 
    monthly_metrics prev_month ON current.month = prev_month.month + INTERVAL '1 month'
LEFT JOIN 
    monthly_metrics prev_quarter ON current.month = prev_quarter.month + INTERVAL '3 months'
LEFT JOIN 
    monthly_metrics prev_year ON current.month = prev_year.month + INTERVAL '1 year';

-- ============================================================
-- CLIENT DASHBOARD VIEWS
-- ============================================================

-- 1. Request Status Overview
CREATE OR REPLACE VIEW cop_client_request_status_v AS
SELECT
    wr.client_id,
    c.client_name,
    wr.status,
    COUNT(*) AS request_count,
    MIN(wr.start_date) AS earliest_start_date,
    MAX(COALESCE(wr.end_date, '9999-12-31'::DATE)) AS latest_end_date
FROM 
    cop_work_requests wr
JOIN 
    cop_clients c ON wr.client_id = c.client_id
GROUP BY 
    wr.client_id,
    c.client_name,
    wr.status;

-- 2. Financial Insights
CREATE OR REPLACE VIEW cop_client_financial_insights_v AS
SELECT
    wr.client_id,
    c.client_name,
    DATE_TRUNC('month', wr.creation_date) AS month,
    wr.location_id,
    l.store_number,
    gt.category AS guard_type,
    SUM(wr.client_bill_rate * 
        (SELECT SUM(guards_required * 
                    EXTRACT(EPOCH FROM (end_time - start_time))/3600)
         FROM cop_work_request_shifts
         WHERE work_request_id = wr.work_request_id)) AS total_spend,
    AVG(wr.client_bill_rate) AS avg_hourly_rate,
    COUNT(DISTINCT wr.work_request_id) AS request_count
FROM 
    cop_work_requests wr
JOIN 
    cop_clients c ON wr.client_id = c.client_id
JOIN 
    cop_locations l ON wr.location_id = l.location_id
JOIN 
    cop_guard_types gt ON wr.guard_type_id = gt.guard_type_id
GROUP BY 
    wr.client_id,
    c.client_name,
    DATE_TRUNC('month', wr.creation_date),
    wr.location_id,
    l.store_number,
    gt.category;

-- 3. Guard Coverage
CREATE OR REPLACE VIEW cop_client_guard_coverage_v AS
SELECT
    wr.client_id,
    c.client_name,
    l.location_id,
    l.store_number,
    gt.category AS guard_type,
    SUM(wrs.guards_required * 
        EXTRACT(EPOCH FROM (wrs.end_time - wrs.start_time))/3600) AS total_guard_hours,
    COUNT(DISTINCT wrs.shift_id) AS total_shifts
FROM 
    cop_work_requests wr
JOIN 
    cop_clients c ON wr.client_id = c.client_id
JOIN 
    cop_locations l ON wr.location_id = l.location_id
JOIN 
    cop_guard_types gt ON wr.guard_type_id = gt.guard_type_id
JOIN 
    cop_work_request_shifts wrs ON wr.work_request_id = wrs.work_request_id
WHERE 
    wr.status IN ('active', 'completed', 'invoicing')
GROUP BY 
    wr.client_id,
    c.client_name,
    l.location_id,
    l.store_number,
    gt.category;

-- 4. Request Performance
CREATE OR REPLACE VIEW cop_client_request_performance_v AS
SELECT
    wr.client_id,
    c.client_name,
    DATE_TRUNC('month', wr.creation_date) AS month,
    COUNT(DISTINCT wr.work_request_id) AS total_requests,
    AVG(EXTRACT(EPOCH FROM (
        (SELECT MIN(bid_date) 
         FROM cop_work_request_bidding 
         WHERE work_request_id = wr.work_request_id) - wr.creation_date))/86400) AS avg_days_to_bid,
    COUNT(DISTINCT CASE WHEN EXISTS (
        SELECT 1 FROM cop_work_request_bidding wrb 
        WHERE wrb.work_request_id = wr.work_request_id AND wrb.bid_status = 'accepted')
        THEN wr.work_request_id ELSE NULL END) * 100.0 / 
        NULLIF(COUNT(DISTINCT wr.work_request_id), 0) AS approval_rate,
    COUNT(DISTINCT CASE WHEN wr.status = 'cancelled' 
                         THEN wr.work_request_id ELSE NULL END) * 100.0 / 
        NULLIF(COUNT(DISTINCT wr.work_request_id), 0) AS cancellation_rate
FROM 
    cop_work_requests wr
JOIN 
    cop_clients c ON wr.client_id = c.client_id
GROUP BY 
    wr.client_id,
    c.client_name,
    DATE_TRUNC('month', wr.creation_date);

-- 5. Location Intelligence
CREATE OR REPLACE VIEW cop_client_location_intelligence_v AS
SELECT
    wr.client_id,
    c.client_name,
    l.location_id,
    l.store_number,
    COUNT(DISTINCT wr.work_request_id) AS total_requests,
    SUM(wr.client_bill_rate * 
        (SELECT SUM(guards_required * 
                    EXTRACT(EPOCH FROM (end_time - start_time))/3600)
         FROM cop_work_request_shifts
         WHERE work_request_id = wr.work_request_id)) AS total_spend,
    SUM((SELECT SUM(guards_required * 
                  EXTRACT(EPOCH FROM (end_time - start_time))/3600)
        FROM cop_work_request_shifts
        WHERE work_request_id = wr.work_request_id)) AS total_hours
FROM 
    cop_work_requests wr
JOIN 
    cop_clients c ON wr.client_id = c.client_id
JOIN 
    cop_locations l ON wr.location_id = l.location_id
GROUP BY 
    wr.client_id,
    c.client_name,
    l.location_id,
    l.store_number;

-- 6. Client Active Contracts
CREATE OR REPLACE VIEW cop_client_active_contracts_v AS
SELECT
    wr.client_id,
    c.client_name,
    COUNT(DISTINCT CASE WHEN wr.status = 'active' 
                         THEN wr.work_request_id ELSE NULL END) AS active_contracts,
    COUNT(DISTINCT CASE WHEN wr.status = 'pending_contract' 
                         THEN wr.work_request_id ELSE NULL END) AS pending_contracts,
    COUNT(DISTINCT CASE WHEN wr.status = 'active' AND 
                          wr.end_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days' 
                         THEN wr.work_request_id ELSE NULL END) AS contracts_ending_soon
FROM 
    cop_work_requests wr
JOIN 
    cop_clients c ON wr.client_id = c.client_id
GROUP BY 
    wr.client_id,
    c.client_name;

-- 7. Client Invoice Summary
CREATE OR REPLACE VIEW cop_client_invoice_summary_v AS
SELECT
    wri.client_id,
    c.client_name,
    DATE_TRUNC('month', wri.creation_date) AS month,
    wri.invoice_status,
    COUNT(*) AS invoice_count,
    SUM(wri.total_amount) AS total_amount
FROM 
    cop_work_request_invoices wri
JOIN 
    cop_clients c ON wri.client_id = c.client_id
WHERE 
    wri.invoice_type = 'client'
GROUP BY 
    wri.client_id,
    c.client_name,
    DATE_TRUNC('month', wri.creation_date),
    wri.invoice_status;

-- 8. Client Historical Comparisons
CREATE OR REPLACE VIEW cop_client_historical_comparisons_v AS
WITH monthly_metrics AS (
    SELECT
        wr.client_id,
        c.client_name,
        DATE_TRUNC('month', wr.creation_date) AS month,
        COUNT(DISTINCT wr.work_request_id) AS request_count,
        SUM((SELECT SUM(guards_required * 
                        EXTRACT(EPOCH FROM (end_time - start_time))/3600)
             FROM cop_work_request_shifts
             WHERE work_request_id = wr.work_request_id)) AS total_hours,
        SUM(wri.total_amount) AS total_spend
    FROM 
        cop_work_requests wr
    JOIN 
        cop_clients c ON wr.client_id = c.client_id
    LEFT JOIN 
        cop_work_request_invoices wri ON wr.work_request_id = wri.work_request_id AND wri.invoice_type = 'client'
    GROUP BY 
        wr.client_id,
        c.client_name,
        DATE_TRUNC('month', wr.creation_date)
)
SELECT
    current.client_id,
    current.client_name,
    current.month,
    current.request_count,
    current.total_hours,
    current.total_spend,
    -- MoM comparisons
    prev_month.request_count AS prev_month_request_count,
    CASE WHEN prev_month.request_count > 0 
         THEN (current.request_count - prev_month.request_count) * 100.0 / prev_month.request_count 
         ELSE NULL END AS mom_request_change,
    CASE WHEN prev_month.total_hours > 0 
         THEN (current.total_hours - prev_month.total_hours) * 100.0 / prev_month.total_hours 
         ELSE NULL END AS mom_hours_change,
    CASE WHEN prev_month.total_spend > 0 
         THEN (current.total_spend - prev_month.total_spend) * 100.0 / prev_month.total_spend 
         ELSE NULL END AS mom_spend_change,
    -- YoY comparisons
    prev_year.request_count AS prev_year_request_count,
    CASE WHEN prev_year.request_count > 0 
         THEN (current.request_count - prev_year.request_count) * 100.0 / prev_year.request_count 
         ELSE NULL END AS yoy_request_change,
    CASE WHEN prev_year.total_spend > 0 
         THEN (current.total_spend - prev_year.total_spend) * 100.0 / prev_year.total_spend 
         ELSE NULL END AS yoy_spend_change
FROM 
    monthly_metrics current
LEFT JOIN 
    monthly_metrics prev_month ON current.client_id = prev_month.client_id AND 
                                current.month = prev_month.month + INTERVAL '1 month'
LEFT JOIN 
    monthly_metrics prev_year ON current.client_id = prev_year.client_id AND 
                              current.month = prev_year.month + INTERVAL '1 year';

-- ============================================================
-- AFFILIATE DASHBOARD VIEWS
-- ============================================================

-- 1. Work Opportunity Overview
CREATE OR REPLACE VIEW cop_affiliate_work_opportunity_v AS
SELECT
    wrb.affiliate_id,
    a.affiliate_name,
    DATE_TRUNC('month', wrb.bid_date) AS month,
    COUNT(DISTINCT wrb.bidding_id) AS total_bids,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'accepted' 
                         THEN wrb.bidding_id ELSE NULL END) AS accepted_bids,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'accepted' 
                         THEN wrb.bidding_id ELSE NULL END) * 100.0 / 
        NULLIF(COUNT(DISTINCT wrb.bidding_id), 0) AS win_rate,
    l.state_province,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'pending' 
                         THEN wrb.bidding_id ELSE NULL END) AS pending_bids
FROM 
    cop_work_request_bidding wrb
JOIN 
    cop_affiliates a ON wrb.affiliate_id = a.affiliate_id
JOIN 
    cop_work_requests wr ON wrb.work_request_id = wr.work_request_id
JOIN 
    cop_locations l ON wr.location_id = l.location_id
GROUP BY 
    wrb.affiliate_id,
    a.affiliate_name,
    DATE_TRUNC('month', wrb.bid_date),
    l.state_province;

-- 2. Financial Performance
CREATE OR REPLACE VIEW cop_affiliate_financial_performance_v AS
SELECT
    wri.affiliate_id,
    a.affiliate_name,
    DATE_TRUNC('month', wri.creation_date) AS month,
    gt.category AS guard_type,
    COUNT(*) AS invoice_count,
    SUM(wri.total_amount) AS total_revenue,
    SUM(CASE WHEN wri.invoice_status = 'paid' 
             THEN wri.total_amount ELSE 0 END) AS paid_revenue,
    SUM(CASE WHEN wri.invoice_status IN ('submitted', 'approved') AND wri.invoice_status != 'paid' 
             THEN wri.total_amount ELSE 0 END) AS pending_revenue,
    AVG(wr.affiliate_bill_rate) AS avg_hourly_rate
FROM 
    cop_work_request_invoices wri
JOIN 
    cop_affiliates a ON wri.affiliate_id = a.affiliate_id
JOIN 
    cop_work_requests wr ON wri.work_request_id = wr.work_request_id
JOIN 
    cop_guard_types gt ON wr.guard_type_id = gt.guard_type_id
WHERE 
    wri.invoice_type = 'affiliate'
GROUP BY 
    wri.affiliate_id,
    a.affiliate_name,
    DATE_TRUNC('month', wri.creation_date),
    gt.category;

-- 3. Work Request Efficiency
CREATE OR REPLACE VIEW cop_affiliate_work_efficiency_v AS
SELECT
    wrb.affiliate_id,
    a.affiliate_name,
    DATE_TRUNC('month', wrb.bid_date) AS month,
    AVG(EXTRACT(EPOCH FROM (wrb.bid_date - wr.creation_date))/3600) AS avg_response_hours,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'accepted' 
                         THEN wrb.bidding_id ELSE NULL END) * 100.0 / 
        NULLIF(COUNT(DISTINCT wrb.bidding_id), 0) AS bid_acceptance_rate,
    COUNT(DISTINCT CASE WHEN wr.status = 'completed' AND wrb.bid_status = 'accepted' 
                         THEN wr.work_request_id ELSE NULL END) * 100.0 / 
        NULLIF(COUNT(DISTINCT CASE WHEN wrb.bid_status = 'accepted' 
                                  THEN wr.work_request_id ELSE NULL END), 0) AS work_fulfillment_rate
FROM 
    cop_work_request_bidding wrb
JOIN 
    cop_affiliates a ON wrb.affiliate_id = a.affiliate_id
JOIN 
    cop_work_requests wr ON wrb.work_request_id = wr.work_request_id
GROUP BY 
    wrb.affiliate_id,
    a.affiliate_name,
    DATE_TRUNC('month', wrb.bid_date);

-- 4. Guard Type Analysis
CREATE OR REPLACE VIEW cop_affiliate_guard_type_analysis_v AS
SELECT
    wrb.affiliate_id,
    a.affiliate_name,
    gt.category AS guard_type,
    COUNT(DISTINCT wrb.bidding_id) AS bid_count,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'accepted' 
                         THEN wrb.bidding_id ELSE NULL END) AS won_bid_count,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'accepted' 
                         THEN wrb.bidding_id ELSE NULL END) * 100.0 / 
        NULLIF(COUNT(DISTINCT wrb.bidding_id), 0) AS win_rate,
    AVG(wr.affiliate_bill_rate) AS avg_hourly_rate,
    SUM(CASE WHEN wrb.bid_status = 'accepted' 
             THEN (SELECT SUM(guards_required * 
                           EXTRACT(EPOCH FROM (end_time - start_time))/3600)
                   FROM cop_work_request_shifts
                   WHERE work_request_id = wr.work_request_id)
             ELSE 0 END) AS total_hours
FROM 
    cop_work_request_bidding wrb
JOIN 
    cop_affiliates a ON wrb.affiliate_id = a.affiliate_id
JOIN 
    cop_work_requests wr ON wrb.work_request_id = wr.work_request_id
JOIN 
    cop_guard_types gt ON wr.guard_type_id = gt.guard_type_id
GROUP BY 
    wrb.affiliate_id,
    a.affiliate_name,
    gt.category;

-- 5. Relationship Strength
CREATE OR REPLACE VIEW cop_affiliate_relationship_strength_v AS
SELECT
    wrb.affiliate_id,
    a.affiliate_name,
    wr.client_id,
    c.client_name,
    COUNT(DISTINCT wrb.bidding_id) AS total_bids,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'accepted' 
                         THEN wrb.bidding_id ELSE NULL END) AS accepted_bids,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'accepted' 
                         THEN wrb.bidding_id ELSE NULL END) * 100.0 / 
        NULLIF(COUNT(DISTINCT wrb.bidding_id), 0) AS acceptance_rate,
    COUNT(DISTINCT DATE_TRUNC('month', wrb.bid_date)) AS months_of_engagement,
    -- Using EXISTS without window functions
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM cop_work_request_bidding wrb2
            JOIN cop_work_requests wr2 ON wrb2.work_request_id = wr2.work_request_id
            WHERE wrb2.affiliate_id = wrb.affiliate_id 
            AND wr2.client_id = wr.client_id
            AND wrb2.bid_date > NOW() - INTERVAL '3 months'
            AND wrb2.bid_status = 'accepted'
        ) THEN TRUE
        ELSE FALSE
    END AS is_active_relationship
FROM 
    cop_work_request_bidding wrb
JOIN 
    cop_affiliates a ON wrb.affiliate_id = a.affiliate_id
JOIN 
    cop_work_requests wr ON wrb.work_request_id = wr.work_request_id
JOIN 
    cop_clients c ON wr.client_id = c.client_id
GROUP BY 
    wrb.affiliate_id,
    a.affiliate_name,
    wr.client_id,
    c.client_name;

-- 6. Affiliate Active Contracts
CREATE OR REPLACE VIEW cop_affiliate_active_contracts_v AS
SELECT
    wr.affiliate_id,
    a.affiliate_name,
    COUNT(DISTINCT CASE WHEN wr.status = 'active' 
                         THEN wr.work_request_id ELSE NULL END) AS active_contracts,
    COUNT(DISTINCT CASE WHEN wr.status = 'pending_contract' 
                         THEN wr.work_request_id ELSE NULL END) AS pending_contracts,
    -- Using correlated subquery instead of window function
    (SELECT COUNT(DISTINCT wrs.shift_id) 
     FROM cop_work_request_shifts wrs
     WHERE wrs.work_request_id IN (
         SELECT wr2.work_request_id 
         FROM cop_work_requests wr2
         WHERE wr2.affiliate_id = wr.affiliate_id AND wr2.status = 'active'
     ) AND wrs.shift_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '7 days') AS upcoming_shifts_7days,
    SUM(CASE WHEN wr.status = 'active' 
             THEN (SELECT SUM(guards_required)
                   FROM cop_work_request_shifts
                   WHERE work_request_id = wr.work_request_id
                   AND shift_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '7 days')
             ELSE 0 END) AS upcoming_guard_count_7days
FROM 
    cop_work_requests wr
JOIN 
    cop_affiliates a ON wr.affiliate_id = a.affiliate_id
WHERE 
    wr.affiliate_id IS NOT NULL
GROUP BY 
    wr.affiliate_id,
    a.affiliate_name;

-- 7. Affiliate Invoice Status
CREATE OR REPLACE VIEW cop_affiliate_invoice_status_v AS
SELECT
    wri.affiliate_id,
    a.affiliate_name,
    DATE_TRUNC('month', wri.creation_date) AS month,
    wri.invoice_status,
    COUNT(*) AS invoice_count,
    SUM(wri.total_amount) AS total_amount,
    COUNT(CASE WHEN wri.invoice_status = 'submitted' THEN 1 ELSE NULL END) AS submitted_invoices,
    COUNT(CASE WHEN wri.invoice_status = 'approved' THEN 1 ELSE NULL END) AS approved_invoices,
    COUNT(CASE WHEN wri.invoice_status = 'paid' THEN 1 ELSE NULL END) AS paid_invoices,
    AVG(CASE WHEN wri.invoice_status = 'paid' 
             THEN EXTRACT(EPOCH FROM (wri.last_update_date - wri.creation_date))/86400 
             ELSE NULL END) AS avg_days_to_payment
FROM 
    cop_work_request_invoices wri
JOIN 
    cop_affiliates a ON wri.affiliate_id = a.affiliate_id
WHERE 
    wri.invoice_type = 'affiliate'
GROUP BY 
    wri.affiliate_id,
    a.affiliate_name,
    DATE_TRUNC('month', wri.creation_date),
    wri.invoice_status;

-- 8. Pending Bids for Affiliate
CREATE OR REPLACE VIEW cop_affiliate_pending_bids_v AS
SELECT
    wrb.affiliate_id,
    a.affiliate_name,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'pending' 
                         THEN wrb.bidding_id ELSE NULL END) AS pending_bids,
    AVG(CASE WHEN wrb.bid_status = 'pending' 
             THEN EXTRACT(EPOCH FROM (CURRENT_TIMESTAMP - wrb.bid_date))/86400 
             ELSE NULL END) AS avg_pending_days,
    wr.client_id,
    c.client_name,
    l.state_province,
    gt.category AS guard_type
FROM 
    cop_work_request_bidding wrb
JOIN 
    cop_affiliates a ON wrb.affiliate_id = a.affiliate_id
JOIN 
    cop_work_requests wr ON wrb.work_request_id = wr.work_request_id
JOIN 
    cop_clients c ON wr.client_id = c.client_id
JOIN 
    cop_locations l ON wr.location_id = l.location_id
JOIN 
    cop_guard_types gt ON wr.guard_type_id = gt.guard_type_id
WHERE 
    wrb.bid_status = 'pending'
GROUP BY 
    wrb.affiliate_id,
    a.affiliate_name,
    wr.client_id,
    c.client_name,
    l.state_province,
    gt.category;

-- 9. Work Requests vs Bids for Affiliate
CREATE OR REPLACE VIEW cop_affiliate_request_bid_comparison_v AS
SELECT
    wrb.affiliate_id,
    a.affiliate_name,
    DATE_TRUNC('month', wrb.bid_date) AS month,
    COUNT(DISTINCT wrb.bidding_id) AS total_bids,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'accepted' 
                         THEN wrb.bidding_id ELSE NULL END) AS accepted_bids,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'rejected' 
                         THEN wrb.bidding_id ELSE NULL END) AS rejected_bids,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'pending' 
                         THEN wrb.bidding_id ELSE NULL END) AS pending_bids,
    COUNT(DISTINCT CASE WHEN wrb.bid_status = 'accepted' 
                         THEN wrb.bidding_id ELSE NULL END) * 100.0 / 
        NULLIF(COUNT(DISTINCT wrb.bidding_id), 0) AS acceptance_rate,
    AVG(EXTRACT(EPOCH FROM (wrb.bid_date - wr.creation_date))/3600) AS avg_hours_to_bid
FROM 
    cop_work_request_bidding wrb
JOIN 
    cop_affiliates a ON wrb.affiliate_id = a.affiliate_id
JOIN 
    cop_work_requests wr ON wrb.work_request_id = wr.work_request_id
GROUP BY 
    wrb.affiliate_id,
    a.affiliate_name,
    DATE_TRUNC('month', wrb.bid_date);

-- 10. Affiliate Historical Comparisons
CREATE OR REPLACE VIEW cop_affiliate_historical_comparisons_v AS
WITH monthly_metrics AS (
    SELECT
        wrb.affiliate_id,
        a.affiliate_name,
        DATE_TRUNC('month', wrb.bid_date) AS month,
        COUNT(DISTINCT wrb.bidding_id) AS bid_count,
        COUNT(DISTINCT CASE WHEN wrb.bid_status = 'accepted' 
                             THEN wrb.bidding_id ELSE NULL END) AS accepted_bid_count,
        SUM(CASE WHEN wrb.bid_status = 'accepted' 
                 THEN (SELECT SUM(guards_required * 
                               EXTRACT(EPOCH FROM (end_time - start_time))/3600)
                      FROM cop_work_request_shifts
                      WHERE work_request_id = wr.work_request_id)
                 ELSE 0 END) AS total_hours,
        SUM(CASE WHEN wrb.bid_status = 'accepted' 
                 THEN (SELECT SUM(guards_required * 
                               EXTRACT(EPOCH FROM (end_time - start_time))/3600 * wr.affiliate_bill_rate)
                      FROM cop_work_request_shifts
                      WHERE work_request_id = wr.work_request_id)
                 ELSE 0 END) AS revenue
    FROM 
        cop_work_request_bidding wrb
    JOIN 
        cop_affiliates a ON wrb.affiliate_id = a.affiliate_id
    JOIN 
        cop_work_requests wr ON wrb.work_request_id = wr.work_request_id
    GROUP BY 
        wrb.affiliate_id,
        a.affiliate_name,
        DATE_TRUNC('month', wrb.bid_date)
)
SELECT
    current.affiliate_id,
    current.affiliate_name,
    current.month,
    current.bid_count,
    current.accepted_bid_count,
    current.total_hours,
    current.revenue,
    -- MoM comparisons
    prev_month.bid_count AS prev_month_bid_count,
    CASE WHEN prev_month.bid_count > 0 
         THEN (current.bid_count - prev_month.bid_count) * 100.0 / prev_month.bid_count 
         ELSE NULL END AS mom_bid_change,
    CASE WHEN prev_month.accepted_bid_count > 0 
         THEN (current.accepted_bid_count - prev_month.accepted_bid_count) * 100.0 / prev_month.accepted_bid_count 
         ELSE NULL END AS mom_accepted_bid_change,
    CASE WHEN prev_month.revenue > 0 
         THEN (current.revenue - prev_month.revenue) * 100.0 / prev_month.revenue 
         ELSE NULL END AS mom_revenue_change,
    -- QoQ comparisons
    prev_quarter.accepted_bid_count AS prev_quarter_accepted_bid_count,
    CASE WHEN prev_quarter.accepted_bid_count > 0 
         THEN (current.accepted_bid_count - prev_quarter.accepted_bid_count) * 100.0 / prev_quarter.accepted_bid_count 
         ELSE NULL END AS qoq_accepted_bid_change,
    -- YoY comparisons
    prev_year.bid_count AS prev_year_bid_count,
    CASE WHEN prev_year.bid_count > 0 
         THEN (current.bid_count - prev_year.bid_count) * 100.0 / prev_year.bid_count 
         ELSE NULL END AS yoy_bid_change,
    CASE WHEN prev_year.revenue > 0 
         THEN (current.revenue - prev_year.revenue) * 100.0 / prev_year.revenue 
         ELSE NULL END AS yoy_revenue_change
FROM 
    monthly_metrics current
LEFT JOIN 
    monthly_metrics prev_month ON current.affiliate_id = prev_month.affiliate_id AND 
                                current.month = prev_month.month + INTERVAL '1 month'
LEFT JOIN 
    monthly_metrics prev_quarter ON current.affiliate_id = prev_quarter.affiliate_id AND 
                                  current.month = prev_quarter.month + INTERVAL '3 months'
LEFT JOIN 
    monthly_metrics prev_year ON current.affiliate_id = prev_year.affiliate_id AND 
                              current.month = prev_year.month + INTERVAL '1 year';