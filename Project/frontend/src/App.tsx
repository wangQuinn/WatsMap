import React, { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:5000/api";
const PATH_COLORS = ["#4CAF50", "#FF9800", "#03A9F4", "#9C27B0", "#F44336", "#009688"];

/* interface typing*/

interface Building {
  code: string;
  name: string;
  lat: number;
  lng: number;
}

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

interface TravelLeg {
  from: string;
  to: string;
}

export default function App() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [fromBuilding, setFromBuilding] = useState<string>("");
  const [toBuilding, setToBuilding] = useState<string>("");
  const [pathSegments, setPathSegments] = useState<PathData[]>([]);
  const [scheduleLegs, setScheduleLegs] = useState<TravelLeg[]>([]);
  const [date, setDate] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [scheduleText, setScheduleText] = useState<string>("");
  const [importing, setImporting] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>("");

  /* ---------- Load Buildings ---------- */
  useEffect(() => {
    fetch(`${API_BASE}/buildings`)
      .then((res) => res.json())
      .then((data) => {
        setBuildings(
          data.buildings.sort((a: Building, b: Building) =>
            a.code.localeCompare(b.code)
          )
        );
      })
      .catch(() => {
        setError(
          "Failed to load buildings. Make sure backend is running on port 5000."
        );
      });
  }, []);

  const fetchPath = async (from: string, to: string): Promise<PathData> => {
    const response = await fetch(`${API_BASE}/path`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from, to }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || `Failed to find path from ${from} to ${to}`);
    }

    return response.json();
  };

  /* Call Backend to Find Path*/
  const findPath = async () => {
    if (!fromBuilding || !toBuilding) {
      setError("Please select both buildings");
      return;
    }

    setError("");
    setSuccessMessage("");
    setLoading(true);

    try {
      const data = await fetchPath(fromBuilding, toBuilding);
      setPathSegments([data]);
      setScheduleLegs([]);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(String(err));
      }
      setPathSegments([]);
      setScheduleLegs([]);
      setSuccessMessage("");
    } finally {
      setLoading(false);
    }
  };

  const loadSchedule = async () => {
    if (!date) {
      setError("Please select a date");
      return;
    }

    setError("");
    setSuccessMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/schedule/travel?date=${date}`);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to load schedule");
      }

      const legs: TravelLeg[] = await response.json();

      if (legs.length === 0) {
        setScheduleLegs([]);
        setPathSegments([]);
        setError("No classes scheduled for that date.");
        return;
      }

      const segments: PathData[] = [];
      for (const leg of legs) {
        const seg = await fetchPath(leg.from, leg.to);
        segments.push(seg);
      }

      setPathSegments(segments);
      setScheduleLegs(legs);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(String(err));
      }
      setPathSegments([]);
      setScheduleLegs([]);
      setSuccessMessage("");
    } finally {
      setLoading(false);
    }
  };

  const importSchedule = async () => {
    if (!scheduleText.trim()) {
      setError("Paste your schedule text before importing.");
      return;
    }

    setError("");
    setSuccessMessage("");
    setImporting(true);

    try {
      const response = await fetch(`${API_BASE}/schedule/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: scheduleText }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to import schedule");
      }

      const data = await response.json();
      setSuccessMessage(`Imported ${data.imported} entries.`);
      setScheduleText("");
      setScheduleLegs([]);
      setPathSegments([]);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(String(err));
      }
    } finally {
      setImporting(false);
    }
  };

  const totalDistance = pathSegments.reduce((sum, seg) => sum + seg.distance, 0);
  const hasPaths = pathSegments.length > 0;
  const itineraryMarkers = hasPaths
    ? pathSegments.reduce(
        (acc, seg, idx) => {
          if (seg.path.length === 0) {
            return acc;
          }

          if (idx === 0) {
            const firstPoint = seg.path[0];
            acc.push({
              position: [firstPoint.lat, firstPoint.lng] as [number, number],
              label: `${idx + 1}. ${seg.from.code}`,
              name: seg.from.name,
            });
          }

          const endPoint = seg.path[seg.path.length - 1];
          acc.push({
            position: [endPoint.lat, endPoint.lng] as [number, number],
            label: `${idx + 2}. ${seg.to.code}`,
            name: seg.to.name,
          });

          return acc;
        },
        [] as { position: [number, number]; label: string; name: string }[]
      )
    : [];

  /* ---------- UI ---------- */

  return (
    <div style={{ display: "flex", height: "100vh", width: "100vw" }}>
      {/* LEFT SIDEBAR */}
      <div
        style={{
          width: "350px",
          padding: "20px",
          backgroundColor: "#f5f5f5",
          overflowY: "auto",
        }}
      >
        <h1 style={{ fontSize: "24px", marginBottom: "20px" }}>
          UWaterloo Pathfinder
        </h1>

        <div>
          {/* FROM SELECT */}
          <div style={{ marginBottom: "15px" }}>
            <label
              style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}
            >
              From:
            </label>
            <select
              value={fromBuilding}
              onChange={(e) => setFromBuilding(e.target.value)}
              style={{
                width: "100%",
                padding: "8px",
                fontSize: "14px",
                borderRadius: "4px",
                border: "1px solid #ccc",
              }}
            >
              <option value="">Select building...</option>
              {buildings.map((b) => (
                <option key={b.code} value={b.code}>
                   {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* TO SELECT */}
          <div style={{ marginBottom: "15px" }}>
            <label
              style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}
            >
              To:
            </label>
            <select
              value={toBuilding}
              onChange={(e) => setToBuilding(e.target.value)}
              style={{
                width: "100%",
                padding: "8px",
                fontSize: "14px",
                borderRadius: "4px",
                border: "1px solid #ccc",
              }}
            >
              <option value="">Select building...</option>
              {buildings.map((b) => (
                <option key={b.code} value={b.code}>
                   {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* BUTTON */}
          <button
            onClick={findPath}
            disabled={loading}
            style={{
              width: "100%",
              padding: "10px",
              backgroundColor: "silver",
              color: "black",
              border: "none",
              borderRadius: "4px",
              fontSize: "16px",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Finding Path..." : "Find Path"}
          </button>
        </div>

        <hr style={{ margin: "25px 0" }} />

        <div>
          <h2 style={{ fontSize: "18px", marginBottom: "10px" }}>
            Daily Schedule Route
          </h2>
          <label
            style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}
          >
            Date:
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{
              width: "100%",
              padding: "8px",
              fontSize: "14px",
              borderRadius: "4px",
              border: "1px solid #ccc",
              marginBottom: "10px",
            }}
          />
          <button
            onClick={loadSchedule}
            disabled={loading}
            style={{
              width: "100%",
              padding: "10px",
              backgroundColor: "#1976D2",
              color: "white",
              border: "none",
              borderRadius: "4px",
              fontSize: "16px",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Loading..." : "Load Day's Route"}
          </button>
          <p style={{ fontSize: "12px", color: "#555", marginTop: "6px" }}>
            Loads your classes for the day and plots the optimal campus walking route.
          </p>
        </div>

        <hr style={{ margin: "25px 0" }} />

        <div>
          <h2 style={{ fontSize: "18px", marginBottom: "10px" }}>Paste Schedule</h2>
          <textarea
            value={scheduleText}
            onChange={(e) => setScheduleText(e.target.value)}
            placeholder="Paste the Quest schedule export here"
            rows={8}
            style={{
              width: "100%",
              padding: "10px",
              fontSize: "14px",
              borderRadius: "4px",
              border: "1px solid #ccc",
              resize: "vertical",
            }}
          />
          <button
            onClick={importSchedule}
            disabled={importing}
            style={{
              width: "100%",
              marginTop: "10px",
              padding: "10px",
              backgroundColor: "#388E3C",
              color: "white",
              border: "none",
              borderRadius: "4px",
              fontSize: "16px",
              cursor: importing ? "not-allowed" : "pointer",
            }}
          >
            {importing ? "Importing..." : "Import Schedule"}
          </button>
          <p style={{ fontSize: "12px", color: "#555", marginTop: "6px" }}>
            Imports directly into the ScheduleData table used by the daily route view.
          </p>
        </div>

        {/* Errors */}
        {error && (
          <div
            style={{
              marginTop: "20px",
              padding: "10px",
              backgroundColor: "#ffebee",
              border: "1px solid #f44336",
              borderRadius: "4px",
              color: "#c62828",
            }}
          >
            {error}
          </div>
        )}

        {successMessage && (
          <div
            style={{
              marginTop: "20px",
              padding: "10px",
              backgroundColor: "#E8F5E9",
              border: "1px solid #66BB6A",
              borderRadius: "4px",
              color: "#2E7D32",
            }}
          >
            {successMessage}
          </div>
        )}

        {/* Path Summary */}
        {hasPaths && (
          <div
            style={{
              marginTop: "10px",
              padding: "15px",
              backgroundColor: "white",
              borderRadius: "4px",
              border: "1px solid #ddd",
            }}
          >
            <h3 style={{ marginBottom: "10px" }}>
              {scheduleLegs.length > 0 ? "Daily itinerary" : "Path found"}
            </h3>
            {scheduleLegs.length > 0 ? (
              <>
                <p>
                  <strong>Total distance:</strong> {totalDistance >= 1000
                    ? `${(totalDistance / 1000).toFixed(2)} km`
                    : `${Math.round(totalDistance)} m`}
                </p>
                <ol style={{ paddingLeft: "18px" }}>
                  {pathSegments.map((seg, idx) => (
                    <li key={`${seg.from.code}-${seg.to.code}-${idx}`} style={{ marginBottom: "6px" }}>
                      {seg.from.code} → {seg.to.code} ({seg.distance_formatted})
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <>
                <p>
                  <strong>From:</strong> {pathSegments[0].from.code}
                </p>
                <p>
                  <strong>To:</strong> {pathSegments[0].to.code}
                </p>
                <p>
                  <strong>Distance:</strong> {pathSegments[0].distance_formatted}
                </p>
                <p>
                  <strong>Waypoints:</strong> {pathSegments[0].path.length}
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* RIGHT: MAP */}
      <div style={{ flex: 1 }}>
        <MapContainer
          center={[43.471222, -80.542685]}
          zoom={16.5}
          zoomSnap={0.25}
          minZoom={16}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}" />

          {pathSegments.map((segment, idx) => (
            <Polyline
              key={`${segment.from.code}-${segment.to.code}-${idx}`}
              positions={segment.path.map((p) => [p.lat, p.lng])}
              pathOptions={{
                color: PATH_COLORS[idx % PATH_COLORS.length],
                weight: 5,
                opacity: 0.75,
              }}
            />
          ))}

          {itineraryMarkers.map((marker, idx) => (
            <Marker key={`${marker.label}-${idx}`} position={marker.position}>
              <Popup>
                <strong>{marker.label}</strong>
                <br />
                {marker.name}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
