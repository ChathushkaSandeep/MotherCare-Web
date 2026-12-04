package com.nibm.mothercare.entity;

import jakarta.persistence.*;

// Midwife profile table
@Entity
@Table(name = "midwife_profile")
public class MidwifeProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "midwife_id")
    private Integer midwifeId;

    @Column(name = "user_id", nullable = false)
    private Integer userId;

    // Getters

    public Integer getMidwifeId() { return midwifeId; }
    public Integer getUserId()    { return userId; }
}
