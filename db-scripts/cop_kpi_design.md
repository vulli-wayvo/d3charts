# KPI Dashboard Views Breakdown

I've created a comprehensive set of database views to support all the KPIs we discussed. Here's a breakdown of how these views align with the KPIs for each stakeholder:

## Metro One Dashboard Views

### Work Request Metrics

1. `cop_vw_metro_work_request_volume`: Tracks work request counts by status, region, and duration over time
2. `cop_vw_metro_pending_bids`: Shows pending bids by region and client with average waiting time
3. `cop_vw_metro_active_contracts`: Provides counts of active contracts by region and guard type
4. `cop_vw_metro_request_bid_comparison`: Compares work requests to bids submitted and accepted

### Financial Metrics

1. `cop_vw_metro_financial_performance`: Calculates revenue, costs, profit margins, and markup percentages
2. `cop_vw_metro_invoice_overview`: Tracks invoice counts, amounts, and payment timelines

### Operational Metrics

1. `cop_vw_metro_operational_efficiency`: Measures request-to-bid time, bid-to-start time, completion rates
2. `cop_vw_metro_affiliate_management`: Evaluates affiliate performance by response time and completion rate

### Client & Relationship Metrics

1. `cop_vw_metro_client_satisfaction`: Tracks client retention and bid acceptance rates
2. `cop_vw_metro_historical_comparisons`: Provides YoY/QoQ/MoM comparisons for key metrics

## Client Dashboard Views

### Request & Contract Metrics

1. `cop_vw_client_request_status`: Shows current status distribution of all client requests
2. `cop_vw_client_request_performance`: Measures fulfillment time and approval rates
3. `cop_vw_client_active_contracts`: Tracks active and pending contracts, including soon-to-expire

### Financial Metrics

1. `cop_vw_client_financial_insights`: Provides spend analysis by location and guard type
2. `cop_vw_client_invoice_summary`: Summarizes invoice counts and amounts by status

### Coverage & Location Metrics

1. `cop_vw_client_guard_coverage`: Measures guard hours by location and guard type
2. `cop_vw_client_location_intelligence`: Compares security coverage and spend across locations
3. `cop_vw_client_historical_comparisons`: Enables YoY/MoM comparisons across key metrics

## Affiliate Dashboard Views

### Work Opportunity Metrics

1. `cop_vw_affiliate_work_opportunity`: Tracks bid opportunities, win rates, and geographic distribution
2. `cop_vw_affiliate_pending_bids`: Shows pending bids awaiting decision
3. `cop_vw_affiliate_active_contracts`: Counts active contracts and upcoming shifts

### Financial Metrics

1. `cop_vw_affiliate_financial_performance`: Summarizes revenue by guard type
2. `cop_vw_affiliate_invoice_status`: Tracks invoice status and payment timelines

### Performance Metrics

1. `cop_vw_affiliate_work_efficiency`: Measures response time and fulfillment rates
2. `cop_vw_affiliate_guard_type_analysis`: Analyzes demand and success rates by guard type
3. `cop_vw_affiliate_request_bid_comparison`: Compares bid submission to acceptance rates
4. `cop_vw_affiliate_relationship_strength`: Evaluates client relationship strength
5. `cop_vw_affiliate_historical_comparisons`: Provides historical performance comparisons

## Implementation Notes

1. **Database Support**:

   - All views are based on the existing database schema, leveraging joins between related tables
   - Time-based comparisons utilize SQL date functions and self-joins on monthly aggregates

2. **Performance Considerations**:

   - Views with complex calculations may benefit from materialized views in production
   - Consider adding appropriate indexes beyond those already defined

3. **Data Completeness**:

   - These views assume quality data at all stages of the work request lifecycle
   - Additional validation may be needed to handle edge cases like canceled requests

4. **Extensibility**:
   - The views are designed to be easily extended with additional metrics
   - New dimensions (like seasonality, guard certification levels) could be added as needed

These views cover all the KPIs we discussed and provide a solid foundation for building interactive dashboards for each stakeholder group. The views enable historical comparisons (YoY/QoQ/MoM) and track key metrics like pending bids, active contracts, invoice statuses, and request-to-bid conversions.
