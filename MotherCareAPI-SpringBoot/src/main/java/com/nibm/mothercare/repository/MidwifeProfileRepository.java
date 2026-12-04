package com.nibm.mothercare.repository;

import com.nibm.mothercare.entity.MidwifeProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

// Midwife profile repository
@Repository
public interface MidwifeProfileRepository extends JpaRepository<MidwifeProfile, Integer> {

    // Find midwife profile by user id
    Optional<MidwifeProfile> findByUserId(Integer userId);
}
