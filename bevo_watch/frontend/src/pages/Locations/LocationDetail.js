import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  Container,
  Spinner,
  Row,
  Col,
  Card,
  Button,
  Offcanvas,
} from "react-bootstrap";
import MapView from "../../components/MapView";
import HeatMapView from "../../components/HeatmapView";

const SAFETY_ADVICE = {
  // --- Property crime / theft ---
  theft:
    "Keep valuables out of sight and never leave bags, laptops, or phones unattended, even for a moment. Use locks on bikes and scooters and record serial numbers so they can be reported if stolen.",
  "bike theft":
    "Always lock your bike through the frame and wheel to a fixed rack with a U-lock, not just a cable. Park in well-lit, high-traffic areas and avoid leaving your bike overnight if possible.",
  "scooter theft":
    "Use a strong lock through the scooter frame and avoid leaving it outside for long periods. Park in visible, well-lit locations near security cameras or building entrances.",
  "theft of scooter":
    "Use a strong lock through the scooter frame and avoid leaving it outside for long periods. Park in visible, well-lit locations near security cameras or building entrances.",
  burglary:
    "Make sure doors and windows are locked whenever you leave, even for a short time. Don’t let strangers tailgate into secured buildings and report broken locks or doors to management quickly.",
  "burglary - residence":
    "Lock all doors and windows, and use deadbolts or additional security devices where possible. Avoid advertising valuables on social media and keep blinds or curtains closed when you’re away.",
  "burglary of vehicle":
    "Never leave valuables in plain view inside your car, and take bags and electronics with you. Park in well-lit spots and always lock your doors and close windows fully.",
  "burglary of veh-no suspect/fu":
    "Hide or remove valuables from your car and avoid leaving bags or electronics visible, even if they look empty. Park in busy, well-lit areas and consider using an alarm or steering wheel lock.",
  "lost/found property":
    "Label important items like laptops, tablets, and keys with contact information so they can be returned if lost. If you find property, turn it in to campus police or the nearest lost-and-found location.",
  "information report":
    "If something feels off but not necessarily criminal, it’s still worth reporting so patterns can be tracked. Trust your instincts and share details like time, place, and descriptions with campus safety.",

  // --- Fraud / forgery ---
  forgery:
    "Protect your personal documents, checks, and IDs by keeping them in a secure place and shredding sensitive paperwork. Be cautious about sharing personal information and monitor your bank accounts for unusual activity.",
  "forgery - other":
    "Be careful with signing documents or sharing your signature or ID images online. If you notice unfamiliar accounts or contracts in your name, contact your bank and campus police right away.",
  fraud:
    "Be skeptical of unsolicited texts, emails, or calls asking for money, gift cards, or personal information. Verify any payment or job offer through official channels before sending money or documents.",
  "fraud: fraudulent use or":
    "Regularly check your bank and credit card statements for small, unfamiliar charges. Use two-factor authentication on financial accounts and contact your bank immediately if you suspect misuse.",

  // --- Assault / violence ---
  assault:
    "Stay aware of your surroundings, especially at night, and avoid walking alone in isolated areas when you can. If you feel unsafe, move to a public place and contact campus safety or 911 immediately.",
  "assault with injury":
    "If you witness or experience violence, your safety comes first—get to a safe location and call 911 or campus police. Seek medical care even for minor injuries and consider talking to counseling or victim support services.",
  "assault on public servant":
    "In any interaction with officials or staff, stay calm and follow lawful instructions to avoid escalation. If you see someone becoming aggressive, keep your distance and notify authorities instead of intervening directly.",
  "deadly conduct":
    "If you hear or see weapons, gunfire, or extremely aggressive behavior, treat it as an emergency and call 911 immediately. Move away from the area, find secure shelter, and follow official alerts or instructions.",
  "terroristic threat":
    "Take any threats of mass harm or violence seriously and report them immediately to campus police or 911. Do not share threatening messages on social media; instead, preserve screenshots for investigators.",

  // --- Trespass / harassment / suspicious behavior ---
  "criminal trespass":
    "If someone seems to be in a restricted or private area without permission, avoid confronting them yourself. Move to a safe spot and report the situation to building staff or campus police with as much detail as you can.",
  "criminal trespass/transient":
    "If you notice unfamiliar people repeatedly staying or sleeping around entrances, report it rather than engaging directly. Keep doors secured and avoid propping open locked access points.",
  harassment:
    "Save messages, emails, or screenshots if someone is repeatedly bothering, threatening, or targeting you. Reach out to campus police or student support services, and block or mute the person on digital platforms when safe to do so.",
  stalking:
    "Take any pattern of unwanted following, messages, or surveillance seriously and document dates, times, and behaviors. Let trusted friends know what is happening and contact campus police or victim support for help with safety planning.",
  "suspicious activity":
    "If a person, vehicle, or behavior feels out of place—such as someone closely checking doors, bikes, or cars—trust your instincts. From a safe distance, note details like clothing, location, and time, and report them to campus safety.",
  "suspicious person":
    "Avoid direct confrontation with someone acting strangely or aggressively. Give yourself distance, stay in public areas, and notify campus police with a description and location.",
  "welfare concern":
    "If someone seems extremely distressed, disoriented, or unresponsive, check if it’s safe to approach and ask if they need help. When in doubt, call campus police or emergency services so professionals can check on them.",

  // --- Alcohol / drugs ---
  "public intoxication":
    "If you or a friend have been drinking, travel in pairs or groups and avoid walking alone late at night. Watch for signs of alcohol poisoning—confusion, vomiting, slow breathing—and call 911 immediately if they appear.",
  "alcohol - minor":
    "Know campus and state laws around underage drinking and avoid situations where you feel pressured to drink. If you do attend parties, stay with trusted friends and have a plan to get home safely without driving.",
  narcotics:
    "Never take pills, powders, or edibles from unknown sources, as potency and contents are unpredictable. If you see someone showing signs of overdose—slow breathing, blue lips, unresponsiveness—call 911 right away.",
  "narcotics destruction":
    "Store prescription medications securely and dispose of unused pills at official take-back locations instead of trash cans. Avoid sharing medications, even if symptoms seem similar, because dosages and risks differ.",
  "possess marijuana- 2 oz":
    "Be aware of local laws and campus policies around marijuana possession and use. Avoid using in shared indoor spaces or around people who haven’t consented, and never drive or bike while impaired.",
  "possess substant penalty":
    "Possessing certain controlled substances can lead to severe legal and academic consequences. If you’re struggling with substance use, consider reaching out to campus health or counseling for confidential support.",

  // --- Vandalism ---
  vandalism:
    "Report graffiti, broken windows, or damaged property so it can be repaired quickly and patterns can be tracked. Avoid confronting anyone you see causing damage; instead, note descriptions and contact campus safety.",
  graffiti:
    "Graffiti can signal unwanted activity in an area, especially if it appears suddenly or repeatedly. Report new tags or markings to campus facilities or police so they can investigate and clean up.",
  "criminal mischief":
    "If you see people damaging property, do not intervene directly—observe from a safe distance. Note descriptions, direction of travel, and any vehicles involved, and report to campus safety promptly.",

  // --- Traffic / collisions ---
  collision:
    "Use crosswalks, obey signals, and make eye contact with drivers and cyclists before crossing streets. When driving or biking, slow down near campus, avoid distractions, and watch closely for pedestrians and scooters.",
  "traffic collision":
    "Always wear seatbelts or helmets and avoid using your phone while driving or riding. After any collision, move to a safe area if possible and call 911 or campus police to report injuries or damage.",
  accident:
    "If you’re involved in a minor accident, check for injuries first and move to a safe location. Exchange information with others involved and report the incident to authorities or campus police as needed.",
  "hit and run":
    "If a driver hits a person or vehicle and leaves, try to remember or photograph the license plate, vehicle type, and direction of travel. Do not chase the vehicle; call 911 or campus police immediately.",

  // --- Medical / emergency ---
  "medical emergency":
    "If someone is having trouble breathing, is unconscious, or in severe pain, treat it as an emergency and call 911 immediately. Stay with the person, follow dispatcher instructions, and keep the area clear for responders.",
  "medical emergency or":
    "When someone looks seriously ill or injured, it’s better to call for help and be wrong than to wait too long. Provide clear information about location, symptoms, and any known medical conditions.",
  "non hospital emergency":
    "For urgent issues that aren’t life-threatening, you can still call campus police or local non-emergency lines for guidance. Stay calm, keep the person comfortable, and follow any instructions you’re given.",

  // --- Noise / disorder ---
  noise:
    "If noise in your area regularly feels disruptive or unsafe, document times and locations. Try communicating calmly with neighbors when appropriate, and if it continues or feels threatening, contact building staff or campus police.",
  "noise complaint":
    "Before calling authorities, you can consider a polite, non-confrontational request if you feel truly safe doing so. If the noise is extreme, late at night, or tied to risky behavior, contact campus safety instead of engaging directly.",
  "disorderly conduct":
    "Avoid escalating loud arguments or conflicts—step away if you can and let emotions cool down. If people nearby are acting aggressively or destroying property, move to safety and call campus police.",
  "public disturbance":
    "Crowded or rowdy gatherings can change quickly, so have an exit route and stay near friends. If you see fights, dangerous stunts, or property damage, leave the area and report what you observed.",

  // --- Kidnapping / high-risk ---
  "aoa - kidnapping":
    "If you ever witness someone being forced into a vehicle or restrained against their will, call 911 immediately and give as much detail as you can. Do not try to physically intervene unless you are trained and it is clearly safe.",
  kidnapping:
    "Be cautious about getting into vehicles with people you don’t know well, and share your location with trusted friends when using rideshares. If you feel you’re being followed or boxed in, go to a busy, well-lit place and call for help.",

  // --- AOA incidents ---
  "aoa - warrant":
    "If you have any outstanding legal issues, address them proactively rather than waiting for contact from law enforcement. Keep a valid ID with you and stay calm, cooperative, and respectful if officers need to speak with you.",
  "aoa - assault":
    "If another agency is handling a serious assault nearby, follow officer directions and avoid the area until it is cleared. Stay inside secure buildings when advised and keep an eye on official alerts.",
  "aoa - accident":
    "Traffic or pedestrian accidents can create confusion at the scene, so avoid crowding and give responders space to work. If you witnessed the incident, offer your contact information to officers as a potential witness.",
  "aoa - suspicious activity":
    "Multiple agencies may respond when suspicious behavior affects a wider area. Stay away from any blocked-off zones, follow official updates, and report any related observations you’ve seen.",

  // --- Misc ---
  "noise - other":
    "Ongoing noise can affect your sleep and focus, so consider using earplugs or white-noise apps as a short-term fix. For chronic issues, talk with housing or property management about formal noise complaint options.",
  other:
    "Stay aware of your surroundings, travel with friends when you can, and listen to your instincts if something feels off. When in doubt, it’s always okay to step away from a situation and contact campus safety for help.",
};

