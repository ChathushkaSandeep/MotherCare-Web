package com.nibm.mothercare.pregnantmother;

import com.nibm.mothercare.R;
import com.nibm.mothercare.SessionManager;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

public class MotherProfileActivity extends AppCompatActivity {

    private TextView txtProfileName;
    private TextView txtProfilePhone;
    private TextView txtProfileEmail;
    private TextView txtProfileAddress;
    private TextView txtEmergencyName;
    private TextView txtEmergencyPhone;

    private ImageView btnMotherProfileBack;
    private TextView btnEditMotherProfile;

    private SharedPreferences preferences;

    private String userId;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        setContentView(R.layout.activity_mother_profile);

        preferences = getSharedPreferences(
                "mothercare_mother_profile",
                MODE_PRIVATE
        );

        // Get currently logged-in user ID
        int loggedUserId = SessionManager.getUserId();

        if (loggedUserId != -1) {
            userId = String.valueOf(loggedUserId);
        } else {
            userId = preferences.getString("current_user_id", null);
        }

        initializeViews();

        btnMotherProfileBack.setOnClickListener(v -> finish());

        btnEditMotherProfile.setOnClickListener(v -> {

            Intent intent = new Intent(
                    MotherProfileActivity.this,
                    EditMotherProfileActivity.class
            );

            intent.putExtra("userId", userId);

            startActivity(intent);
        });

        loadProfile();
    }

    private void initializeViews() {

        btnMotherProfileBack =
                findViewById(R.id.btnMotherProfileBack);

        btnEditMotherProfile =
                findViewById(R.id.btnEditMotherProfile);

        txtProfileName =
                findViewById(R.id.txtProfileName);

        txtProfilePhone =
                findViewById(R.id.txtProfilePhone);

        txtProfileEmail =
                findViewById(R.id.txtProfileEmail);

        txtProfileAddress =
                findViewById(R.id.txtProfileAddress);

        txtEmergencyName =
                findViewById(R.id.txtEmergencyName);

        txtEmergencyPhone =
                findViewById(R.id.txtEmergencyPhone);
    }

    @Override
    protected void onResume() {
        super.onResume();

        if (preferences != null && txtProfileName != null) {
            loadProfile();
        }
    }

    private void loadProfile() {

        if (userId == null || userId.trim().isEmpty()) {

            showDefaultDetails();

            return;
        }

        // Load details belonging to the logged-in user
        txtProfileName.setText(
                getValue("name", "Mother Name")
        );

        txtProfilePhone.setText(
                getValue("phone", "Not added")
        );

        txtProfileEmail.setText(
                getValue("email", "Not added")
        );

        txtProfileAddress.setText(
                getValue("address", "Not added")
        );

        txtEmergencyName.setText(
                getValue("emergency_name", "Not added")
        );

        txtEmergencyPhone.setText(
                getValue("emergency_phone", "Not added")
        );
    }

    private String getValue(String field, String defaultValue) {

        return preferences.getString(
                "mother_" + userId + "_" + field,
                defaultValue
        );
    }

    private void showDefaultDetails() {

        txtProfileName.setText("Mother Name");
        txtProfilePhone.setText("Not available");
        txtProfileEmail.setText("Not available");
        txtProfileAddress.setText("Not available");
        txtEmergencyName.setText("Not available");
        txtEmergencyPhone.setText("Not available");
    }
}