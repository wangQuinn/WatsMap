import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";
import "leaflet/dist/leaflet.css";
import LandingPage from "./LandingPage";
import AuthPage from "./AuthPage";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import Onboarding from "./Onboarding";

function MapView() {
  return (
    <div id="map_wrapper">
      <MapContainer
        className="map"
        center={[43.471222, -80.542685]}
        zoom={17}
        minZoom={16}
        scrollWheelZoom={true}
      >
        <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}" />

        <Marker position={[43.471222, -80.542685]}>
          <Popup>
            A pretty CSS3 popup.
            <br /> Easily customizable.
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/map" element={<MapView />} />
        <Route path="/onboarding" element={<Onboarding />} />
      </Routes>
    </Router>
  );
}

export default App;
