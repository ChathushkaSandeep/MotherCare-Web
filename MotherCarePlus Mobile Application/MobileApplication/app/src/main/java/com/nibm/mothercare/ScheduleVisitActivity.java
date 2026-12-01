package com.nibm.mothercare;

import android.os.Bundle;
import android.app.DatePickerDialog;
import android.app.TimePickerDialog;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.Spinner;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import okhttp3.ResponseBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ScheduleVisitActivity extends AppCompatActivity {

    private ImageView btnBack;
    private Spinner spinnerMother, spinnerStatus;
    private EditText edtVisitDate, edtObservations, edtAdvice;
    private Button btnSaveVisit;

    // Assigned mothers received from backend
    private List<Map<String, Object>> motherList = new ArrayList<>();

    // Mother names displayed in Spinner
    private List<String> motherNames = new ArrayList<>();

    // Selected assignment ID
    private int selectedAssignmentId = -1;

    private boolean mothersLoaded = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        setContentView(R.layout.activity_schedule_visit);

        if (getSupportActionBar() != null) {
            getSupportActionBar().hide();
        }

        // Initialize views
        btnBack = findViewById(R.id.btnBack);
        spinnerMother = findViewById(R.id.spinnerMother);
        spinnerStatus = findViewById(R.id.spinnerStatus);
        edtVisitDate = findViewById(R.id.edtVisitDate);
        edtObservations = findViewById(R.id.edtObservations);
        edtAdvice = findViewById(R.id.edtAdvice);
        btnSaveVisit = findViewById(R.id.btnSaveVisit);

        btnBack.setOnClickListener(v -> finish());

        // Setup status spinner
        setupStatusSpinner();

        // Date and time picker
        edtVisitDate.setOnClickListener(v -> showDateTimePicker());

        // Load assigned mothers
        loadAssignedMothers();

        // Save visit
        btnSaveVisit.setOnClickListener(v -> saveVisitToDatabase());
    }

    // ==========================================
    // DATE PICKER
    // ==========================================

    private void showDateTimePicker() {

        Calendar calendar = Calendar.getInstance();

        int year = calendar.get(Calendar.YEAR);
        int month = calendar.get(Calendar.MONTH);
        int day = calendar.get(Calendar.DAY_OF_MONTH);

        DatePickerDialog datePickerDialog = new DatePickerDialog(
                this,
                (view, selectedYear, selectedMonth, selectedDay) -> {

                    Calendar selectedDate = Calendar.getInstance();

                    selectedDate.set(
                            selectedYear,
                            selectedMonth,
                            selectedDay
                    );

                    // Open time picker
                    showTimePicker(selectedDate);
                },
                year,
                month,
                day
        );

        // Prevent selecting past dates
        datePickerDialog.getDatePicker().setMinDate(
                System.currentTimeMillis()
        );

        datePickerDialog.show();
    }

    // ==========================================
    // TIME PICKER
    // ==========================================

    private void showTimePicker(Calendar selectedDate) {

        Calendar currentTime = Calendar.getInstance();

        int hour = currentTime.get(Calendar.HOUR_OF_DAY);
        int minute = currentTime.get(Calendar.MINUTE);

        TimePickerDialog timePickerDialog = new TimePickerDialog(
                this,
                (view, selectedHour, selectedMinute) -> {

                    selectedDate.set(Calendar.HOUR_OF_DAY, selectedHour);
                    selectedDate.set(Calendar.MINUTE, selectedMinute);
                    selectedDate.set(Calendar.SECOND, 0);

                    SimpleDateFormat dateFormat = new SimpleDateFormat(
                            "yyyy-MM-dd hh:mm a",
                            Locale.getDefault()
                    );

                    String formattedDateTime =
                            dateFormat.format(selectedDate.getTime());

                    edtVisitDate.setText(formattedDateTime);

                    edtVisitDate.setError(null);
                },
                hour,
                minute,
                false
        );

        timePickerDialog.show();
    }

    // ==========================================
    // LOAD ASSIGNED MOTHERS
    // ==========================================

    private void loadAssignedMothers() {

        spinnerMother.setEnabled(false);
        btnSaveVisit.setEnabled(false);

        int userId = SessionManager.getUserId();

        if (userId <= 0) {

            Toast.makeText(
                    this,
                    "Please login again. User ID not found.",
                    Toast.LENGTH_LONG
            ).show();

            return;
        }

        RetrofitClient.getApiService()
                .getAssignedPatients(userId)
                .enqueue(new Callback<List<Map<String, Object>>>() {

                    @Override
                    public void onResponse(
                            Call<List<Map<String, Object>>> call,
                            Response<List<Map<String, Object>>> response) {

                        spinnerMother.setEnabled(true);

                        if (response.isSuccessful() && response.body() != null) {

                            motherList.clear();
                            motherNames.clear();

                            motherList.addAll(response.body());

                            for (Map<String, Object> mother : motherList) {

                                String name = getMapString(mother, "name");

                                int currentWeek = getMapInt(
                                        mother,
                                        "current_week"
                                );

                                String displayName = name;

                                if (currentWeek > 0) {
                                    displayName += " (" + currentWeek + " Weeks)";
                                }

                                motherNames.add(displayName);
                            }

                            if (motherList.isEmpty()) {

                                mothersLoaded = false;

                                Toast.makeText(
                                        ScheduleVisitActivity.this,
                                        "No mothers assigned to you.",
                                        Toast.LENGTH_LONG
                                ).show();

                                btnSaveVisit.setEnabled(false);
                                return;
                            }

                            ArrayAdapter<String> adapter =
                                    new ArrayAdapter<>(
                                            ScheduleVisitActivity.this,
                                            android.R.layout.simple_spinner_item,
                                            motherNames
                                    );

                            adapter.setDropDownViewResource(
                                    android.R.layout.simple_spinner_dropdown_item
                            );

                            spinnerMother.setAdapter(adapter);

                            mothersLoaded = true;
                            btnSaveVisit.setEnabled(true);

                            // Preselect mother if passed through Intent
                            String passedPatient =
                                    getIntent().getStringExtra("selected_patient");

                            if (passedPatient != null) {

                                for (int i = 0; i < motherList.size(); i++) {

                                    String motherName =
                                            getMapString(motherList.get(i), "name");

                                    if (motherName != null &&
                                            motherName.equalsIgnoreCase(passedPatient)) {

                                        spinnerMother.setSelection(i);
                                        break;
                                    }
                                }
                            }

                        } else {

                            mothersLoaded = false;

                            Toast.makeText(
                                    ScheduleVisitActivity.this,
                                    "Failed to load assigned mothers. Code: "
                                            + response.code(),
                                    Toast.LENGTH_LONG
                            ).show();

                            btnSaveVisit.setEnabled(false);
                        }
                    }

                    @Override
                    public void onFailure(
                            Call<List<Map<String, Object>>> call,
                            Throwable t) {

                        spinnerMother.setEnabled(true);
                        mothersLoaded = false;
                        btnSaveVisit.setEnabled(false);

                        Toast.makeText(
                                ScheduleVisitActivity.this,
                                "Connection error: " + t.getMessage(),
                                Toast.LENGTH_LONG
                        ).show();
                    }
                });
    }

    // ==========================================
    // GET STRING FROM MAP
    // ==========================================

    private String getMapString(
            Map<String, Object> map,
            String key) {

        Object value = map.get(key);

        return value != null ? String.valueOf(value) : "";
    }

    // ==========================================
    // GET INTEGER FROM MAP
    // ==========================================

    private int getMapInt(
            Map<String, Object> map,
            String key) {

        Object value = map.get(key);

        if (value instanceof Number) {
            return ((Number) value).intValue();
        }

        if (value != null) {

            try {
                return Integer.parseInt(String.valueOf(value));

            } catch (NumberFormatException e) {
                return -1;
            }
        }

        return -1;
    }

    // ==========================================
    // STATUS SPINNER
    // ==========================================

    private void setupStatusSpinner() {

        String[] statuses = {
                "Scheduled Home Visit",
                "Completed - Normal Progress",
                "🚨 Completed - High Risk Follow-up Required",
                "Postponed by Mother"
        };

        ArrayAdapter<String> statusAdapter =
                new ArrayAdapter<>(
                        this,
                        android.R.layout.simple_spinner_item,
                        statuses
                );

        statusAdapter.setDropDownViewResource(
                android.R.layout.simple_spinner_dropdown_item
        );

        spinnerStatus.setAdapter(statusAdapter);
    }

    // ==========================================
    // SAVE VISIT TO DATABASE
    // ==========================================

    private void saveVisitToDatabase() {

        // Check mothers loaded
        if (!mothersLoaded || motherList.isEmpty()) {

            Toast.makeText(
                    this,
                    "Please wait until mothers are loaded.",
                    Toast.LENGTH_SHORT
            ).show();

            return;
        }

        // Check selected mother
        int selectedPosition = spinnerMother.getSelectedItemPosition();

        if (selectedPosition < 0 || selectedPosition >= motherList.size()) {

            Toast.makeText(
                    this,
                    "Please select a mother.",
                    Toast.LENGTH_SHORT
            ).show();

            return;
        }

        // Get visit date and time
        String visitDate = edtVisitDate.getText().toString().trim();

        if (visitDate.isEmpty()) {

            edtVisitDate.setError("Please select visit date and time");

            Toast.makeText(
                    this,
                    "Please select visit date and time",
                    Toast.LENGTH_SHORT
            ).show();

            return;
        }

        // Get selected mother details
        Map<String, Object> selectedMother =
                motherList.get(selectedPosition);

        String motherName = getMapString(selectedMother, "name");

        // Get actual assignment ID
        selectedAssignmentId = getMapInt(
                selectedMother,
                "assignment_id"
        );

        if (selectedAssignmentId <= 0) {

            Toast.makeText(
                    this,
                    "Assignment ID not found for selected mother.",
                    Toast.LENGTH_LONG
            ).show();

            return;
        }

        // Get observations
        String observations =
                edtObservations.getText().toString().trim();

        // Get advice
        String advice =
                edtAdvice.getText().toString().trim();

        // Get selected status
        String status = spinnerStatus.getSelectedItem() != null
                ? spinnerStatus.getSelectedItem().toString()
                : "";

        if (status.isEmpty()) {

            Toast.makeText(
                    this,
                    "Please select visit status.",
                    Toast.LENGTH_SHORT
            ).show();

            return;
        }

        // Disable button while saving
        btnSaveVisit.setEnabled(false);

        // Send data to Spring Boot backend
        Call<ResponseBody> call =
                RetrofitClient.getApiService().recordVisit(

                        selectedAssignmentId,

                        visitDate,

                        observations.isEmpty()
                                ? "Routine Home Visit Observation"
                                : observations,

                        advice.isEmpty()
                                ? "Follow up scheduled"
                                : advice,

                        status
                );

        call.enqueue(new Callback<ResponseBody>() {

            @Override
            public void onResponse(
                    Call<ResponseBody> call,
                    Response<ResponseBody> response) {

                btnSaveVisit.setEnabled(true);

                if (response.isSuccessful()) {

                    Toast.makeText(
                            ScheduleVisitActivity.this,
                            "Visit successfully saved for " + motherName,
                            Toast.LENGTH_LONG
                    ).show();

                    finish();

                } else {

                    Toast.makeText(
                            ScheduleVisitActivity.this,
                            "Failed to save visit. Code: " + response.code(),
                            Toast.LENGTH_LONG
                    ).show();
                }
            }

            @Override
            public void onFailure(
                    Call<ResponseBody> call,
                    Throwable t) {

                btnSaveVisit.setEnabled(true);

                ConnectionErrorDialog.show(
                        ScheduleVisitActivity.this,
                        t.getMessage(),
                        () -> saveVisitToDatabase()
                );
            }
        });
    }
}