import "./App.css";
import "leaflet/dist/leaflet.css";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

function App() {
  return (
    <div id="map_wrapper">
      <MapContainer
        className="map"
        center={[43.471222, -80.542685]}
        zoom={16.5}
        zoomSnap = {0.25}
        minZoom = {16}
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

export default App;
