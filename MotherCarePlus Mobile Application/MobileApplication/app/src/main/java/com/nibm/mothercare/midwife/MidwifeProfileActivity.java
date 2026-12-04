package com.nibm.mothercare.midwife;

import com.nibm.mothercare.LoginActivity;
import com.nibm.mothercare.R;
import com.nibm.mothercare.RetrofitClient;
import com.nibm.mothercare.SessionManager;

import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import java.util.Map;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class MidwifeProfileActivity extends AppCompatActivity {

    private ImageView btnBack;
    private TextView txtMidwifeFullName, txtMohDivision;
    private TextView txtStatPatients, txtStatHighRisk;
    private TextView btnEditProfile, btnSyncData, btnMOHHotline, btnLogout;

    private SharedPreferences preferences;
    private String originalName;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_midwife_profile);

        if (getSupportActionBar() != null) {
            getSupportActionBar().hide();
        }

        preferences = getSharedPreferences("midwife_profile", MODE_PRIVATE);
        initializeViews();

        btnBack.setOnClickListener(v -> finish());

        originalName = getIntent().getStringExtra("name");
        if (originalName == null || originalName.trim().isEmpty()) {
            originalName = SessionManager.getName();
        }

        txtStatPatients.setText("--");
        txtStatHighRisk.setText("--");
        loadLocalProfile();
        syncProfileAndStats(false);

        btnEditProfile.setOnClickListener(v ->
                startActivity(new Intent(MidwifeProfileActivity.this, EditMidwifeContactActivity.class)));

        btnSyncData.setOnClickListener(v -> syncProfileAndStats(true));

        btnMOHHotline.setOnClickListener(v -> {
            try {
                startActivity(new Intent(Intent.ACTION_DIAL, Uri.parse("tel:1990")));
            } catch (Exception e) {
                Toast.makeText(this, "Emergency Hotline: 1990", Toast.LENGTH_SHORT).show();
            }
        });

        btnLogout.setOnClickListener(v -> {
            SessionManager.clear();
            preferences.edit().clear().apply();
            Intent intent = new Intent(MidwifeProfileActivity.this, LoginActivity.class);
            intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            startActivity(intent);
            finish();
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadLocalProfile();
        syncProfileAndStats(false);
    }

    // Bind profile views
    private void initializeViews() {
        btnBack = findViewById(R.id.btnBack);
        txtMidwifeFullName = findViewById(R.id.txtMidwifeFullName);
        txtMohDivision = findViewById(R.id.txtMohDivision);
        txtStatPatients = findViewById(R.id.txtStatPatients);
        txtStatHighRisk = findViewById(R.id.txtStatHighRisk);
        btnEditProfile = findViewById(R.id.btnEditProfile);
        btnSyncData = findViewById(R.id.btnSyncData);
        btnMOHHotline = findViewById(R.id.btnMOHHotline);
        btnLogout = findViewById(R.id.btnLogout);
    }

    // Show saved details from session
    private void loadLocalProfile() {
        String name = preferences.getString("name",
                (originalName != null && !originalName.trim().isEmpty()) ? originalName : "Midwife Officer");
        String division = preferences.getString("moh_division", "Public Health Midwife (PHM)");
        txtMidwifeFullName.setText(name);
        txtMohDivision.setText(division);
    }

    // Load latest profile and stats from API
    private void syncProfileAndStats(boolean showToast) {
        RetrofitClient.getApiService().getMidwifeProfile().enqueue(new Callback<Map<String, Object>>() {
            @Override
            public void onResponse(Call<Map<String, Object>> call, Response<Map<String, Object>> response) {
                if (isFinishing() || isDestroyed()) return;
                if (response.isSuccessful() && response.body() != null) {
                    Map<String, Object> body = response.body();
                    String name = body.get("name") != null ? String.valueOf(body.get("name")) : "";
                    String area = body.get("area") != null ? String.valueOf(body.get("area")) : "";
                    String phone = body.get("phone") != null ? String.valueOf(body.get("phone")) : "";
                    String email = body.get("email") != null ? String.valueOf(body.get("email")) : "";

                    SharedPreferences.Editor ed = preferences.edit();
                    if (!name.isEmpty() && !"null".equals(name)) {
                        ed.putString("name", name);
                        txtMidwifeFullName.setText(name);
                    }
                    if (!area.isEmpty() && !"null".equals(area)) {
                        ed.putString("moh_division", area);
                        txtMohDivision.setText("Public Health Midwife • " + area);
                    }
                    if (!phone.isEmpty() && !"null".equals(phone)) ed.putString("phone", phone);
                    if (!email.isEmpty() && !"null".equals(email)) ed.putString("email", email);
                    ed.apply();
                }
            }

            @Override
            public void onFailure(Call<Map<String, Object>> call, Throwable t) {}
        });

        RetrofitClient.getApiService().getMidwifeDashboard(SessionManager.getUserId())
                .enqueue(new Callback<MidwifeDashboardResponse>() {
                    @Override
                    public void onResponse(Call<MidwifeDashboardResponse> call, Response<MidwifeDashboardResponse> response) {
                        if (isFinishing() || isDestroyed()) return;
                        if (response.isSuccessful() && response.body() != null) {
                            txtStatPatients.setText(String.valueOf(response.body().getTotalPatients()));
                            txtStatHighRisk.setText(String.valueOf(response.body().getHighRisk()));
                            if (showToast) {
                                Toast.makeText(MidwifeProfileActivity.this,
                                        "Synced with MotherCare+ server.", Toast.LENGTH_SHORT).show();
                            }
                        }
                    }

                    @Override
                    public void onFailure(Call<MidwifeDashboardResponse> call, Throwable t) {
                        if (showToast && !isFinishing() && !isDestroyed()) {
                            Toast.makeText(MidwifeProfileActivity.this,
                                    "Unable to sync: " + t.getMessage(), Toast.LENGTH_SHORT).show();
                        }
                    }
                });
    }
}
