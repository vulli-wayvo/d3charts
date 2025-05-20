-- Affiliate Details View
CREATE OR REPLACE VIEW cop_affiliate_details_v AS
SELECT
    a.affiliate_id AS affiliate_id,
    a.affiliate_name AS affiliate_name,
    a.account_status AS account_status,
    a.net_terms AS net_terms,
    a.total_work_requests_bid AS total_work_requests_bid,
    a.successful_work_requests_bid AS successful_work_requests_bid,
    a.bid_acceptance_rate AS bid_acceptance_rate,
    a.docusign_id AS docusign_id,
    a.created_by AS created_by,
    a.creation_date AS creation_date,
    a.last_updated_by AS last_updated_by,
    a.last_update_date AS last_update_date,
    
    -- Guard Types
    (SELECT STRING_AGG(gt.name, ', ' ORDER BY gt.name)
     FROM cop_affiliate_guard_types agt
     JOIN cop_guard_types gt ON agt.guard_type_id = gt.guard_type_id
     WHERE agt.affiliate_id = a.affiliate_id) AS supported_guard_types,
    
    (SELECT COUNT(*)
     FROM cop_affiliate_guard_types agt
     WHERE agt.affiliate_id = a.affiliate_id) AS total_guard_types,
    
    -- Operating States
    (SELECT STRING_AGG(aos.state_code, ', ' ORDER BY aos.state_code)
     FROM cop_affiliate_operating_states aos
     WHERE aos.affiliate_id = a.affiliate_id) AS operating_states,
    
    (SELECT COUNT(*)
     FROM cop_affiliate_operating_states aos
     WHERE aos.affiliate_id = a.affiliate_id) AS total_operating_states,
    
    -- Contact Information
    (SELECT COUNT(*)
     FROM cop_contacts c
     WHERE c.reference_id = a.affiliate_id 
     AND c.reference_type = 'affiliate') AS total_contacts,
    
    (SELECT COUNT(*)
     FROM cop_contacts c
     WHERE c.reference_id = a.affiliate_id 
     AND c.reference_type = 'affiliate'
     AND c.account_status = 'active') AS active_contacts,
    
    (SELECT c.first_name || ' ' || c.last_name
     FROM cop_contacts c
     WHERE c.reference_id = a.affiliate_id 
     AND c.reference_type = 'affiliate'
     AND c.is_primary_contact = true
     LIMIT 1) AS primary_contact_name,
    
    (SELECT c.email
     FROM cop_contacts c
     WHERE c.reference_id = a.affiliate_id 
     AND c.reference_type = 'affiliate'
     AND c.is_primary_contact = true
     LIMIT 1) AS primary_contact_email
FROM 
    cop_affiliates a;