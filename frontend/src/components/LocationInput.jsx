import React, { useState, useEffect, useContext, useRef } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import { AuthContext } from "../pages/AuthContext";

export default function LocationInput({ onLocationVerified, error, initialVerifiedLocation = null }) {
  const { loggedIn } = useContext(AuthContext);

  const [address, setAddress] = useState("");
  const [verifiedLocation, setVerifiedLocation] = useState(null);
  const [status, setStatus] = useState("idle");
  const [verifyError, setVerifyError] = useState("");

  // Prevent calling onLocationVerified repeatedly on mount
  const hasInitialized = useRef(false);

  // Initialize state when editing
  useEffect(() => {
    if (initialVerifiedLocation && !hasInitialized.current) {
      setVerifiedLocation(initialVerifiedLocation);
      setAddress(initialVerifiedLocation.location || "");
      setStatus("confirmed");
      hasInitialized.current = true;
    }
  }, [initialVerifiedLocation]);

  const handleVerify = async () => {
    if (!address) {
      setVerifyError("Please enter an address to verify.");
      return;
    }

    setStatus("verifying");
    setVerifyError("");
    setVerifiedLocation(null);

    try {
      const token = localStorage.getItem("accessToken");
      const response = await axios.post(
        "http://127.0.0.1:8000/api/verify-address/",
        { address },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setVerifiedLocation(response.data);
      setStatus("verified");
    } catch (err) {
      setStatus("error");
      setVerifyError(err.response?.data?.error || "Could not verify address.");
    }
  };

  const handleConfirm = () => {
    if (verifiedLocation) {
      onLocationVerified(verifiedLocation);
      setStatus("confirmed");
    }
  };

  const handleReset = () => {
    setAddress("");
    setVerifiedLocation(null);
    setStatus("idle");
    setVerifyError("");
    onLocationVerified(null);
  };

  if (!loggedIn) return null;

  return (
    <div className="form-group">
      <label htmlFor="location">Location</label>

      {status !== "confirmed" ? (
        <>
          <div style={{ display: "flex", gap: "10px" }}>
            <input
              type="text"
              id="location"
              name="location"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g., 123 Main St, Sydney"
              style={{ flexGrow: 1 }}
              disabled={status === "verifying"}
            />
            <button
              type="button"
              onClick={handleVerify}
              disabled={status === "verifying"}
            >
              {status === "verifying" ? "Verifying..." : "Verify Address"}
            </button>
          </div>
          {verifyError && (
            <p
              className="error-message"
              style={{ fontSize: "0.9em", marginTop: "5px" }}
            >
              {verifyError}
            </p>
          )}
        </>
      ) : (
        <div
          className="verified-location-display"
          style={{
            padding: "10px",
            border: "1px solid #ccc",
            borderRadius: "4px",
            marginTop: "5px",
            color: "#000",
          }}
        >
          <p>
            <strong>Verified Location:</strong> {verifiedLocation?.location}
          </p>
          <button type="button" onClick={handleReset} style={{ marginTop: "5px" }}>
            Change
          </button>
        </div>
      )}

      {status === "verified" && verifiedLocation && (
        <div className="location-preview" style={{ marginTop: "15px" }}>
          <p>Please confirm this is the correct location:</p>
          <div style={{ height: "200px", width: "100%", marginBottom: "10px" }}>
            <MapContainer
              center={[verifiedLocation.latitude, verifiedLocation.longitude]}
              zoom={15}
              style={{ height: "100%", width: "100%" }}
              scrollWheelZoom={false}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors
                &copy; <a href="https://carto.com/attributions">CARTO</a>'
              />
              <Marker
                position={[verifiedLocation.latitude, verifiedLocation.longitude]}
              />
            </MapContainer>
          </div>
          <button
            type="button"
            onClick={handleConfirm}
            style={{ width: "100%" }}
          >
            Confirm Location
          </button>
        </div>
      )}

      {error && <p className="error-message">{error}</p>}
    </div>
  );
}
