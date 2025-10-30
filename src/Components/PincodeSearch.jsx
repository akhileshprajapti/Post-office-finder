import React, { useState } from "react";

export default function PincodeSearch() {
  const [pincode, setPincode] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // 🔍 Search by Pincode
  const searchPincode = async (code) => {
    const searchCode = code || pincode; // ✅ use passed code or input value
    if (!searchCode) return setMessage("Please enter a pincode");

    setLoading(true);
    setMessage("");
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${searchCode}`);
      const json = await res.json();
      if (json[0].Status === "Success") {
        setData(json[0].PostOffice);
        setMessage(`Results for Pincode: ${searchCode}`);
      } else {
        setData([]);
        setMessage("No data found for this pincode");
      }
    } catch (err) {
      setMessage("Error fetching data",err);
    } finally {
      setLoading(false);
    }
  };

  // 📍 Detect location and fetch pincode automatically
  const detectMyLocation = async () => {
    if (!navigator.geolocation) {
      setMessage("Geolocation not supported by your browser");
      return;
    }

    setLoading(true);
    setMessage("Detecting your location...");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Reverse geocode using OpenStreetMap (Nominatim)
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          const geoData = await geoRes.json();

          const postcode =
            geoData.address.postcode || geoData.address.postal_code;

          if (postcode) {
            setPincode(postcode);
            setMessage(`Detected Pincode: ${postcode}`);
            await searchPincode(postcode); // ✅ directly search detected pincode
          } else {
            setMessage("Couldn't find pincode for your location");
          }
        } catch (error) {
          setMessage("Error fetching location details", error);
        } finally {
          setLoading(false);
        }
      },
      (error) => {
        setLoading(false);
        if (error.code === 1) setMessage("Permission denied for location");
        else setMessage("Unable to detect location");
      }
    );
  };

  return (
    <div className="card">
      <div className="input-group">
        <input
          type="text"
          value={pincode}
          placeholder="Enter Pincode to find Post office (e.g., 110001)"
          onChange={(e) => setPincode(e.target.value)}
        />
        <button onClick={() => searchPincode()} disabled={loading}>
          {loading ? "Loading..." : "Search"}
        </button>
        <button onClick={detectMyLocation} className="detect-btn" disabled={loading}>
          📍 Detect My Location
        </button>
      </div>

      {message && <p className="message">{message}</p>}

      <div className="results">
        {data.map((office, index) => (
          <div key={index} className="result-card">
            <h3>{office.Name}</h3>
            <p>
              <strong>District:</strong> {office.District}
            </p>
            <p>
              <strong>State:</strong> {office.State}
            </p>
            <p>
              <strong>Delivery Status:</strong> {office.DeliveryStatus}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
