import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import "../../styles/ProviderVisualizations.css";

const API_FOODBANKS =
  "https://api.caresforher.com/api/v1/foodbanks?page=1&limit=50";
const API_ROUTES =
  "https://api.caresforher.com/api/v1/transport/bus_routes?page=1&limit=20";
const API_HOUSING =
  "https://api.caresforher.com/api/v1/housing?page=1&limit=20";

export default function ProviderVisualizations() {
  const [foodbanks, setFoodbanks] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [housing, setHousing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // refs for svg containers
  const barRef = useRef();
  const mapRef = useRef();
  const treeRef = useRef();
  const tooltipRef = useRef();

  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      try {
        const [fbRes, rRes, hRes] = await Promise.all([
          fetch(API_FOODBANKS),
          fetch(API_ROUTES),
          fetch(API_HOUSING),
        ]);
        if (!fbRes.ok || !rRes.ok || !hRes.ok) {
          throw new Error("One or more API calls failed");
        }
        const fbJson = await fbRes.json();
        const rJson = await rRes.json();
        const hJson = await hRes.json();

        setFoodbanks(fbJson.data || fbJson.items || []);
        setRoutes(rJson.items || []);
        setHousing(hJson.data || hJson.items || []);
      } catch (err) {
        console.error(err);
        setError("Failed to load data from the API.");
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, []);

  // -------------------------
  // BAR CHART: Top ZIP codes
  // -------------------------
  useEffect(() => {
    if (!foodbanks || !foodbanks.length) {
      // clear svg
      d3.select(barRef.current).selectAll("*").remove();
      return;
    }

    const margin = { top: 24, right: 16, bottom: 60, left: 60 };
    const width = 720 - margin.left - margin.right;
    const height = 500 - margin.top - margin.bottom;

    // aggregate by zip and take top 8
    const counts = d3.rollup(
      foodbanks,
      v => v.length,
      d => d.zip || "unknown"
    );
    const arr = Array.from(counts, ([zip, count]) => ({ zip, count }));
    arr.sort((a, b) => b.count - a.count);
    const top = arr.slice(0, 8).reverse(); // reverse so smallest at top for vertical bars

    const svg = d3
      .select(barRef.current)
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom);
    svg.selectAll("*").remove();

    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3
      .scaleBand()
      .domain(top.map(d => d.zip))
      .range([0, width])
      .padding(0.25);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(top, d => d.count) || 1])
      .nice()
      .range([height, 0]);

    // axes
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .selectAll("text")
      .attr("dy", "0.8em")
      .attr("dx", "-0.6em")
      .attr("transform", "rotate(-35)")
      .style("text-anchor", "end");

    g.append("g").call(d3.axisLeft(y).ticks(6).tickFormat(d3.format("d")));

    // bars
    g.selectAll("rect")
      .data(top)
      .join("rect")
      .attr("x", d => x(d.zip))
      .attr("y", d => y(d.count))
      .attr("height", d => height - y(d.count))
      .attr("width", x.bandwidth())
      .attr("rx", 4)
      .attr("fill", "#4fa18b")
      .on("mouseenter", (event, d) => {
        const tt = d3.select(tooltipRef.current);
        tt.style("opacity", 1)
          .style("left", event.pageX + 10 + "px")
          .style("top", event.pageY + 10 + "px")
          .html(`<strong>${d.zip}</strong><br/>Count: ${d.count}`);
      })
      .on("mouseleave", () => {
        d3.select(tooltipRef.current).style("opacity", 0);
      });

    // label
    svg
      .append("text")
      .attr(
        "transform",
        `translate(${(width + margin.left + margin.right) / 2}, ${margin.top / 2})`
      )
      .attr("text-anchor", "middle")
      .style("font-size", "14px")
      .style("font-weight", 500)
      .text("Top ZIP codes for Food Banks (top 8)");
  }, [foodbanks]);

  // -------------------------
  // MAP: Bus routes (geo lines)
  // -------------------------
  useEffect(() => {
    if (!routes || !routes.length) {
      d3.select(mapRef.current).selectAll("*").remove();
      return;
    }

    // Build a GeoJSON FeatureCollection from route segments
    const features = [];
    routes.forEach(route => {
      // each route may have many segments (features)
      if (Array.isArray(route.segments)) {
        route.segments.forEach(seg => {
          if (
            seg &&
            seg.geometry &&
            Array.isArray(seg.geometry.coordinates) &&
            seg.geometry.coordinates.length
          ) {
            features.push({
              type: "Feature",
              properties: {
                route_name: route.route_name,
                route_id: route.route_id,
                route_color: route.route_color || seg.properties?.ROUTECOLOR,
              },
              geometry: {
                type: "LineString",
                coordinates: seg.geometry.coordinates,
              },
            });
          }
        });
      }
    });

    const geo = { type: "FeatureCollection", features };

    const margin = { top: 8, right: 8, bottom: 8, left: 8 };
    const width = 720 - margin.left - margin.right;
    const height = 500 - margin.top - margin.bottom;

    const svg = d3
      .select(mapRef.current)
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom);
    svg.selectAll("*").remove();

    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // projection fit to GeoJSON bounds
    const projection = d3
      .geoMercator()
      .fitSize([width, height], geo);

    const path = d3.geoPath().projection(projection);

    // draw background rectangle
    g.append("rect")
      .attr("width", width)
      .attr("height", height)
      .attr("fill", "#fff");

    // draw each route line
    g.selectAll("path.route")
      .data(geo.features)
      .join("path")
      .attr("class", "route")
      .attr("d", path)
      .attr("fill", "none")
      .attr("stroke", d => (d.properties.route_color ? `#${d.properties.route_color}` : "#2f8fdf"))
      .attr("stroke-width", 1.6)
      .attr("opacity", 0.9)
      .on("mouseenter", (event, d) => {
        d3.select(event.currentTarget).attr("stroke-width", 3);
        const tt = d3.select(tooltipRef.current);
        tt.style("opacity", 1)
          .style("left", event.pageX + 10 + "px")
          .style("top", event.pageY + 10 + "px")
          .html(`<strong>${d.properties.route_name}</strong>`);
      })
      .on("mouseleave", (event) => {
        d3.select(event.currentTarget).attr("stroke-width", 1.6);
        d3.select(tooltipRef.current).style("opacity", 0);
      });

    // optionally plot foodbank points that have coordinates
    const points = (foodbanks || []).filter(d => d.lat && d.lon);
    if (points.length) {
      g.selectAll("circle.fb")
        .data(points)
        .join("circle")
        .attr("class", "fb")
        .attr("cx", d => projection([+d.lon, +d.lat])[0])
        .attr("cy", d => projection([+d.lon, +d.lat])[1])
        .attr("r", 4)
        .attr("fill", "#e87d4a")
        .attr("stroke", "#fff")
        .attr("stroke-width", 0.8)
        .on("mouseenter", (event, d) => {
          d3.select(tooltipRef.current)
            .style("opacity", 1)
            .style("left", event.pageX + 10 + "px")
            .style("top", event.pageY + 10 + "px")
            .html(`<strong>${d.name}</strong><br/>${d.address || ""}`);
        })
        .on("mouseleave", () => {
          d3.select(tooltipRef.current).style("opacity", 0);
        });
    }

    // title
    svg
      .append("text")
      .attr("x", (width + margin.left + margin.right) / 2)
      .attr("y", 14)
      .attr("text-anchor", "middle")
      .style("font-size", "14px")
      .style("font-weight", 500)
      .text("Bus Routes (first page) — drawn from route segments");
  }, [routes, foodbanks]);

  // -------------------------
  // TREE: Housing grouped by developer -> project
  // -------------------------
  useEffect(() => {
    if (!housing || !housing.length) {
      d3.select(treeRef.current).selectAll("*").remove();
      return;
    }

    // build hierarchical structure: root -> developer -> project_name
    const nested = d3.group(housing, d => d.developer || "Unknown Developer");
    const rootData = {
      name: "Housing",
      children: Array.from(nested, ([developer, projects]) => ({
        name: developer,
        children: projects.map(p => ({
          name: p.project_name || p.address || `id:${p.id}`,
          units: p.affordable_units,
        })),
      })),
    };

    const width = 720;
    const height = 500;
    const margin = { top: 20, right: 20, bottom: 20, left: 20 };

    const svg = d3
      .select(treeRef.current)
      .attr("width", width)
      .attr("height", height);
    svg.selectAll("*").remove();

    const g = svg.append("g").attr("transform", `translate(40,20)`);

    const root = d3.hierarchy(rootData);
    const treeLayout = d3.tree().size([width - margin.left - margin.right - 80, height - 60]);
    treeLayout(root);

    // links
    g.selectAll("path.link")
      .data(root.links())
      .join("path")
      .attr("class", "link")
      .attr("d", d => {
        // diagonal path
        return `M${d.source.x},${d.source.y}C${d.source.x},${(d.source.y + d.target.y) / 2} ${d.target.x},${(d.source.y + d.target.y) / 2} ${d.target.x},${d.target.y}`;
      })
      .attr("fill", "none")
      .attr("stroke", "#888")
      .attr("stroke-width", 1);

    // nodes
    const node = g
      .selectAll("g.node")
      .data(root.descendants())
      .join("g")
      .attr("class", "node")
      .attr("transform", d => `translate(${d.x},${d.y})`);

    node
      .append("circle")
      .attr("r", d => (d.depth === 0 ? 6 : d.depth === 1 ? 5 : 4))
      .attr("fill", d => (d.depth === 0 ? "#2f8fdf" : d.depth === 1 ? "#69b3a2" : "#4fa18b"))
      .on("mouseenter", (event, d) => {
        d3.select(tooltipRef.current)
          .style("opacity", 1)
          .style("left", event.pageX + 10 + "px")
          .style("top", event.pageY + 10 + "px")
          .html(`<strong>${d.data.name}</strong>${d.data.units !== undefined ? `<br/>Units: ${d.data.units}` : ""}`);
      })
      .on("mouseleave", () => d3.select(tooltipRef.current).style("opacity", 0));

      node.append("text")
      .attr("dy", "-0.5em")
      .attr("text-anchor", "middle")
      .attr("transform", "rotate(-90)")
      .style("font-size", "8px")   // smaller text
      .text(d => d.data.name);
  
  }, [housing]);

  return (
    <div className="viz-page">
      <h1 style={{ textAlign: "center" }}>CareForHer Visualizations</h1>

      {loading && <p style={{ textAlign: "center" }}>Loading data...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && (
        <>
          <section>
            <h2>Food Banks — Top ZIPs</h2>
            <svg ref={barRef}></svg>
          </section>

          <section>
            <h2>Bus Routes Map</h2>
            <svg ref={mapRef}></svg>
          </section>

          <section>
            <h2>Housing Hierarchy (Developer → Project)</h2>
            <svg ref={treeRef}></svg>
          </section>
        </>
      )}

      {/* global tooltip */}
      <div
        ref={tooltipRef}
        style={{
          position: "absolute",
          pointerEvents: "none",
          padding: "8px",
          background: "rgba(0,0,0,0.75)",
          color: "#fff",
          borderRadius: 4,
          fontSize: 12,
          opacity: 0,
          transition: "opacity 0.12s",
        }}
      />
    </div>
  );
}
