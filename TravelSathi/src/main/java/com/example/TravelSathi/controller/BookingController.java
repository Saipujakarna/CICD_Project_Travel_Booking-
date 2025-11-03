package com.example.TravelSathi.controller;

import com.example.TravelSathi.Entity.Booking;
import com.example.TravelSathi.Entity.User;
import com.example.TravelSathi.Repository.BookingRepository;
import com.example.TravelSathi.Repository.UserRepository;
import com.example.TravelSathi.Service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/booking")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody Booking booking) {
        // Get logged-in user's email
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Save booking
        booking.setUser(user);
        booking.setBookingDate(LocalDate.now());
        bookingRepository.save(booking);

        // ✅ Send confirmation email
        boolean emailSent = false;
        try {
            String subject = "Booking Confirmed - TravelSathi";
            String message = "Dear " + user.getName() + ",\n\n" +
                    "Your booking has been successfully confirmed!\n" +
                    "Booking Details:\n" + booking.toString() + "\n\n" +
                    "Thank you for choosing TravelSathi.";
            emailService.sendEmail(user.getEmail(), subject, message);
            emailSent = true;
        } catch (Exception e) {
            System.out.println("❌ Failed to send email: " + e.getMessage());
        }

        // ✅ Respond with JSON instead of plain text
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Booking created successfully.");
        response.put("email", user.getEmail());
        response.put("emailSent", emailSent);

        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<?> getUserBookings() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(
                bookingRepository.findAll().stream()
                        .filter(b -> b.getUser().getId().equals(user.getId()))
                        .toList()
        );
    }
}
