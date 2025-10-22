import React, { useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';

const defaultIcon = new L.Icon({
	iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
	iconSize: [25, 41],
	iconAnchor: [12, 41],
	popupAnchor: [1, -34],
	shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
	shadowSize: [41, 41],
});

export default function Map({ tasks, onTaskClick }) {
	const mapRef = useRef(null);

	const tasksWithLocation = tasks.filter(task => task.latitude && task.longitude);

	return (
		<MapContainer
			center={[-33.8688, 151.2093]} // Default center to Sydney
			zoom={12}
			style={{ height: '100%', width: '100%' }}
			whenCreated={map => mapRef.current = map}
		>
            <TileLayer
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors
                &copy; <a href="https://carto.com/attributions">CARTO</a>'
            />
			{tasksWithLocation.map(task => (
				<Marker
					key={task.id}
					position={[task.latitude, task.longitude]}
					icon={defaultIcon}
				>
					<Popup>
						<strong>{task.title}</strong>
						<br />
						Budget: ${task.budget}
                        <br />
                        <Link to={`#`} onClick={(e) => { e.preventDefault(); onTaskClick(task.id); }}>View Details</Link>
					</Popup>
				</Marker>
			))}
		</MapContainer>
	);
}