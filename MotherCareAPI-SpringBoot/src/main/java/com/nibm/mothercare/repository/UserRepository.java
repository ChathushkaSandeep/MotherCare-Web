package com.nibm.mothercare.repository;

import com.nibm.mothercare.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

// User table repository
@Repository
public interface UserRepository extends JpaRepository<User, Integer> {

    // Find user by email for login
    Optional<User> findByEmail(String email);
}