function LocationDetail() {
  const { id } = useParams();
  const [location, setLocation] = useState(null);
  const [resources, setResources] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showCompare, setShowCompare] = useState(false);
  const [allLocations, setAllLocations] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState(null);

  const baseURL = "https://api.bevoguard.me";

  useEffect(() => {
    async function loadCompare() {
      try {
        const locRes = await fetch("https://api.bevoguard.me/locations?per_page=500");
        const locJson = await locRes.json();
        setAllLocations(locJson.items || locJson.data || []);
  
        const evtRes = await fetch("https://api.bevoguard.me/events?per_page=500");
        const evtJson = await evtRes.json();
        setAllEvents(evtJson.items || evtJson.data || []);
      } catch (err) {
        console.error("Compare load failed:", err);
      }
    }
  
    loadCompare();
  }, []);
  

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        // Fetch location info
        const locRes = await fetch(`${baseURL}/locations/${id}`);
        const locData = await locRes.json();
        setLocation(locData.data);

        // Fetch related resources
        const resRes = await fetch(`${baseURL}/locations/${id}/resources`);
        const resData = await resRes.json();
        setResources(resData.resources || resData.data || []);

        // Fetch related events
        const evtRes = await fetch(`${baseURL}/locations/${id}/events`);
        const evtData = await evtRes.json();
        setEvents(evtData.events || evtData.data || []);
      } catch (err) {
        console.error("Error fetching location details:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading)
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
      </div>
    );

  if (!location)
    return (
      <Container className="mt-4">
        <h2>Location Not Found</h2>
        <Link to="/locations" className="btn btn-secondary mt-3">
          ← Back to all locations
        </Link>
      </Container>
    );

  function normalizeLocation(str) {
    return (str || "")
      .toLowerCase()
      .replace(/^\d+\s*/g, "")
      .replace(
        /street|st|avenue|ave|road|rd|boulevard|blvd|drive|dr|lane|ln|court|ct/gi,
        ""
      )
      .replace(/[^a-z0-9 ]/g, "")
      .trim();
  }

  function toNeighborhoodName(str) {
    return normalizeLocation(str);
  }

  function getIncidentsFor(name) {
    const hood = toNeighborhoodName(name);
  
    return allEvents.filter(ev =>
      toNeighborhoodName(ev.location_raw || ev.location || "")
        .includes(hood)
    );
  }
  

  function getTopCrimeType(incidents) {
    const freq = {};
    incidents.forEach((ev) => {
      if (!ev.crime_type) return;
      freq[ev.crime_type] = (freq[ev.crime_type] || 0) + 1;
    });
    const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
    return sorted[0] ? sorted[0][0] : "N/A";
  }

  const neighborhoods = [
    ...new Set(
      allLocations
        .map((loc) => toNeighborhoodName(loc.name))
        .filter((n) => n && n.length > 1)
    ),
  ];
  

  const risks = Array.isArray(location.risk)
    ? location.risk
    : typeof location.risk === "string"
    ? location.risk.split(/[,/|-]/).map((r) => r.trim())
    : [];

  return (
    <Container className="mt-4">
      <div className="d-flex justify-content-between align-items-center">
        <h2>{location.name}</h2>
        <Button onClick={() => setShowCompare(true)}>Compare Locations</Button>
      </div>

      <h2>
        Location #{location.id} — {location.name}
      </h2>
      <p>
        <strong>Name:</strong> {location.name}
      </p>
      <p>
        <strong>Crime Rate:</strong> {location.crime_rate}
      </p>
      <p>
        <strong>Safety Score:</strong> {location.safety_score}
      </p>
      <p>
        <strong>Risk:</strong> {location.risk}
      </p>
      <p>
        <strong>On Campus:</strong> {location.on_campus ? "Yes" : "No"}
      </p>

      <Card className="mt-3 p-3">
        <h4>Common Risks & Safety Advice</h4>
        {risks.length ? (
          <ul>
            {risks.slice(0, 3).map((r) => (
              <li key={r}>
                <strong>{r}</strong>
                <br />
                {SAFETY_ADVICE[r.toLowerCase()] || SAFETY_ADVICE.other}
              </li>
            ))}
          </ul>
        ) : (
          <p>No risk data.</p>
        )}
      </Card>

      <h4 style={{ marginTop: "2rem" }}>Location Media</h4>
      <p>
        Explore this area interactively and visualize the frequency of safety
        incidents below.
      </p>

      <Row className="mt-4">
        <Col md={6}>
          <Card className="shadow-sm">
            <Card.Body>
              <h5>🗺️ Interactive Map</h5>
              <MapView locationName={location.name} />
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card className="shadow-sm">
            <Card.Body>
              <h5>🔥 Heatmap</h5>
              <HeatMapView />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <h4 style={{ marginTop: "2rem" }}>Connections</h4>

      {/* Related Resources */}
      <Row className="mt-4">
        <Col>
          <h4>Related Resources</h4>
          {resources.length === 0 && (
            <p className="text-muted">
              No related resources found for this location.
            </p>
          )}

          {resources.slice(0, 8).map((r) => (
            <Card key={r.id} className="mb-3 shadow-sm">
              <Card.Body>
                <Card.Title style={{ fontSize: "1.1rem" }}>
                  {r.title || "Untitled"}
                </Card.Title>

                <Card.Subtitle className="mb-2 text-muted">
                  {r.source} • {new Date(r.published).toLocaleDateString()}
                </Card.Subtitle>

                <Card.Text style={{ fontSize: "0.95rem" }}>
                  {r.description?.slice(0, 160)}...
                </Card.Text>

                <Button
                  as={Link}
                  to={`/resources/${r.id}`}
                  variant="primary"
                  size="sm"
                >
                  View Resource
                </Button>
              </Card.Body>
            </Card>
          ))}
        </Col>
      </Row>

      {/* Related Events */}
      <Row className="mt-5">
        <Col>
          <h4>Recent Events at This Location</h4>
          {events.length === 0 && (
            <p className="text-muted">No recent events recorded here.</p>
          )}

          {events.slice(0, 10).map((ev) => (
            <Card key={ev.id} className="mb-3 shadow-sm">
              <Card.Body>
                <Row>
                  <Col md={8}>
                    <Card.Title style={{ fontSize: "1.05rem" }}>
                      {ev.type}
                    </Card.Title>
                    <Card.Subtitle className="text-muted">
                      Reported {ev.report_date} at {ev.report_time}
                    </Card.Subtitle>
                  </Col>

                  <Col md={4} className="text-end">
                    <span
                      className={`badge bg-${
                        ev.severity === "high"
                          ? "danger"
                          : ev.severity === "medium"
                          ? "warning"
                          : "success"
                      }`}
                      style={{ fontSize: "0.85rem" }}
                    >
                      {ev.severity}
                    </span>
                  </Col>
                </Row>

                <Button
                  as={Link}
                  to={`/events/${ev.id}`}
                  variant="secondary"
                  size="sm"
                  className="mt-3"
                >
                  View Event
                </Button>
              </Card.Body>
            </Card>
          ))}
        </Col>
      </Row>

      <Link to="/locations" className="btn btn-secondary mb-4">
        ← Back to all locations
      </Link>

      <Offcanvas
        show={showCompare}
        onHide={() => setShowCompare(false)}
        placement="end"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>Compare Locations</Offcanvas.Title>
        </Offcanvas.Header>

        <Offcanvas.Body>
          <p>
            Compare <strong>{location.name}</strong> to another area.
          </p>

          <select
            className="form-select mb-3"
            value={selectedNeighborhood || ""}
            onChange={(e) => setSelectedNeighborhood(e.target.value)}
          >
            <option value="">Select a neighborhood…</option>
            {neighborhoods.map((h, i) => (
              <option key={i} value={h}>
                {h.toUpperCase()}
              </option>
            ))}
          </select>

          <table className="table table-bordered text-center">
            <thead>
              <tr>
                <th>Location</th>
                <th>Total Incidents</th>
                <th>Top Crime</th>
                <th>Active Cases</th>
              </tr>
            </thead>

            <tbody>
              {/* current */}
              <tr>
                <td>{location.name}</td>
                <td>{getIncidentsFor(location.name).length}</td>
                <td>{getTopCrimeType(getIncidentsFor(location.name))}</td>
                <td>
                  {
                    getIncidentsFor(location.name).filter(
                      (i) => i.status === "ACTI"
                    ).length
                  }
                </td>
              </tr>

              {/* selected */}
              {selectedNeighborhood &&
                (() => {
                  const incidents = getIncidentsFor(selectedNeighborhood);
                  return (
                    <tr>
                      <td>{selectedNeighborhood.toUpperCase()}</td>
                      <td>{incidents.length}</td>
                      <td>{getTopCrimeType(incidents)}</td>
                      <td>
                        {incidents.filter((i) => i.status === "ACTI").length}
                      </td>
                    </tr>
                  );
                })()}
            </tbody>
          </table>
        </Offcanvas.Body>
      </Offcanvas>
    </Container>
  );
}

export default LocationDetail;
