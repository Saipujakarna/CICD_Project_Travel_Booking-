import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import '../style/main.css';

export default function Booking() {
  const location = useLocation();
  const navigate = useNavigate();
  const { stay, flight, car, members, date } = location.state || {};

  const item = stay || flight || car;
  if (!item) return <div className="page"><p>No booking data available.</p></div>;

  // 🟩 Ensure numeric calculation
  const totalAmount = Number(item.price) * Number(members);

  // 🟩 Paste this function here 👇
  const handleConfirm = async () => {
    try {
      const bookingData = {
        type: stay ? "stay" : flight ? "flight" : "car",
        itemName: item.name || item.route || "N/A",
        price: totalAmount,
        date: date,
      };

      const response = await fetch("http://localhost:9000/api/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify(bookingData),
      });

      if (!response.ok) throw new Error("Booking failed");

      const data = await response.json(); // ✅ Parse JSON
      console.log("Booking response:", data); // 🟢 Debug log

      // 🟩 Step 1: Booking confirmation popup
      await Swal.fire({
        title: "✅ Booking Confirmed!",
        text: data.message || "Your booking was successful.",
        icon: "success",
        confirmButtonText: "OK",
      });

      // 🟩 Step 2: Email confirmation popup (only if true)
      if (data.emailSent) {
        await Swal.fire({
          title: "📧 Email Sent Successfully!",
          text: `A confirmation email has been sent to ${data.email}`,
          icon: "info",
          confirmButtonText: "Proceed to Payment",
        });
      } else {
        await Swal.fire({
          title: "⚠️ Email Not Sent",
          text: "Booking created, but the email could not be delivered.",
          icon: "warning",
          confirmButtonText: "Proceed to Payment",
        });
      }

      // 🟩 Step 3: Navigate to payment page
      navigate("/payment", { state: { item, members, date, totalAmount } });

    } catch (error) {
      console.error("Booking error:", error);
      Swal.fire({
        title: "❌ Booking Failed",
        text: "There was an error creating your booking. Please try again.",
        icon: "error",
      });
    }
  };

  return (
    <div className="page">
      <h2>Booking Confirmation</h2>
      <div className="card">
        <h3>{item.name || item.route}</h3>
        {stay && (
          <>
            <p>Location: {item.location}</p>
            <p>Rating: {item.rating}</p>
          </>
        )}
        {flight && (
          <>
            <p>Airline: {item.airline}</p>
            <p>Departure: {item.departure}</p>
            <p>Arrival: {item.arrival}</p>
          </>
        )}
        {car && (
          <>
            <p>Seats: {item.seats}</p>
            <p>Transmission: {item.transmission}</p>
          </>
        )}
        <p>Price per person: ₹{item.price}</p>
        <p>Number of Persons: {members}</p>
        <p>Date: {date}</p>
        <p>Total Amount: ₹{totalAmount}</p>

        {/* 🟦 Confirm Button */}
        <button className="btn" onClick={handleConfirm}>
          Confirm & Proceed to Payment
        </button>
      </div>
    </div>
  );
}
