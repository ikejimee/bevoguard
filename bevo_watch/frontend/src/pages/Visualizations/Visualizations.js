import React, { useEffect, useRef, useState } from "react";
import * as d3 from "d3";
import "../../styles/ProviderVisualizations.css";

const API_EVENTS = "https://api.bevoguard.me/events?per_page=500";
const API_LOCATIONS = "https://api.bevoguard.me/locations?per_page=500";
const API_RESOURCES = "https://api.bevoguard.me/resources?per_page=500";

// helper to shorten long labels on axes
function shortenLabel(str, maxLen = 18) {
  if (!str) return "";
  return str.length > maxLen ? str.slice(0, maxLen - 1) + "…" : str;
}

export default function Visualizations() {
  const [events, setEvents] = useState([]);
  const [locations, setLocations] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const eventsByTypeRef = useRef();
  const locationsRiskRef = useRef();
  const resourcesTopicRef = useRef();
  const tooltipRef = useRef();

  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      try {
        const [ev, loc, res] = await Promise.all([
          fetch(API_EVENTS),
          fetch(API_LOCATIONS),
          fetch(API_RESOURCES),
        ]);

        if (!ev.ok || !loc.ok || !res.ok) {
          throw new Error("One or more BevoGuard API calls failed");
        }

        const evJ = await ev.json();
        const locJ = await loc.json();
        const resJ = await res.json();

        setEvents(evJ.items || evJ.data || []);
        setLocations(locJ.items || locJ.data || []);
        setResources(resJ.items || resJ.data || []);
      } catch (e) {
        console.error(e);
        setError("Failed to load BevoGuard API");
      }
      setLoading(false);
    }
    loadAll();
  }, []);

  // ---------------------------------------------------
  // 1) EVENTS BY TYPE (Top 10, colored, nicer labels)
  // ---------------------------------------------------
  useEffect(() => {
    const svgNode = eventsByTypeRef.current;
    if (!svgNode) return;

    const svg = d3.select(svgNode);
    svg.selectAll("*").remove();
    if (!events.length) return;

    const margin = { top: 32, right: 16, bottom: 120, left: 80 };
    const width = 720 - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    const counts = d3.rollup(
      events,
      v => v.length,
      d => d.type || "Unknown"
    );

    let data = Array.from(counts, ([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const g = svg
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const color = d3
      .scaleOrdinal()
      .domain(data.map(d => d.type))
      .range(d3.schemeSet3);

    const x = d3
      .scaleBand()
      .domain(data.map(d => d.type))
      .range([0, width])
      .padding(0.25);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(data, d => d.count) || 1])
      .nice()
      .range([height, 0]);

    const xAxis = g
      .append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x));

    xAxis
      .selectAll("text")
      .text(d => shortenLabel(d))
      .attr("transform", "rotate(-45)")
      .attr("dx", "-0.5em")
      .attr("dy", "0.8em")
      .style("text-anchor", "end")
      .style("font-size", "9px");

    const yAxis = g
      .append("g")
      .call(d3.axisLeft(y).ticks(6).tickFormat(d3.format("d")));

    yAxis
      .append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -height / 2)
      .attr("y", -50)
      .attr("fill", "#000")
      .attr("text-anchor", "middle")
      .style("font-size", "11px")
      .text("Number of events");

    g.selectAll("rect")
      .data(data)
      .join("rect")
      .attr("x", d => x(d.type))
      .attr("y", d => y(d.count))
      .attr("width", x.bandwidth())
      .attr("height", d => height - y(d.count))
      .attr("rx", 3)
      .attr("fill", d => color(d.type))
      .on("mouseenter", (event, d) => {
        const tt = d3.select(tooltipRef.current);
        tt.style("opacity", 1)
          .style("left", event.pageX + 10 + "px")
          .style("top", event.pageY + 10 + "px")
          .html(`<strong>${d.type}</strong><br/>${d.count} events`);
      })
      .on("mouseleave", () =>
        d3.select(tooltipRef.current).style("opacity", 0)
      );

    svg
      .append("text")
      .attr(
        "transform",
        `translate(${(width + margin.left + margin.right) / 2}, ${
          margin.top - 10
        })`
      )
      .attr("text-anchor", "middle")
      .style("font-size", "16px")
      .style("font-weight", 500)
      .text("Top 10 Event Types");
  }, [events]);

  // ---------------------------------------------------
  // 2) PIE CHART — Locations by Risk (outside labels)
  // ---------------------------------------------------
  useEffect(() => {
    const svgNode = locationsRiskRef.current;
    if (!svgNode) return;

    const svg = d3.select(svgNode);
    svg.selectAll("*").remove();
    if (!locations.length) return;

    const width = 720;
    const height = 430;
    const radius = 140; // a bit smaller so there is room for labels

    const counts = d3.rollup(
      locations,
      v => v.length,
      d => d.risk || "Unknown"
    );

    let arr = Array.from(counts, ([risk, count]) => ({ risk, count }))
      .sort((a, b) => b.count - a.count);

    const data = arr.slice(0, 6); // top 6 categories
    const total = d3.sum(data, d => d.count) || 1;

    const color = d3
      .scaleOrdinal()
      .domain(data.map(d => d.risk))
      .range(d3.schemeSet2);

    const g = svg
      .attr("width", width)
      .attr("height", height)
      .append("g")
      .attr("transform", `translate(${width / 2},${height / 2 + 10})`);

    const pie = d3.pie().value(d => d.count);
    const arc = d3.arc().innerRadius(0).outerRadius(radius);

    // arc used for label & connector positions
    const outerArc = d3
      .arc()
      .innerRadius(radius * 1.05)
      .outerRadius(radius * 1.05);

    const arcs = pie(data);

    // slices
    g.selectAll("path.slice")
      .data(arcs)
      .join("path")
      .attr("class", "slice")
      .attr("d", arc)
      .attr("fill", d => color(d.data.risk))
      .on("mouseenter", (event, d) => {
        const pct = ((d.data.count / total) * 100).toFixed(1);
        const tt = d3.select(tooltipRef.current);
        tt.style("opacity", 1)
          .style("left", event.pageX + 10 + "px")
          .style("top", event.pageY + 10 + "px")
          .html(
            `<strong>${d.data.risk}</strong><br/>${d.data.count} locations (${pct}%)`
          );
      })
      .on("mouseleave", () =>
        d3.select(tooltipRef.current).style("opacity", 0)
      );

    // connector lines
    g.selectAll("polyline")
      .data(arcs)
      .join("polyline")
      .attr("stroke", "#555")
      .attr("stroke-width", 0.7)
      .attr("fill", "none")
      .attr("points", d => {
        const posA = arc.centroid(d); // slice center
        const posB = outerArc.centroid(d); // just outside slice
        const posC = outerArc.centroid(d);
        const midAngle = (d.startAngle + d.endAngle) / 2;
        posC[0] = radius * 1.5 * (midAngle < Math.PI ? 1 : -1); // push to left/right
        return [posA, posB, posC];
      });

    // labels outside
    g.selectAll("text")
      .data(arcs)
      .join("text")
      .attr("transform", d => {
        const pos = outerArc.centroid(d);
        const midAngle = (d.startAngle + d.endAngle) / 2;
        pos[0] = radius * 1.55 * (midAngle < Math.PI ? 1 : -1);
        return `translate(${pos})`;
      })
      .attr("text-anchor", d =>
        (d.startAngle + d.endAngle) / 2 < Math.PI ? "start" : "end"
      )
      .style("font-size", "11px")
      .text(d => {
        const pct = ((d.data.count / total) * 100).toFixed(0);
        return `${d.data.risk} (${pct}%)`;
      });

    svg
      .append("text")
      .attr("x", width / 2)
      .attr("y", 32)
      .attr("text-anchor", "middle")
      .style("font-size", "16px")
      .style("font-weight", 500)
      .text("Top Risk Categories for Locations");
  }, [locations]);

  // ---------------------------------------------------
  // 3) RESOURCES BY TOPIC (Horizontal bars + axis label)
  // ---------------------------------------------------
  useEffect(() => {
    const svgNode = resourcesTopicRef.current;
    if (!svgNode) return;

    const svg = d3.select(svgNode);
    svg.selectAll("*").remove();
    if (!resources.length) return;

    const counts = d3.rollup(
      resources,
      v => v.length,
      d => d.topic || d.source || "Unknown"
    );

    let data = Array.from(counts, ([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const margin = { top: 32, right: 80, bottom: 40, left: 210 };
    const width = 720 - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    const g = svg
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const y = d3
      .scaleBand()
      .domain(data.map(d => d.topic))
      .range([0, height])
      .padding(0.25);

    const x = d3
      .scaleLinear()
      .domain([0, d3.max(data, d => d.count) || 1])
      .nice()
      .range([0, width]);

    const color = d3
      .scaleOrdinal()
      .domain(data.map(d => d.topic))
      .range(d3.schemeSet3);

    g.append("g")
      .call(d3.axisLeft(y).tickSize(0))
      .selectAll("text")
      .style("font-size", "10px");

    const xAxis = g
      .append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x).ticks(6).tickFormat(d3.format("d")));

    xAxis
      .append("text")
      .attr("x", width / 2)
      .attr("y", 32)
      .attr("fill", "#000")
      .attr("text-anchor", "middle")
      .style("font-size", "11px")
      .text("Number of resources");

    g.selectAll("rect")
      .data(data)
      .join("rect")
      .attr("x", 0)
      .attr("y", d => y(d.topic))
      .attr("height", y.bandwidth())
      .attr("width", d => x(d.count))
      .attr("fill", d => color(d.topic))
      .attr("rx", 3)
      .on("mouseenter", (event, d) => {
        const tt = d3.select(tooltipRef.current);
        tt.style("opacity", 1)
          .style("left", event.pageX + 10 + "px")
          .style("top", event.pageY + 10 + "px")
          .html(`<strong>${d.topic}</strong><br/>${d.count} resources`);
      })
      .on("mouseleave", () =>
        d3.select(tooltipRef.current).style("opacity", 0)
      );

    g.selectAll(".value")
      .data(data)
      .join("text")
      .attr("class", "value")
      .attr("x", d => x(d.count) + 6)
      .attr("y", d => (y(d.topic) || 0) + y.bandwidth() / 2)
      .attr("dy", "0.32em")
      .style("font-size", "11px")
      .text(d => d.count);

    svg
      .append("text")
      .attr(
        "transform",
        `translate(${(width + margin.left + margin.right) / 2}, ${
          margin.top - 10
        })`
      )
      .attr("text-anchor", "middle")
      .style("font-size", "16px")
      .style("font-weight", 500)
      .text("Top 10 Resource Topics");
  }, [resources]);

  return (
    <div className="viz-page">
      <h1 style={{ textAlign: "center" }}>BevoGuard Visualizations</h1>

      {loading && <p style={{ textAlign: "center" }}>Loading...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && (
        <>
          <section>
            <h2>Events by Type</h2>
            <svg ref={eventsByTypeRef}></svg>
          </section>

          <section>
            <h2>Locations by Risk</h2>
            <svg ref={locationsRiskRef}></svg>
          </section>

          <section>
            <h2>Resources by Topic</h2>
            <svg ref={resourcesTopicRef}></svg>
          </section>
        </>
      )}

      <div
        ref={tooltipRef}
        style={{
          position: "absolute",
          pointerEvents: "none",
          padding: "8px",
          background: "rgba(0,0,0,0.75)",
          color: "white",
          borderRadius: 4,
          opacity: 0,
          fontSize: 12,
        }}
      />
    </div>
  );
}
