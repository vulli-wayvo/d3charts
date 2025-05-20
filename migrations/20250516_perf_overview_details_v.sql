create or replace view dwh.wv_performance_overview_details_v as
SELECT
	main.customer_name,
	(
		COUNTER_DATE - EXTRACT(
			DOW
			FROM
				COUNTER_DATE
		)::INT
	)::DATE AS DATEWEEK,
	main.region,
	main.state,
	main.site_name,
	SUM(CASE
		WHEN MAIN.COUNTER_NAME::TEXT = ANY (
			ARRAY[
				'Daily Double Time'::CHARACTER VARYING::TEXT,
				'Daily Overtime'::CHARACTER VARYING::TEXT,
				'Weekly Overtime'::CHARACTER VARYING::TEXT,
				'"Consecutive Day DT'::CHARACTER VARYING::TEXT,
				'Consecutive Day OT'::CHARACTER VARYING::TEXT
			]
		) THEN REPLACE(COUNTER_HOURS::TEXT, ','::TEXT, ''::TEXT)::NUMERIC
		ELSE 0::NUMERIC
	END) AS WORKED_OT,
	SUM(CASE
		WHEN MAIN.SCHEDULE_FLAG::TEXT = 'OT'::TEXT THEN REPLACE(COUNTER_HOURS::TEXT, ','::TEXT, ''::TEXT)::NUMERIC
		ELSE 0::NUMERIC
	END) AS BILLED_OT,
	SUM(REPLACE(COUNTER_HOURS::TEXT, ','::TEXT, ''::TEXT)::NUMERIC) AS COUNTER_HOURS,
	0 DARK_HOURS
FROM dwh.wv_spend_details_vw main
GROUP BY 1,2,3,4,5