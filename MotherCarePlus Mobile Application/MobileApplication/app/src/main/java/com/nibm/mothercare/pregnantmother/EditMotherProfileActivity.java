package com.nibm.mothercare.pregnantmother;

import com.nibm.mothercare.R;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class EditMotherProfileActivity extends AppCompatActivity {

    private EditText editMotherName, editMotherPhone,
            editMotherEmail, editMotherAddress,
            editEmergencyContactName, editEmergencyContactPhone;

    private Button btnSaveMotherProfile, btnCancelMotherProfile;

    private TextView btnMotherProfileBack;

    private SharedPreferences preferences;
    private String userId;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_edit_mother_profile);

        preferences = getSharedPreferences(
                "mothercare_mother_profile", MODE_PRIVATE);

        userId = getIntent().getStringExtra("userId");

        if (userId == null) {
            userId = "default";
        }

        initializeViews();
        loadProfile();

        btnMotherProfileBack.setOnClickListener(v -> finish());

        btnCancelMotherProfile.setOnClickListener(v -> finish());

        btnSaveMotherProfile.setOnClickListener(v -> saveProfile());
    }

    private void initializeViews() {

        btnMotherProfileBack =
                findViewById(R.id.btnMotherProfileBack);

        editMotherName = findViewById(R.id.editMotherName);
        editMotherPhone = findViewById(R.id.editMotherPhone);
        editMotherEmail = findViewById(R.id.editMotherEmail);
        editMotherAddress = findViewById(R.id.editMotherAddress);

        editEmergencyContactName =
                findViewById(R.id.editEmergencyContactName);

        editEmergencyContactPhone =
                findViewById(R.id.editEmergencyContactPhone);

        btnSaveMotherProfile =
                findViewById(R.id.btnSaveMotherProfile);

        btnCancelMotherProfile =
                findViewById(R.id.btnCancelMotherProfile);
    }

    private void loadProfile() {

        editMotherName.setText(getValue("name"));
        editMotherPhone.setText(getValue("phone"));
        editMotherEmail.setText(getValue("email"));
        editMotherAddress.setText(getValue("address"));

        editEmergencyContactName.setText(
                getValue("emergency_name"));

        editEmergencyContactPhone.setText(
                getValue("emergency_phone"));
    }

    private String getValue(String field) {

        return preferences.getString(
                "mother_" + userId + "_" + field,
                ""
        );
    }

    private void saveProfile() {

        String name = editMotherName.getText().toString().trim();
        String phone = editMotherPhone.getText().toString().trim();
        String email = editMotherEmail.getText().toString().trim();
        String address = editMotherAddress.getText().toString().trim();

        String emergencyName =
                editEmergencyContactName.getText().toString().trim();

        String emergencyPhone =
                editEmergencyContactPhone.getText().toString().trim();

        if (name.isEmpty()) {
            editMotherName.setError("Please enter your name");
            editMotherName.requestFocus();
            return;
        }

        if (emergencyPhone.isEmpty()) {
            editEmergencyContactPhone.setError(
                    "Please enter emergency contact number");
            editEmergencyContactPhone.requestFocus();
            return;
        }

        preferences.edit()
                .putString("mother_" + userId + "_name", name)
                .putString("mother_" + userId + "_phone", phone)
                .putString("mother_" + userId + "_email", email)
                .putString("mother_" + userId + "_address", address)
                .putString("mother_" + userId + "_emergency_name", emergencyName)
                .putString("mother_" + userId + "_emergency_phone", emergencyPhone)
                .apply();

        Toast.makeText(
                this,
                "Profile updated successfully!",
                Toast.LENGTH_SHORT
        ).show();

        finish();
    }
}