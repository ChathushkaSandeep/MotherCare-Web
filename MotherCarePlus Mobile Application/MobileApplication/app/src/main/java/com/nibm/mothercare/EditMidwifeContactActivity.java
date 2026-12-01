package com.nibm.mothercare;

import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

public class EditMidwifeContactActivity extends AppCompatActivity {

    private EditText editMidwifeName, editMidwifePhone,
            editMidwifeEmail, editMidwifeAddress,
            editMohDivision, editRegistrationNumber;

    private ImageView btnEditContactBack;
    private Button btnSaveMidwifeContact, btnCancelMidwifeContact;

    private SharedPreferences preferences;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_edit_midwife_contact);

        preferences = getSharedPreferences(
                "midwife_profile", MODE_PRIVATE);

        initializeViews();
        loadProfile();

        btnEditContactBack.setOnClickListener(v -> finish());

        btnCancelMidwifeContact.setOnClickListener(v -> finish());

        btnSaveMidwifeContact.setOnClickListener(v -> saveProfile());
    }

    private void initializeViews() {

        editMidwifeName = findViewById(R.id.editMidwifeName);
        editMidwifePhone = findViewById(R.id.editMidwifePhone);
        editMidwifeEmail = findViewById(R.id.editMidwifeEmail);
        editMidwifeAddress = findViewById(R.id.editMidwifeAddress);

        editMohDivision = findViewById(R.id.editMohDivision);

        editRegistrationNumber =
                findViewById(R.id.editRegistrationNumber);

        btnEditContactBack =
                findViewById(R.id.btnEditContactBack);

        btnSaveMidwifeContact =
                findViewById(R.id.btnSaveMidwifeContact);

        btnCancelMidwifeContact =
                findViewById(R.id.btnCancelMidwifeContact);
    }

    private void loadProfile() {

        editMidwifeName.setText(
                preferences.getString("name", ""));

        editMidwifePhone.setText(
                preferences.getString("phone", ""));

        editMidwifeEmail.setText(
                preferences.getString("email", ""));

        editMidwifeAddress.setText(
                preferences.getString("address", ""));

        editMohDivision.setText(
                preferences.getString("moh_division", ""));

        editRegistrationNumber.setText(
                preferences.getString("registration_number", ""));
    }

    private void saveProfile() {

        String name = editMidwifeName.getText().toString().trim();
        String phone = editMidwifePhone.getText().toString().trim();
        String email = editMidwifeEmail.getText().toString().trim();
        String address = editMidwifeAddress.getText().toString().trim();
        String division = editMohDivision.getText().toString().trim();

        String registration =
                editRegistrationNumber.getText().toString().trim();

        if (name.isEmpty()) {
            editMidwifeName.setError("Please enter your name");
            editMidwifeName.requestFocus();
            return;
        }

        if (phone.isEmpty()) {
            editMidwifePhone.setError("Please enter phone number");
            editMidwifePhone.requestFocus();
            return;
        }

        preferences.edit()
                .putString("name", name)
                .putString("phone", phone)
                .putString("email", email)
                .putString("address", address)
                .putString("moh_division", division)
                .putString("registration_number", registration)
                .apply();

        Toast.makeText(
                this,
                "Contact information updated successfully!",
                Toast.LENGTH_SHORT
        ).show();

        finish();
    }
}