package com.nibm.mothercare;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class MidwifeProfileActivity extends AppCompatActivity {

    private ImageView btnBack;

    private TextView txtMidwifeFullName, txtMohDivision;
    private TextView txtStatPatients, txtStatHighRisk;

    private TextView btnEditProfile, btnSyncData,
            btnMOHHotline, btnLogout;

    private SharedPreferences preferences;

    private String originalName;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        setContentView(R.layout.activity_midwife_profile);

        if (getSupportActionBar() != null) {
            getSupportActionBar().hide();
        }

        // SharedPreferences
        preferences = getSharedPreferences(
                "midwife_profile",
                MODE_PRIVATE
        );

        initializeViews();

        // Back Button
        btnBack.setOnClickListener(v -> finish());

        // Get name from Login
        originalName = getIntent().getStringExtra("name");

        if (originalName != null && !originalName.trim().isEmpty()) {

            if (!preferences.contains("name")) {
                preferences.edit()
                        .putString("name", originalName)
                        .apply();
            }
        }

        // Load Profile Information
        loadProfile();

        // Edit Contact Information
        btnEditProfile.setOnClickListener(v -> {

            Intent intent = new Intent(
                    MidwifeProfileActivity.this,
                    EditMidwifeContactActivity.class
            );

            startActivity(intent);
        });

        // Sync Data
        btnSyncData.setOnClickListener(v ->

                Toast.makeText(
                        MidwifeProfileActivity.this,
                        "Field Records synced with MOH Server successfully!",
                        Toast.LENGTH_SHORT
                ).show()
        );

        // MOH Hotline
        btnMOHHotline.setOnClickListener(v ->

                Toast.makeText(
                        MidwifeProfileActivity.this,
                        "Calling 1990 Emergency MOH Hotline...",
                        Toast.LENGTH_SHORT
                ).show()
        );

        // Logout
        btnLogout.setOnClickListener(v -> {

            Intent intent = new Intent(
                    MidwifeProfileActivity.this,
                    LoginActivity.class
            );

            intent.setFlags(
                    Intent.FLAG_ACTIVITY_NEW_TASK |
                            Intent.FLAG_ACTIVITY_CLEAR_TASK
            );

            startActivity(intent);
            finish();
        });
    }

    // Initialize Views
    private void initializeViews() {

        btnBack = findViewById(R.id.btnBack);

        txtMidwifeFullName =
                findViewById(R.id.txtMidwifeFullName);

        txtMohDivision =
                findViewById(R.id.txtMohDivision);

        txtStatPatients =
                findViewById(R.id.txtStatPatients);

        txtStatHighRisk =
                findViewById(R.id.txtStatHighRisk);

        btnEditProfile =
                findViewById(R.id.btnEditProfile);

        btnSyncData =
                findViewById(R.id.btnSyncData);

        btnMOHHotline =
                findViewById(R.id.btnMOHHotline);

        btnLogout =
                findViewById(R.id.btnLogout);
    }

    // Load Profile Details
    private void loadProfile() {

        String name = preferences.getString(
                "name",
                originalName != null ? originalName : "Midwife Officer"
        );

        String division = preferences.getString(
                "moh_division",
                "Public Health Midwife (PHM) • Galle MOH Division"
        );

        txtMidwifeFullName.setText(name);

        txtMohDivision.setText(division);

    }

    // Refresh Profile After Editing
    @Override
    protected void onResume() {
        super.onResume();

        if (preferences != null && txtMidwifeFullName != null) {
            loadProfile();
        }
    }
}