import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Polyline, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./App.css";

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:5001/api";

interface PathPoint {
  lat: number;
  lng: number;
}

interface PathData {
  from: { code: string; name: string };
  to: { code: string; name: string };
  distance: number;
  distance_formatted: string;
  path: PathPoint[];
}

interface ClassSegment {
  className: string;
  fullName: string;
  from: string;
  to: string;
  location: string;
  time: string;
  pathData?: PathData;
}

interface Building {
  code: string;
  name: string;
  lat?: number;
  lng?: number;
}

const FALLBACK_BUILDINGS: Building[] = [
  { code: "MC", name: "Mathematics & Computer" },
  { code: "DC", name: "Davis Centre" },
  { code: "E5", name: "Engineering 5" },
  { code: "E7", name: "Engineering 7" },
  { code: "RCH", name: "RCH" },
  { code: "SLC", name: "Student Life Centre" },
  { code: "ML", name: "Modern Languages" },
];

// Fake schedules for different days (without pathData - will fetch from backend)
const getFakeSchedule = (dayOffset: number): ClassSegment[] => {
  const schedules: { [key: number]: ClassSegment[] } = {
    // Monday schedule
    1: [
      {
        className: "CS 241",
        fullName: "Foundations of Sequential Programs",
        from: "MC",
        to: "MC",
        location: "MC 2065",
        time: "8:30 AM - 9:50 AM",
      },
      {
        className: "MATH 239",
        fullName: "Introduction to Combinatorics",
        from: "MC",
        to: "DC",
        location: "DC 1350",
        time: "10:00 AM - 11:20 AM",
      },
      {
        className: "ECE 222",
        fullName: "Digital Computers",
        from: "DC",
        to: "E5",
        location: "E5 6004",
        time: "11:30 AM - 12:50 PM",
      },
      {
        className: "CS 246",
        fullName: "Object-Oriented Software Development",
        from: "E5",
        to: "E7",
        location: "E7 5343",
        time: "1:00 PM - 2:20 PM",
      },
    ],
    // Tuesday schedule
    2: [
      {
        className: "MATH 239",
        fullName: "Introduction to Combinatorics",
        from: "DC",
        to: "DC",
        location: "DC 1350",
        time: "10:00 AM - 11:20 AM",
      },
      {
        className: "CS 246",
        fullName: "Object-Oriented Software Development",
        from: "DC",
        to: "E7",
        location: "E7 5343",
        time: "1:00 PM - 2:20 PM",
      },
    ],
    // Wednesday schedule
    3: [
      {
        className: "CS 241",
        fullName: "Foundations of Sequential Programs",
        from: "MC",
        to: "MC",
        location: "MC 2065",
        time: "8:30 AM - 9:50 AM",
      },
      {
        className: "ECE 222",
        fullName: "Digital Computers",
        from: "MC",
        to: "E5",
        location: "E5 6004",
        time: "11:30 AM - 12:50 PM",
      },
      {
        className: "STAT 231",
        fullName: "Statistics",
        from: "E5",
        to: "RCH",
        location: "RCH 301",
        time: "2:30 PM - 3:50 PM",
      },
    ],
  };

  const dayOfWeek = new Date(new Date().setDate(new Date().getDate() + dayOffset)).getDay();
  return schedules[dayOfWeek] || [];
};

