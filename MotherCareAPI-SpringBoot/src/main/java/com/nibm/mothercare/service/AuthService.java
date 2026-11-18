package com.nibm.mothercare.service;

import com.nibm.mothercare.dto.LoginRequest;
import com.nibm.mothercare.dto.LoginResponse;
import com.nibm.mothercare.dto.UserDto;
import com.nibm.mothercare.entity.Admin;
import com.nibm.mothercare.entity.Doctor;
import com.nibm.mothercare.entity.User;
import com.nibm.mothercare.repository.AdminRepository;
import com.nibm.mothercare.repository.DoctorRepository;
import com.nibm.mothercare.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * Service for user authentication.
 * Supports Admin, Doctor, Midwife, and Mother logins.
 */
@Service
public class AuthService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository,
                       DoctorRepository doctorRepository,
                       AdminRepository adminRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public LoginResponse login(LoginRequest request) {
        if (request.getEmail() == null || request.getEmail().trim().isEmpty() ||
            request.getPassword() == null || request.getPassword().isEmpty()) {
            return new LoginResponse(false, "Email and password are required");
        }

        String email = request.getEmail().trim();
        Optional<User> optionalUser = userRepository.findByEmail(email);
        
        // If not found in user table, check admin table directly
        if (optionalUser.isEmpty()) {
            Optional<Admin> optionalAdmin = adminRepository.findByEmail(email);
            if (optionalAdmin.isPresent()) {
                Admin admin = optionalAdmin.get();
                if (verifyPassword(request.getPassword(), admin.getPassword())) {
                    UserDto userDto = new UserDto();
                    userDto.setUser_id(admin.getAdminId());
                    userDto.setAdmin_id(admin.getAdminId());
                    userDto.setName(admin.getName());
                    userDto.setEmail(admin.getEmail());
                    userDto.setPhone(admin.getPhone());
                    userDto.setRole("admin");
                    userDto.setCreated_at(admin.getCreatedAt());
                    return new LoginResponse(true, "Login successful", userDto);
                }
            }
            
            // Check doctor table directly
            Optional<Doctor> optionalDoc = doctorRepository.findByEmail(email);
            if (optionalDoc.isPresent()) {
                Doctor doc = optionalDoc.get();
                if (verifyPassword(request.getPassword(), doc.getPassword())) {
                    UserDto userDto = new UserDto();
                    userDto.setUser_id(doc.getDoctorId());
                    userDto.setDoctor_id(doc.getDoctorId());
                    userDto.setName(doc.getName());
                    userDto.setEmail(doc.getEmail());
                    userDto.setPhone(doc.getPhone());
                    userDto.setSpecialization(doc.getSpecialization());
                    userDto.setRole("doctor");
                    return new LoginResponse(true, "Login successful", userDto);
                }
            }

            return new LoginResponse(false, "Invalid email or password");
        }

        User user = optionalUser.get();
        if (!verifyPassword(request.getPassword(), user.getPassword())) {
            return new LoginResponse(false, "Invalid email or password");
        }

        UserDto userDto = new UserDto(
                user.getUserId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getAddress(),
                user.getDateOfBirth(),
                user.getRole(),
                user.getCreatedAt()
        );

        // Enhance with doctor / admin context
        if ("doctor".equalsIgnoreCase(user.getRole())) {
            doctorRepository.findByEmail(user.getEmail()).ifPresent(doc -> {
                userDto.setDoctor_id(doc.getDoctorId());
                userDto.setSpecialization(doc.getSpecialization());
            });
            if (userDto.getDoctor_id() == null) {
                doctorRepository.findByUser_UserId(user.getUserId()).ifPresent(doc -> {
                    userDto.setDoctor_id(doc.getDoctorId());
                    userDto.setSpecialization(doc.getSpecialization());
                });
            }
        } else if ("admin".equalsIgnoreCase(user.getRole())) {
            adminRepository.findByEmail(user.getEmail()).ifPresent(admin -> {
                userDto.setAdmin_id(admin.getAdminId());
            });
        }

        return new LoginResponse(true, "Login successful", userDto);
    }

    private boolean verifyPassword(String rawPassword, String storedPassword) {
        if (storedPassword == null || rawPassword == null) return false;
        
        // 1. Try BCrypt verify (password_verify compatibility)
        if (storedPassword.startsWith("$2")) {
            if (passwordEncoder.matches(rawPassword, storedPassword)) {
                return true;
            }
        }

        // 2. Fallback to plain-text matching (for legacy / demo passwords)
        return storedPassword.equals(rawPassword);
    }
}
