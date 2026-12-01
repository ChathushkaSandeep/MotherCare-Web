package com.nibm.mothercare.service;

import com.nibm.mothercare.entity.PregnantMother;
import com.nibm.mothercare.entity.User;
import com.nibm.mothercare.repository.PregnantMotherRepository;
import com.nibm.mothercare.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class MotherRegistrationService {

    private final UserRepository userRepository;
    private final PregnantMotherRepository pregnantMotherRepository;
    private final PasswordEncoder passwordEncoder;

    public MotherRegistrationService(
            UserRepository userRepository,
            PregnantMotherRepository pregnantMotherRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.pregnantMotherRepository = pregnantMotherRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public PregnantMother registerMother(
            String name,
            String email,
            String password,
            String phone,
            String address,
            String dateOfBirth) {

        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Name is required");
        }
        if (email == null || !email.trim().matches("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$")) {
            throw new IllegalArgumentException("Valid email is required");
        }
        if (password == null || password.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters");
        }

        String normalizedEmail = email.trim().toLowerCase();

        if (userRepository.findByEmail(normalizedEmail).isPresent()
                || pregnantMotherRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new IllegalArgumentException("Email already exists");
        }

        String encodedPassword = passwordEncoder.encode(password);

        // Create User
        User user = new User();
        user.setName(name.trim());
        user.setEmail(normalizedEmail);
        user.setPassword(encodedPassword);
        user.setPhone(phone);
        user.setAddress(address);
        user.setDateOfBirth(dateOfBirth);
        user.setRole("MOTHER");
        user.setCreatedAt(LocalDate.now().toString());

        User savedUser = userRepository.save(user);

        // Create Pregnant Mother
        PregnantMother mother = new PregnantMother();
        mother.setName(name.trim());
        mother.setEmail(normalizedEmail);
        mother.setPassword(encodedPassword);
        mother.setPhone(phone);
        mother.setAddress(address);
        mother.setDateOfBirth(dateOfBirth);
        mother.setRegisteredAt(LocalDate.now().toString());
        mother.setUser(savedUser);

        return pregnantMotherRepository.save(mother);
    }
}
