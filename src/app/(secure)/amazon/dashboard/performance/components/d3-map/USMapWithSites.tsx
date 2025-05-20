'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';
import { US_MAP } from './us';
import type { MapData } from './data';
import useAutoSizer from '@/components/core/hooks/useAutoSizer';
import type { Filters } from '../performance-overview/data';
import { useSetFilters } from '../context';
import { colors } from '@/app/(secure)/amazon/colors';

interface Props {
  data: MapData[];
  filters: Filters;
}

const COLORS = [colors['chart-1'], colors['chart-2'], colors['chart-3'], colors['chart-4'], colors['chart-5']];

const fipsToStateCode: Record<string, string> = {
  '01': 'AL',
  '02': 'AK',
  '04': 'AZ',
  '05': 'AR',
  '06': 'CA',
  '08': 'CO',
  '09': 'CT',
  '10': 'DE',
  '11': 'DC',
  '12': 'FL',
  '13': 'GA',
  '15': 'HI',
  '16': 'ID',
  '17': 'IL',
  '18': 'IN',
  '19': 'IA',
  '20': 'KS',
  '21': 'KY',
  '22': 'LA',
  '23': 'ME',
  '24': 'MD',
  '25': 'MA',
  '26': 'MI',
  '27': 'MN',
  '28': 'MS',
  '29': 'MO',
  '30': 'MT',
  '31': 'NE',
  '32': 'NV',
  '33': 'NH',
  '34': 'NJ',
  '35': 'NM',
  '36': 'NY',
  '37': 'NC',
  '38': 'ND',
  '39': 'OH',
  '40': 'OK',
  '41': 'OR',
  '42': 'PA',
  '44': 'RI',
  '45': 'SC',
  '46': 'SD',
  '47': 'TN',
  '48': 'TX',
  '49': 'UT',
  '50': 'VT',
  '51': 'VA',
  '53': 'WA',
  '54': 'WV',
  '55': 'WI',
  '56': 'WY',
};

export default function USMapWithSites({ data, filters }: Props) {
  const { width, height, Container } = useAutoSizer();
  const setFilters = useSetFilters();
  const svgRef = useRef<SVGSVGElement>(null);
  const uniqueRegions = useMemo(
    () =>
      [...new Set(data.map((d) => d.region))].map((r, index) => ({
        region: r,
        color: COLORS[index % COLORS.length],
      })),
    [data],
  );

  const colors = useMemo(() => {
    const stateColors: { [key: string]: string } = {};
    const uniqueStates = new Set();
    data.forEach((d) => {
      if (uniqueStates.has(d.state)) return;
      uniqueStates.add(d.state);
      stateColors[d.state] = uniqueRegions.find((r) => r.region === d.region)?.color || '#eee';
    });
    return stateColors;
  }, [data, uniqueRegions]);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    if (!width || !height) return;
    const svg = d3.select(el);

    svg.selectAll('*').remove(); // Clear on rerender

    const projection = d3.geoAlbersUsa();

    const path = d3.geoPath().projection(projection);
    const g = svg.append('g');
    const mapGroup = g.append('g').attr('class', 'map');
    const markerGroup = g.append('g').attr('class', 'markers');

    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.4, 20])
      .on('zoom', (event) => {
        const { x, y, k } = event.transform;

        // Apply full zoom transform to the map only
        mapGroup.attr('transform', `translate(${x},${y}) scale(${k})`);

        // Move markers with pan only (not scale)
        markerGroup.selectAll('image').attr('transform', (d) => {
          const site = d as MapData;
          const [px, py] = projection([site.longitude, site.latitude]) || [0, 0];
          return `translate(${x + px * k - 5}, ${y + py * k - 10})`;
        });
      });

    svg.call(zoom as any);

    const states = topojson.feature(US_MAP, US_MAP.objects.states) as GeoJSON.FeatureCollection;

    const bounds = path.bounds(states);
    const dx = bounds[1][0] - bounds[0][0];
    const dy = bounds[1][1] - bounds[0][1];
    const scale = 0.95 / Math.max(dx / width, dy / height);

    projection.scale(scale * 1000).translate([width / 2, height / 2]);

    mapGroup
      .selectAll('path')
      .data(states.features)
      .join('path')
      .attr('d', path)
      .attr('fill', (d) => {
        const stateCode = fipsToStateCode[d.id as string];
        const color = colors[stateCode];
        return color ?? 'var(--border)';
      })
      .on('mouseover', function (_event, d) {
        const stateCode = fipsToStateCode[d.id as string];
        const color = colors[stateCode];
        const currentColor = color ?? 'var(--border)';
        const darkerColor = d3.color(currentColor)?.darker(1)?.formatHex() ?? 'var(--card)';
        d3.select(this).attr('fill', darkerColor);
        d3.select(this).attr('stroke', 'var(--border)');
      })
      .on('mouseout', function (_event, d) {
        const stateCode = fipsToStateCode[d.id as string];
        const color = colors[stateCode];
        const currentColor = color ?? 'var(--border)';
        d3.select(this).attr('fill', currentColor);
        d3.select(this).attr('stroke', 'var(--card)');
      })
      .attr('data-tip', (d) => d?.properties?.name)
      .on('click', (_event, d) => {
        const stateCode = fipsToStateCode[d.id as string];
        const row = data.find((d) => d.state === stateCode);
        if (row) {
          setFilters({
            ...filters,
            region: row.region,
            state: row.state,
            site: undefined,
          });
        }
      })
      .attr('stroke', 'var(--card)');

    markerGroup
      .selectAll('image')
      .data(data)
      .join('image')
      .attr('class', 'site-marker')
      .attr('href', '/images/map-pin-marker-icon.png')
      .attr('width', 10)
      .attr('height', 10)
      .attr('data-tip', (d) => d.site_name)
      .attr('transform', (d) => {
        const [x, y] = projection([d.longitude, d.latitude]) ?? [0, 0];
        return `translate(${x - 5}, ${y - 10})`;
      })
      .on('mouseover', function (_event, d) {
        const zoomTransform = d3.zoomTransform(el);
        const { x, y, k } = zoomTransform;
        const [px, py] = projection([d.longitude, d.latitude]) || [0, 0];
        d3.select(this)
          .transition()
          .duration(150)
          .attr('transform', `translate(${x + px * k - 10}, ${y + py * k - 20}) scale(2)`);
      })
      .on('mouseout', function (_event, d) {
        const zoomTransform = d3.zoomTransform(el);
        const { x, y, k } = zoomTransform;
        const [px, py] = projection([d.longitude, d.latitude]) || [0, 0];

        d3.select(this)
          .transition()
          .duration(150)
          .attr('transform', `translate(${x + px * k - 5}, ${y + py * k - 10})`);
      })
      .on('click', (_event, d) => {
        setFilters({
          ...filters,
          region: d.region,
          state: d.state,
          site: d.site_name,
        });
      });
  }, [data, colors, width, height, filters, setFilters]);

  return (
    <Container className="absolute inset-0 rounded-lg border">
      <svg ref={svgRef} width={width} height={height} />
      <div className="-translate-x-1/2 absolute bottom-4 left-1/2 flex gap-2 text-sm">
        {uniqueRegions.map((row) => (
          <div key={row.region} className="flex items-center gap-2">
            <div className="h-3.5 w-3.5" style={{ backgroundColor: row.color }} />
            {row.region}
          </div>
        ))}
      </div>
    </Container>
  );
}
