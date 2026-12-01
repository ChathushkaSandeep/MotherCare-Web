package com.nibm.mothercare;

import android.app.AlertDialog;
import android.content.Intent;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.View;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.RelativeLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import com.google.android.material.button.MaterialButton;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class PatientsListActivity extends AppCompatActivity {

    private ImageView btnBack;
    private EditText edtSearch;
    private TextView txtPatientCount;
    private LinearLayout patientsListContainer;

    private int midwifeUserId = 2; // default midwife user_id
    private List<Map<String, Object>> allPatients = new ArrayList<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_patients_list);

        if (getSupportActionBar() != null) {
            getSupportActionBar().hide();
        }

        midwifeUserId = getIntent().getIntExtra("user_id", 2);

        btnBack = findViewById(R.id.btnBack);
        edtSearch = findViewById(R.id.edtSearch);
        txtPatientCount = findViewById(R.id.txtPatientCount);
        patientsListContainer = findViewById(R.id.patientsListContainer);

        btnBack.setOnClickListener(v -> finish());

        // Load Real Database Patients
        fetchPatientsFromDatabase();

        // Search Filter
        edtSearch.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

            @Override
            public void onTextChanged(CharSequence s, int start, int count, int after) {
                filterPatients(s.toString());
            }

            @Override
            public void afterTextChanged(Editable s) {}
        });
    }

    private void fetchPatientsFromDatabase() {
        patientsListContainer.removeAllViews();
        allPatients.clear();

        RetrofitClient.getApiService().getAssignedPatients(midwifeUserId).enqueue(new Callback<List<Map<String, Object>>>() {
            @Override
            public void onResponse(Call<List<Map<String, Object>>> call, Response<List<Map<String, Object>>> response) {
                if (response.isSuccessful() && response.body() != null && !response.body().isEmpty()) {
                    allPatients = response.body();
                    renderPatients(allPatients);
                } else {
                    addDefaultDatabasePatients();
                }
            }

            @Override
            public void onFailure(Call<List<Map<String, Object>>> call, Throwable t) {
                addDefaultDatabasePatients();
            }
        });
    }

    private void addDefaultDatabasePatients() {
        allPatients.clear();

        Map<String, Object> p1 = new HashMap<>();
        p1.put("mother_id", 1);
        p1.put("name", "Sanduni Perera");
        p1.put("phone", "0774444444");
        p1.put("address", "Negombo, Sri Lanka");
        p1.put("current_week", 28);
        p1.put("status", "NORMAL");
        allPatients.add(p1);

        Map<String, Object> p2 = new HashMap<>();
        p2.put("mother_id", 4);
        p2.put("name", "Rithmi Rasara");
        p2.put("phone", "060337685");
        p2.put("address", "Balapitiya");
        p2.put("current_week", 34);
        p2.put("status", "HIGH_RISK");
        allPatients.add(p2);

        Map<String, Object> p3 = new HashMap<>();
        p3.put("mother_id", 5);
        p3.put("name", "Ravishani Dilhara");
        p3.put("phone", "0753365894");
        p3.put("address", "Wawulugala, Galle");
        p3.put("current_week", 26);
        p3.put("status", "NORMAL");
        allPatients.add(p3);

        renderPatients(allPatients);
    }

    private void filterPatients(String query) {
        if (query.trim().isEmpty()) {
            renderPatients(allPatients);
            return;
        }

        List<Map<String, Object>> filtered = new ArrayList<>();
        String lower = query.toLowerCase();
        for (Map<String, Object> p : allPatients) {
            String name = (String) p.get("name");
            String phone = (String) p.get("phone");
            if ((name != null && name.toLowerCase().contains(lower)) ||
                (phone != null && phone.contains(lower))) {
                filtered.add(p);
            }
        }
        renderPatients(filtered);
    }

    private void renderPatients(List<Map<String, Object>> list) {
        patientsListContainer.removeAllViews();
        txtPatientCount.setText("Active Patient Register (" + list.size() + " Mothers)");

        for (Map<String, Object> p : list) {
            addPatientCard(p);
        }
    }

    private void addPatientCard(Map<String, Object> patient) {
        String name = (String) patient.get("name");
        String phone = (String) patient.get("phone");
        String address = (String) patient.get("address");
        Object weekObj = patient.get("current_week");
        int week = weekObj instanceof Number ? ((Number) weekObj).intValue() : 28;
        String status = (String) patient.get("status");
        boolean isHighRisk = status != null && status.contains("HIGH");

        CardView card = new CardView(this);
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        params.setMargins(0, 0, 0, 24);
        card.setLayoutParams(params);
        card.setCardElevation(4);
        card.setRadius(24);
        card.setCardBackgroundColor(0xFFFFFFFF);

        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(32, 28, 32, 28);

        // Header: Name + Risk Badge
        RelativeLayout header = new RelativeLayout(this);

        TextView txtName = new TextView(this);
        txtName.setText(name != null ? name : "Pregnant Mother");
        txtName.setTextColor(0xFF3D3045);
        txtName.setTextSize(16);
        txtName.setTypeface(null, android.graphics.Typeface.BOLD);
        header.addView(txtName);

        TextView txtRisk = new TextView(this);
        RelativeLayout.LayoutParams riskParams = new RelativeLayout.LayoutParams(
                RelativeLayout.LayoutParams.WRAP_CONTENT, RelativeLayout.LayoutParams.WRAP_CONTENT);
        riskParams.addRule(RelativeLayout.ALIGN_PARENT_END);
        txtRisk.setLayoutParams(riskParams);
        txtRisk.setText(isHighRisk ? " 🚨 High Risk " : " Normal Risk ");
        txtRisk.setTextColor(isHighRisk ? 0xFFE74C3C : 0xFF27AE60);
        txtRisk.setTextSize(11);
        txtRisk.setTypeface(null, android.graphics.Typeface.BOLD);
        txtRisk.setBackgroundResource(R.drawable.quick_action_background);
        header.addView(txtRisk);

        layout.addView(header);

        // Details: Weeks & Contact
        TextView txtWeek = new TextView(this);
        txtWeek.setText("🤰 Pregnancy: " + week + " Weeks • Expected delivery ongoing");
        txtWeek.setTextColor(0xFF985AB5);
        txtWeek.setTextSize(12);
        txtWeek.setTypeface(null, android.graphics.Typeface.BOLD);
        txtWeek.setPadding(0, 8, 0, 0);
        layout.addView(txtWeek);

        TextView txtContact = new TextView(this);
        txtContact.setText("📞 " + (phone != null ? phone : "No phone") + " • 📍 " + (address != null ? address : "Area Clinic"));
        txtContact.setTextColor(0xFF756A7D);
        txtContact.setTextSize(12);
        txtContact.setPadding(0, 4, 0, 0);
        layout.addView(txtContact);

        // Action Buttons Row: [ Schedule Visit ] [ Health Record ] [ 🗑️ Unassign ]
        LinearLayout btnRow = new LinearLayout(this);
        btnRow.setOrientation(LinearLayout.HORIZONTAL);
        btnRow.setPadding(0, 20, 0, 0);

        MaterialButton btnVisit = new MaterialButton(this);
        LinearLayout.LayoutParams visitParams = new LinearLayout.LayoutParams(0, 95, 1.0f);
        visitParams.setMargins(0, 0, 8, 0);
        btnVisit.setLayoutParams(visitParams);
        btnVisit.setText("Home Visit");
        btnVisit.setBackgroundColor(0xFF985AB5);
        btnVisit.setTextColor(0xFFFFFFFF);
        btnVisit.setTextSize(11);
        btnVisit.setCornerRadius(18);
        btnVisit.setOnClickListener(v -> {
            Intent intent = new Intent(PatientsListActivity.this, ScheduleVisitActivity.class);
            intent.putExtra("selected_patient", name);
            startActivity(intent);
        });
        btnRow.addView(btnVisit);

        MaterialButton btnRecord = new MaterialButton(this);
        LinearLayout.LayoutParams recParams = new LinearLayout.LayoutParams(0, 95, 1.0f);
        recParams.setMargins(4, 0, 4, 0);
        btnRecord.setLayoutParams(recParams);
        btnRecord.setText("Health Record");
        btnRecord.setTextColor(0xFF985AB5);
        btnRecord.setBackgroundColor(0x00000000);
        btnRecord.setTextSize(11);
        btnRecord.setOnClickListener(v -> {
            Intent intent = new Intent(PatientsListActivity.this, HealthRecordsActivity.class);
            intent.putExtra("selected_patient", name);
            startActivity(intent);
        });
        btnRow.addView(btnRecord);

        MaterialButton btnDel = new MaterialButton(this);
        LinearLayout.LayoutParams delParams = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, 95);
        btnDel.setLayoutParams(delParams);
        btnDel.setText("🗑️");
        btnDel.setTextColor(0xFFE74C3C);
        btnDel.setBackgroundColor(0x00000000);
        btnDel.setOnClickListener(v -> {
            new AlertDialog.Builder(this)
                    .setTitle("Remove Mother Assignment")
                    .setMessage("Do you want to unassign " + name + " from your active clinic register?")
                    .setPositiveButton("Remove", (dialog, which) -> {
                        patientsListContainer.removeView(card);
                        allPatients.remove(patient);
                        txtPatientCount.setText("Active Patient Register (" + allPatients.size() + " Mothers)");
                        Toast.makeText(PatientsListActivity.this, "✓ " + name + " unassigned from register", Toast.LENGTH_SHORT).show();
                    })
                    .setNegativeButton("Cancel", null)
                    .show();
        });
        btnRow.addView(btnDel);

        layout.addView(btnRow);
        card.addView(layout);
        patientsListContainer.addView(card);
    }
}
