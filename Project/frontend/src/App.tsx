import React, { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

const API_BASE = "http://localhost:5000/api";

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

export default function App() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [fromBuilding, setFromBuilding] = useState<string>("");
  const [toBuilding, setToBuilding] = useState<string>("");
  const [pathData, setPathData] = useState<PathData | null>(null);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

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

  /* Call Backend to Find Path*/
  const findPath = async () => {
    if (!fromBuilding || !toBuilding) {
      setError("Please select both buildings");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/path`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from: fromBuilding, to: toBuilding }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to find path");
      }

      const data: PathData = await response.json();
      setPathData(data);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError(String(err));
      }
      setPathData(null);
    } finally {
      setLoading(false);
    }
  };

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

        {/* Path Summary */}
        {pathData && (
          <div
            style={{
              marginTop: "10px",
              padding: "15px",
              backgroundColor: "white",
              borderRadius: "4px",
              border: "1px solid #ddd",
            }}
          >
            <h3 style={{ marginBottom: "10px" }}>Path Found.</h3>
            <p>
              <strong>From:</strong> {pathData.from.code}
            </p>
            <p>
              <strong>To:</strong> {pathData.to.code}
            </p>
            <p>
              <strong>Distance:</strong> {pathData.distance_formatted}
            </p>
            <p>
              <strong>Waypoints:</strong> {pathData.path.length}
            </p>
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

          {pathData && (
            <>
              <Polyline
                positions={pathData.path.map((p) => [p.lat, p.lng])}
                color="#4CAF50"
                weight={5}
                opacity={0.7}
              />

              <Marker position={[pathData.path[0].lat, pathData.path[0].lng]}>
                <Popup>
                  <strong>START</strong>
                  <br />
                  {pathData.from.code} - {pathData.from.name}
                </Popup>
              </Marker>

              <Marker
                position={[
                  pathData.path[pathData.path.length - 1].lat,
                  pathData.path[pathData.path.length - 1].lng,
                ]}
              >
                <Popup>
                  <strong>END</strong>
                  <br />
                  {pathData.to.code} - {pathData.to.name}
                </Popup>
              </Marker>
            </>
          )}
        </MapContainer>
      </div>
    </div>
  );
}