function App() {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [dayOffset, setDayOffset] = useState(0);
  const [scheduleLegs, setScheduleLegs] = useState<ClassSegment[]>([]);
  const [selectedClassIndex, setSelectedClassIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeView, setActiveView] = useState<"schedule" | "quick">("schedule");
  const [buildings, setBuildings] = useState<Building[]>(FALLBACK_BUILDINGS);
  const [buildingsLoading, setBuildingsLoading] = useState(false);
  const [buildingsError, setBuildingsError] = useState("");
  const [customFrom, setCustomFrom] = useState(FALLBACK_BUILDINGS[0].code);
  const [customTo, setCustomTo] = useState(FALLBACK_BUILDINGS[1].code);
  const [customPath, setCustomPath] = useState<PathData | null>(null);
  const [customLoading, setCustomLoading] = useState(false);
  const [customError, setCustomError] = useState("");

  const formatDate = (date: Date) => {
    return date.toISOString().split("T")[0];
  };

  const formatDisplayDate = (date: Date) => {
    const today = new Date();
    const isToday =
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();

    if (isToday) {
      return "Today";
    }

    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const getDateSubtext = (date: Date) => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
  };

  const goToPreviousDay = () => {
    const newOffset = dayOffset - 1;
    const newDate = new Date();
    newDate.setDate(newDate.getDate() + newOffset);
    setDayOffset(newOffset);
    setCurrentDate(newDate);
    setSelectedClassIndex(null);
  };

  const goToNextDay = () => {
    const newOffset = dayOffset + 1;
    const newDate = new Date();
    newDate.setDate(newDate.getDate() + newOffset);
    setDayOffset(newOffset);
    setCurrentDate(newDate);
    setSelectedClassIndex(null);
  };

  const goToToday = () => {
    setDayOffset(0);
    setCurrentDate(new Date());
    setSelectedClassIndex(null);
  };

  useEffect(() => {
    // Use fake data for testing - load schedule and fetch paths
    loadFakeScheduleWithPaths();

    // Uncomment below to use real API
    // loadScheduleForDate(currentDate);
  }, [currentDate, dayOffset]);

  useEffect(() => {
    const loadBuildings = async () => {
      setBuildingsLoading(true);
      setBuildingsError("");
      try {
        const response = await fetch(`${API_BASE}/buildings`);
        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || "Unable to load buildings");
        }
        const data = await response.json();
        const list = (data.buildings || []) as Building[];
        if (list.length > 0) {
          setBuildings(list);
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        setBuildingsError(message);
        setBuildings(FALLBACK_BUILDINGS);
      } finally {
        setBuildingsLoading(false);
      }
    };

    loadBuildings();
  }, []);

  useEffect(() => {
    if (buildings.length > 0) {
      if (!buildings.find((b) => b.code === customFrom)) {
        setCustomFrom(buildings[0].code);
      }
      if (!buildings.find((b) => b.code === customTo)) {
        setCustomTo(buildings[Math.min(1, buildings.length - 1)].code);
      }
    }
  }, [buildings, customFrom, customTo]);

  useEffect(() => {
    setCustomPath(null);
    setCustomError("");
  }, [customFrom, customTo]);

  const loadFakeScheduleWithPaths = async () => {
    setLoading(true);
    const fakeSchedule = getFakeSchedule(dayOffset);

    // Fetch real paths from backend for each leg
    const segmentsWithRealPaths: ClassSegment[] = [];
    for (const classItem of fakeSchedule) {
      try {
        const pathResponse = await fetch(`${API_BASE}/path`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ from: classItem.from, to: classItem.to }),
        });

        if (pathResponse.ok) {
          const pathData = await pathResponse.json();
          segmentsWithRealPaths.push({
            ...classItem,
            pathData,
          });
        } else {
          // Fallback to fake data if backend fails
          segmentsWithRealPaths.push(classItem);
        }
      } catch (err) {
        console.error("Error fetching path:", err);
        // Fallback to fake data if backend fails
        segmentsWithRealPaths.push(classItem);
      }
    }

    setScheduleLegs(segmentsWithRealPaths);
    setLoading(false);
  };

  const loadScheduleForDate = async (date: Date) => {
    setLoading(true);
    setError("");
    const dateStr = formatDate(date);

    try {
      const response = await fetch(`${API_BASE}/schedule/travel?date=${dateStr}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to load schedule");
      }

      const legs = await response.json();

      if (legs.length === 0) {
        setScheduleLegs([]);
        setError("No classes scheduled for this date.");
        return;
      }

      // Fetch path data for each leg from backend
      const segmentsWithPaths: ClassSegment[] = [];
      for (const leg of legs) {
        try {
          const pathResponse = await fetch(`${API_BASE}/path`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ from: leg.from, to: leg.to }),
          });

          if (pathResponse.ok) {
            const pathData = await pathResponse.json();
            segmentsWithPaths.push({
              className: leg.className || "Class",
              fullName: leg.fullName || leg.className || "Class",
              from: leg.from,
              to: leg.to,
              location: leg.location || `${leg.to}`,
              time: leg.time || "",
              pathData,
            });
          } else {
            segmentsWithPaths.push({
              className: leg.className || "Class",
              fullName: leg.fullName || leg.className || "Class",
              from: leg.from,
              to: leg.to,
              location: leg.location || `${leg.to}`,
              time: leg.time || "",
            });
          }
        } catch (err) {
          console.error("Error fetching path for leg:", err);
          segmentsWithPaths.push({
            className: leg.className || "Class",
            fullName: leg.fullName || leg.className || "Class",
            from: leg.from,
            to: leg.to,
            location: leg.location || `${leg.to}`,
            time: leg.time || "",
          });
        }
      }

      setScheduleLegs(segmentsWithPaths);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(String(err));
      }
      setScheduleLegs([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomRoute = async () => {
    if (!customFrom || !customTo) return;
    setCustomLoading(true);
    setCustomError("");
    setSelectedClassIndex(null);

    try {
      const response = await fetch(`${API_BASE}/path`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from: customFrom, to: customTo }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Unable to load route");
      }

      const pathData = await response.json();
      setCustomPath(pathData);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setCustomError(message);
      setCustomPath(null);
    } finally {
      setCustomLoading(false);
    }
  };

  const swapCustomPoints = () => {
    setCustomFrom(customTo);
    setCustomTo(customFrom);
  };

  const clearCustomRoute = () => {
    setCustomPath(null);
    setCustomError("");
  };

  const handleClassClick = (index: number) => {
    setSelectedClassIndex(selectedClassIndex === index ? null : index);
  };

  const selectedLeg = selectedClassIndex !== null ? scheduleLegs[selectedClassIndex] : null;
  const selectedPath = selectedLeg?.pathData ?? null;
  const selectedDistance = selectedLeg?.pathData?.distance_formatted ?? "–";
  const totalDistance = scheduleLegs.reduce((sum, leg) => sum + (leg.pathData?.distance ?? 0), 0);
  const activePath = activeView === "quick" ? customPath : selectedPath;
  const activeRouteLabel =
    activeView === "quick"
      ? customPath
        ? `${customPath.from.code} → ${customPath.to.code}`
        : `${customFrom} → ${customTo}`
      : selectedLeg
        ? `${selectedLeg.from} → ${selectedLeg.to}`
        : null;
  const activeDistance = activeView === "quick" ? customPath?.distance_formatted ?? "–" : selectedDistance;
  const isToday = dayOffset === 0;

  return (
    <div className="app-container">
      {/* Left Sidebar */}
      <div className="sidebar">
        <div className="sidebar-content">
          {/* Header */}
          <div className="header-card">
            <div className="brand-chip">UWay Navigator</div>
            <h1 className="app-title">Plan your day with clarity</h1>
            <p className="app-subtitle">Minimal routes, on-time arrivals, zero confusion.</p>

            <div className="stat-grid">
              <div className="stat-card">
                <span className="stat-label">Classes</span>
                <span className="stat-value">{scheduleLegs.length || "—"}</span>
                <span className="stat-hint">on this day</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Route</span>
                <span className="stat-value">
                  {activeView === "quick"
                    ? `${customFrom} → ${customTo}`
                    : selectedLeg
                      ? `${selectedLeg.from} → ${selectedLeg.to}`
                      : "Tap a class"}
                </span>
                <span className="stat-hint">{activeView === "quick" ? "set any two buildings" : "visualize your next walk"}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Distance</span>
                <span className="stat-value">{activeDistance}</span>
                <span className="stat-hint">{activeView === "quick" ? "from building picker" : totalDistance > 0 ? `${(totalDistance / 1000).toFixed(1)} km total` : "awaiting data"}</span>
              </div>
            </div>
          </div>

          <div className="view-toggle">
            <button
              className={`view-btn ${activeView === "schedule" ? "active" : ""}`}
              onClick={() => setActiveView("schedule")}
            >
              Schedule
            </button>
            <button className={`view-btn ${activeView === "quick" ? "active" : ""}`} onClick={() => setActiveView("quick")}>
              Quick route
            </button>
          </div>

          {activeView === "schedule" && (
            <div className="date-nav">
              <div className="date-nav-controls">
                <button className="nav-arrow" onClick={goToPreviousDay} aria-label="Previous day">
                  ‹
                </button>
                <div className="date-display">
                  <div className="current-date">{formatDisplayDate(currentDate)}</div>
                  <div className="date-subtext">{getDateSubtext(currentDate)}</div>
                </div>
                <button className="nav-arrow" onClick={goToNextDay} aria-label="Next day">
                  ›
                </button>
              </div>
              {!isToday && (
                <button className="today-btn" onClick={goToToday}>
                  Back to Today
                </button>
              )}
            </div>
          )}

          {activeView === "quick" && (
            <div className="custom-route-card">
              <div className="custom-route-top">
                <div>
                  <div className="custom-title">Quick route</div>
                  <div className="custom-subtitle">Pick any two buildings and preview the walk.</div>
                </div>
                {customPath && (
                  <button className="ghost-btn" onClick={clearCustomRoute}>
                    Clear
                  </button>
                )}
              </div>
              <div className="custom-fields">
                <div className="custom-field">
                  <label htmlFor="from-select">From</label>
                  <select
                    id="from-select"
                    value={customFrom}
                    onChange={(e) => setCustomFrom(e.target.value)}
                    disabled={customLoading || buildingsLoading}
                  >
                    {buildings.map((b) => (
                      <option key={b.code} value={b.code}>
                        {b.code} — {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button className="swap-btn" onClick={swapCustomPoints} aria-label="Swap buildings" disabled={customLoading}>
                  ⇅
                </button>
                <div className="custom-field">
                  <label htmlFor="to-select">To</label>
                  <select
                    id="to-select"
                    value={customTo}
                    onChange={(e) => setCustomTo(e.target.value)}
                    disabled={customLoading || buildingsLoading}
                  >
                    {buildings.map((b) => (
                      <option key={b.code} value={b.code}>
                        {b.code} — {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {buildingsLoading && <div className="custom-note">Loading buildings from server…</div>}
              {buildingsError && <div className="custom-error">{buildingsError}</div>}
              {customError && <div className="custom-error">{customError}</div>}
              <button className="primary-btn" onClick={fetchCustomRoute} disabled={customLoading || buildingsLoading}>
                {customLoading ? "Loading route..." : "Show route"}
              </button>
            </div>
          )}

          {activeView === "schedule" && (
            <div className="schedule-container">
              <h2 className="schedule-title">
                <svg className="schedule-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Classes
              </h2>

              {loading && <div className="loading-message">Loading schedule...</div>}

              {error && !loading && <div className="error-message">{error}</div>}

              {!loading && !error && scheduleLegs.length === 0 && (
                <div className="empty-message">No classes scheduled for this day.</div>
              )}

              {!loading && scheduleLegs.length > 0 && (
                <div className="class-list">
                  {scheduleLegs.map((classItem, index) => (
                    <div
                      key={`${classItem.className}-${index}`}
                      className={`class-item ${selectedClassIndex === index ? "selected" : ""}`}
                      onClick={() => handleClassClick(index)}
                    >
                      <div className="class-number">{index + 1}</div>
                      <div className="class-details">
                        <div className="class-name">{classItem.className}</div>
                        <div className="class-fullname">{classItem.fullName}</div>
                        <div className="class-info-row">
                          <svg className="class-icon time" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>{classItem.time}</span>
                        </div>
                        <div className="class-info-row">
                          <svg className="class-icon location" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span>{classItem.location}</span>
                        </div>
                        {index > 0 && selectedClassIndex === index && classItem.pathData && (
                          <div className="class-route-info">
                            <svg className="class-route-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                            </svg>
                            <span>Route from {scheduleLegs[index - 1].from}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Map */}
      <div className="map-container">
        <div className="map-overlay">
          <div className="map-badge">Route preview</div>
          <div className="map-text">
            {activePath ? (
              <>
                <span>{activeRouteLabel}</span>
                <small>{activeDistance === "–" ? "Distance coming from backend" : activeDistance}</small>
              </>
            ) : activeView === "quick" ? (
              <>
                <span>Pick two buildings and press “Show route”</span>
                <small>Loaded from your campus pathfinder</small>
              </>
            ) : (
              <>
                <span>Choose a class to render its walk</span>
                <small>Paths load from your backend</small>
              </>
            )}
          </div>
        </div>
        <MapContainer
          center={[43.471222, -80.542685]}
          zoom={16.5}
          zoomSnap={0.25}
          minZoom={16}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}" />

          {activePath && activePath.path.length > 0 && (
            <>
              <Polyline
                positions={activePath.path.map((p) => [p.lat, p.lng])}
                pathOptions={{
                  color: "#ec4899",
                  weight: 6,
                  opacity: 0.8,
                }}
              />
              <Marker position={[activePath.path[0].lat, activePath.path[0].lng]}>
                <Popup>
                  <strong>Start: {activePath.from.code}</strong>
                  <br />
                  {activePath.from.name}
                </Popup>
              </Marker>
              <Marker
                position={[
                  activePath.path[activePath.path.length - 1].lat,
                  activePath.path[activePath.path.length - 1].lng,
                ]}
              >
                <Popup>
                  <strong>End: {activePath.to.code}</strong>
                  <br />
                  {activePath.to.name}
                </Popup>
              </Marker>
            </>
          )}
        </MapContainer>
      </div>
    </div>
  );
}

export default App;
