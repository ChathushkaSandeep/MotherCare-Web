package com.nibm.mothercare;

import android.app.AlertDialog;
import android.app.DatePickerDialog;
import android.app.TimePickerDialog;
import android.os.Bundle;
import android.view.Gravity;
import android.widget.ArrayAdapter;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import com.google.android.material.button.MaterialButton;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;

import okhttp3.ResponseBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.View;

import com.google.android.material.timepicker.MaterialTimePicker;
import com.google.android.material.timepicker.TimeFormat;

public class AppointmentsActivity extends AppCompatActivity {

    private ImageView btnBack;
    private Spinner spinnerDoctors;

    private EditText edtAppointmentDate;
    private EditText edtAppointmentTime;
    private EditText edtReason;

    private MaterialButton btnBookAppointment;
    private LinearLayout appointmentsContainer;

    private int motherId;

    private List<Doctor> doctorList = new ArrayList<>();
    private List<Appointment> appointmentList = new ArrayList<>();

    private boolean doctorsLoaded = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_appointments);

        if (getSupportActionBar() != null) {
            getSupportActionBar().hide();
        }

        // Get actual Mother ID
        motherId = getIntent().getIntExtra("mother_id", -1);

        if (motherId <= 0) {
            Toast.makeText(this,
                    "Mother ID not found. Please login again.",
                    Toast.LENGTH_LONG).show();
            finish();
            return;
        }

        initializeViews();
        setupListeners();

        loadDoctors();
        loadAppointmentsFromDatabase();
    }

    private void initializeViews() {

        btnBack = findViewById(R.id.btnBack);
        spinnerDoctors = findViewById(R.id.spinnerDoctors);

        edtAppointmentDate = findViewById(R.id.edtAppointmentDate);
        edtAppointmentTime = findViewById(R.id.edtAppointmentTime);
        edtReason = findViewById(R.id.edtReason);

        btnBookAppointment = findViewById(R.id.btnBookAppointment);
        appointmentsContainer = findViewById(R.id.appointmentsContainer);
    }

    private void setupListeners() {

        btnBack.setOnClickListener(v -> finish());

        edtAppointmentDate.setOnClickListener(
                v -> showDatePicker(edtAppointmentDate)
        );

        edtAppointmentTime.setOnClickListener(
                v -> showTimePicker(edtAppointmentTime)
        );

        btnBookAppointment.setOnClickListener(
                v -> handleBookAppointment()
        );
    }

    // ================= DATE PICKER =================

    private void showDatePicker(EditText target) {

        Calendar calendar = Calendar.getInstance();

        DatePickerDialog dialog = new DatePickerDialog(
                this,
                (view, year, month, day) -> {

                    String date = String.format(
                            Locale.US,
                            "%04d-%02d-%02d",
                            year,
                            month + 1,
                            day
                    );

                    target.setText(date);
                },
                calendar.get(Calendar.YEAR),
                calendar.get(Calendar.MONTH),
                calendar.get(Calendar.DAY_OF_MONTH)
        );

        dialog.getDatePicker().setMinDate(
                System.currentTimeMillis() - 1000
        );

        dialog.show();
    }

    // ================= TIME PICKER =================

    // ================= BEAUTIFUL TIME PICKER =================

    private void showTimePicker(EditText target) {

        Calendar calendar = Calendar.getInstance();

        int currentHour = calendar.get(Calendar.HOUR_OF_DAY);
        int currentMinute = calendar.get(Calendar.MINUTE);

        MaterialTimePicker picker = new MaterialTimePicker.Builder()
                .setTimeFormat(TimeFormat.CLOCK_12H)
                .setHour(currentHour)
                .setMinute(currentMinute)
                .setTitleText("Select Appointment Time")
                .setInputMode(MaterialTimePicker.INPUT_MODE_CLOCK)
                .build();

        picker.addOnPositiveButtonClickListener(v -> {

            int hour = picker.getHour();
            int minute = picker.getMinute();

            // Keep backend time format as HH:mm
            String selectedTime = String.format(
                    Locale.US,
                    "%02d:%02d",
                    hour,
                    minute
            );

            target.setText(selectedTime);
        });

        picker.show(
                getSupportFragmentManager(),
                "APPOINTMENT_TIME_PICKER"
        );
    }

    // ================= LOAD DOCTORS =================

    private void loadDoctors() {

        spinnerDoctors.setEnabled(false);

        RetrofitClient.getApiService()
                .getDoctors()
                .enqueue(new Callback<List<Doctor>>() {

                    @Override
                    public void onResponse(
                            Call<List<Doctor>> call,
                            Response<List<Doctor>> response) {

                        if (response.isSuccessful()
                                && response.body() != null
                                && !response.body().isEmpty()) {

                            doctorList = response.body();

                            doctorsLoaded = true;

                            bindDoctorSpinner();

                        } else {

                            doctorsLoaded = false;

                            doctorList.clear();

                            bindDoctorSpinner();

                            Toast.makeText(
                                    AppointmentsActivity.this,
                                    "No doctors available.",
                                    Toast.LENGTH_LONG
                            ).show();
                        }
                    }

                    @Override
                    public void onFailure(
                            Call<List<Doctor>> call,
                            Throwable t) {

                        doctorsLoaded = false;

                        doctorList.clear();

                        bindDoctorSpinner();

                        Toast.makeText(
                                AppointmentsActivity.this,
                                "Failed to load doctors: "
                                        + t.getMessage(),
                                Toast.LENGTH_LONG
                        ).show();
                    }
                });
    }

    private void bindDoctorSpinner() {

        List<String> doctorNames = new ArrayList<>();

        if (doctorList.isEmpty()) {

            doctorNames.add("No doctors available");

        } else {

            for (Doctor doctor : doctorList) {

                doctorNames.add(
                        doctor.getName()
                                + " ("
                                + doctor.getSpecialization()
                                + ")"
                );
            }
        }

        ArrayAdapter<String> adapter = new ArrayAdapter<>(
                this,
                android.R.layout.simple_spinner_item,
                doctorNames
        );

        adapter.setDropDownViewResource(
                android.R.layout.simple_spinner_dropdown_item
        );

        spinnerDoctors.setAdapter(adapter);

        spinnerDoctors.setEnabled(doctorsLoaded);
    }

    // ================= LOAD APPOINTMENTS =================

    private void loadAppointmentsFromDatabase() {

        appointmentsContainer.removeAllViews();

        showMessage("Loading appointments...");

        RetrofitClient.getApiService()
                .getAppointments(motherId)
                .enqueue(new Callback<List<Appointment>>() {

                    @Override
                    public void onResponse(
                            Call<List<Appointment>> call,
                            Response<List<Appointment>> response) {

                        appointmentsContainer.removeAllViews();

                        if (response.isSuccessful()
                                && response.body() != null) {

                            appointmentList = response.body();

                            if (appointmentList.isEmpty()) {

                                showMessage("No appointments yet.");

                            } else {

                                for (Appointment appointment
                                        : appointmentList) {

                                    addAppointmentCard(appointment);
                                    ReminderScheduler.scheduleAppointmentReminder(
                                            AppointmentsActivity.this,
                                            motherId,
                                            appointment
                                    );
                                }
                            }

                        } else {

                            showMessage(
                                    "Unable to load appointments. Error: "
                                            + response.code()
                            );
                        }
                    }

                    @Override
                    public void onFailure(
                            Call<List<Appointment>> call,
                            Throwable t) {

                        appointmentsContainer.removeAllViews();

                        showMessage(
                                "Connection failed. Please try again."
                        );
                    }
                });
    }

    // ================= EMPTY MESSAGE =================

    private void showMessage(String message) {

        TextView textView = new TextView(this);

        textView.setText(message);
        textView.setTextColor(0xFF756A7D);
        textView.setTextSize(14);
        textView.setGravity(Gravity.CENTER);
        textView.setPadding(20, 30, 20, 30);

        appointmentsContainer.addView(textView);
    }

    // ================= APPOINTMENT CARD =================

    private void addAppointmentCard(Appointment appointment) {

        CardView card = new CardView(this);

        LinearLayout.LayoutParams cardParams =
                new LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                );

        cardParams.setMargins(0, 0, 0, 24);

        card.setLayoutParams(cardParams);
        card.setCardElevation(4);
        card.setRadius(24);
        card.setCardBackgroundColor(0xFFFFFFFF);

        LinearLayout layout = new LinearLayout(this);

        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(32, 28, 32, 28);

        // Doctor name

        TextView txtDoctor = new TextView(this);

        txtDoctor.setText(appointment.getDoctorName());
        txtDoctor.setTextColor(0xFF3D3045);
        txtDoctor.setTextSize(16);
        txtDoctor.setTypeface(null, android.graphics.Typeface.BOLD);

        layout.addView(txtDoctor);

        // Status

        TextView txtStatus = new TextView(this);

        txtStatus.setText("Status: " + appointment.getStatus());
        txtStatus.setTextColor(0xFF985AB5);
        txtStatus.setTextSize(12);
        txtStatus.setPadding(0, 8, 0, 0);

        layout.addView(txtStatus);

        // Date and time

        TextView txtDateTime = new TextView(this);

        txtDateTime.setText(
                "Date: " + appointment.getAppointmentDate()
                        + "\nTime: " + appointment.getAppointmentTime()
        );

        txtDateTime.setTextColor(0xFF756A7D);
        txtDateTime.setTextSize(13);
        txtDateTime.setPadding(0, 12, 0, 0);

        layout.addView(txtDateTime);

        // Reason

        TextView txtReason = new TextView(this);

        txtReason.setText(
                "Reason: "
                        + (appointment.getReason() != null
                        ? appointment.getReason()
                        : "Not specified")
        );

        txtReason.setTextColor(0xFF4D394F);
        txtReason.setTextSize(13);
        txtReason.setPadding(0, 8, 0, 0);

        layout.addView(txtReason);

        // Buttons

        LinearLayout buttonRow = new LinearLayout(this);

        buttonRow.setOrientation(LinearLayout.HORIZONTAL);
        buttonRow.setPadding(0, 20, 0, 0);

        MaterialButton btnEdit = new MaterialButton(this);

        LinearLayout.LayoutParams editParams =
                new LinearLayout.LayoutParams(
                        0,
                        LinearLayout.LayoutParams.WRAP_CONTENT,
                        1
                );

        btnEdit.setLayoutParams(editParams);
        btnEdit.setText("Edit / Reschedule");
        btnEdit.setTextSize(11);
        btnEdit.setTextColor(0xFF985AB5);
        btnEdit.setBackgroundColor(0x00000000);

        btnEdit.setOnClickListener(
                v -> showEditAppointmentDialog(
                        appointment,
                        txtDateTime,
                        txtReason,
                        txtStatus,
                        card
                )
        );

        buttonRow.addView(btnEdit);

        MaterialButton btnDelete = new MaterialButton(this);

        LinearLayout.LayoutParams deleteParams =
                new LinearLayout.LayoutParams(
                        0,
                        LinearLayout.LayoutParams.WRAP_CONTENT,
                        1
                );

        btnDelete.setLayoutParams(deleteParams);
        btnDelete.setText("Cancel Visit");
        btnDelete.setTextSize(11);
        btnDelete.setTextColor(0xFFE74C3C);
        btnDelete.setBackgroundColor(0x00000000);

        btnDelete.setOnClickListener(
                v -> confirmDeleteAppointment(appointment, card)
        );

        buttonRow.addView(btnDelete);

        layout.addView(buttonRow);

        card.addView(layout);

        appointmentsContainer.addView(card);
    }

    // ================= UPDATE APPOINTMENT =================

    // ================= BEAUTIFUL EDIT APPOINTMENT DIALOG =================

    private void showEditAppointmentDialog(
            Appointment appointment,
            TextView txtDateTime,
            TextView txtReason,
            TextView txtStatus,
            CardView card) {

        // ================= MAIN LAYOUT =================

        LinearLayout mainLayout = new LinearLayout(this);
        mainLayout.setOrientation(LinearLayout.VERTICAL);
        mainLayout.setPadding(24, 24, 24, 26);

        GradientDrawable mainBackground = new GradientDrawable();
        mainBackground.setColor(Color.WHITE);
        mainBackground.setCornerRadius(26);

        mainLayout.setBackground(mainBackground);

        // ================= HEADER =================

        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.VERTICAL);
        header.setPadding(22, 22, 22, 22);

        GradientDrawable headerBackground = new GradientDrawable();
        headerBackground.setColor(0xFF985AB5);
        headerBackground.setCornerRadius(18);

        header.setBackground(headerBackground);

        TextView title = new TextView(this);
        title.setText("Reschedule Appointment");
        title.setTextColor(Color.WHITE);
        title.setTextSize(19);
        title.setTypeface(null, Typeface.BOLD);

        TextView subtitle = new TextView(this);
        subtitle.setText("Update your appointment details");
        subtitle.setTextColor(0xFFF3E5F5);
        subtitle.setTextSize(13);
        subtitle.setPadding(0, 7, 0, 0);

        header.addView(title);
        header.addView(subtitle);

        mainLayout.addView(header);

        // ================= SECTION TITLE =================

        TextView sectionTitle = new TextView(this);
        sectionTitle.setText("Appointment Details");
        sectionTitle.setTextColor(0xFF493653);
        sectionTitle.setTextSize(15);
        sectionTitle.setTypeface(null, Typeface.BOLD);
        sectionTitle.setPadding(2, 24, 0, 14);

        mainLayout.addView(sectionTitle);

        // ================= DATE FIELD =================

        EditText edtDate = createEditField(
                "Select appointment date",
                appointment.getAppointmentDate()
        );

        edtDate.setFocusable(false);
        edtDate.setClickable(true);

        edtDate.setOnClickListener(
                v -> showDatePicker(edtDate)
        );

        mainLayout.addView(edtDate);

        // ================= TIME FIELD =================

        EditText edtTime = createEditField(
                "Select appointment time",
                appointment.getAppointmentTime()
        );

        edtTime.setFocusable(false);
        edtTime.setClickable(true);

        LinearLayout.LayoutParams timeParams =
                new LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        58
                );

        timeParams.setMargins(0, 14, 0, 0);
        edtTime.setLayoutParams(timeParams);

        edtTime.setOnClickListener(
                v -> showTimePicker(edtTime)
        );

        mainLayout.addView(edtTime);

        // ================= REASON FIELD =================

        EditText edtVisitReason = createEditField(
                "Enter reason for visit",
                appointment.getReason()
        );

        edtVisitReason.setSingleLine(false);
        edtVisitReason.setMinLines(3);
        edtVisitReason.setMaxLines(4);
        edtVisitReason.setGravity(Gravity.TOP | Gravity.START);

        LinearLayout.LayoutParams reasonParams =
                new LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        95
                );

        reasonParams.setMargins(0, 14, 0, 0);
        edtVisitReason.setLayoutParams(reasonParams);

        mainLayout.addView(edtVisitReason);

        // ================= BUTTON ROW =================

        LinearLayout buttonRow = new LinearLayout(this);

        buttonRow.setOrientation(LinearLayout.HORIZONTAL);
        buttonRow.setGravity(Gravity.END | Gravity.CENTER_VERTICAL);

        LinearLayout.LayoutParams rowParams =
                new LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                );

        rowParams.setMargins(0, 28, 0, 0);

        buttonRow.setLayoutParams(rowParams);

        // ================= CANCEL BUTTON =================

        MaterialButton btnCancel = new MaterialButton(this);

        btnCancel.setText("Cancel");
        btnCancel.setTextSize(12);
        btnCancel.setAllCaps(false);
        btnCancel.setTextColor(0xFF985AB5);

        btnCancel.setBackgroundTintList(
                android.content.res.ColorStateList.valueOf(0xFFF3EAF7)
        );

        btnCancel.setCornerRadius(12);
        btnCancel.setElevation(0);

        btnCancel.setInsetTop(0);
        btnCancel.setInsetBottom(0);
        btnCancel.setInsetLeft(0);
        btnCancel.setInsetRight(0);

        LinearLayout.LayoutParams cancelParams =
                new LinearLayout.LayoutParams(
                        dpToPx(85),
                        dpToPx(44)
                );

        cancelParams.setMargins(0, 0, dpToPx(8), 0);

        btnCancel.setLayoutParams(cancelParams);

        buttonRow.addView(btnCancel);

        // ================= UPDATE BUTTON =================

        MaterialButton btnUpdate = new MaterialButton(this);

        btnUpdate.setText("Update");
        btnUpdate.setTextSize(12);
        btnUpdate.setAllCaps(false);
        btnUpdate.setTextColor(Color.WHITE);

        btnUpdate.setBackgroundTintList(
                android.content.res.ColorStateList.valueOf(0xFF985AB5)
        );

        btnUpdate.setCornerRadius(12);
        btnUpdate.setElevation(2);

        btnUpdate.setInsetTop(0);
        btnUpdate.setInsetBottom(0);
        btnUpdate.setInsetLeft(0);
        btnUpdate.setInsetRight(0);

        LinearLayout.LayoutParams updateParams =
                new LinearLayout.LayoutParams(
                        dpToPx(105),
                        dpToPx(44)
                );

        btnUpdate.setLayoutParams(updateParams);

        buttonRow.addView(btnUpdate);

        // Add buttons inside dialog

        mainLayout.addView(buttonRow);

        // ================= CREATE DIALOG =================

        AlertDialog dialog = new AlertDialog.Builder(this)
                .setView(mainLayout)
                .create();

        dialog.show();

        if (dialog.getWindow() != null) {

            dialog.getWindow().setBackgroundDrawableResource(
                    android.R.color.transparent
            );

            dialog.getWindow().setLayout(
                    (int) (getResources()
                            .getDisplayMetrics().widthPixels * 0.92),
                    LinearLayout.LayoutParams.WRAP_CONTENT
            );

            dialog.getWindow().setDimAmount(0.65f);
        }

        // ================= CANCEL ACTION =================

        btnCancel.setOnClickListener(v -> dialog.dismiss());

        // ================= UPDATE ACTION =================

        btnUpdate.setOnClickListener(v -> {

            String date = edtDate.getText().toString().trim();

            String time = edtTime.getText().toString().trim();

            String reason = edtVisitReason.getText()
                    .toString().trim();

            if (date.isEmpty()) {
                edtDate.setError("Please select a date");
                return;
            }

            if (time.isEmpty()) {
                edtTime.setError("Please select a time");
                return;
            }

            if (reason.isEmpty()) {
                edtVisitReason.setError("Please enter a reason");
                return;
            }

            btnUpdate.setEnabled(false);
            btnUpdate.setText("Updating...");

            dialog.dismiss();

            updateAppointment(
                    appointment,
                    date,
                    time,
                    reason,
                    txtDateTime,
                    txtReason,
                    txtStatus,
                    card
            );
        });
    }

// ================= DP TO PIXELS =================

    private int dpToPx(int dp) {
        return (int) (dp * getResources()
                .getDisplayMetrics().density + 0.5f);
    }

// ================= CUSTOM PURPLE INPUT FIELD =================

    private EditText createEditField(String hint, String value) {

        EditText editText = new EditText(this);

        editText.setHint(hint);
        editText.setText(value != null ? value : "");
        editText.setTextSize(14);
        editText.setTextColor(0xFF493653);
        editText.setHintTextColor(0xFF9B8DA3);
        editText.setPadding(18, 14, 18, 14);

        GradientDrawable background = new GradientDrawable();
        background.setColor(0xFFFAF6FC);
        background.setCornerRadius(16);
        background.setStroke(2, 0xFFE9D8F0);

        editText.setBackground(background);

        editText.setLayoutParams(
                new LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                )
        );

        return editText;
    }

    private void updateAppointment(
            Appointment appointment,
            String date,
            String time,
            String reason,
            TextView txtDateTime,
            TextView txtReason,
            TextView txtStatus,
            CardView card) {

        RetrofitClient.getApiService()
                .updateAppointment(
                        motherId,
                        appointment.getAppointmentId(),
                        date,
                        time,
                        reason
                )
                .enqueue(new Callback<Appointment>() {

                    @Override
                    public void onResponse(
                            Call<Appointment> call,
                            Response<Appointment> response) {

                        if (response.isSuccessful()) {

                            Toast.makeText(
                                    AppointmentsActivity.this,
                                    "Appointment updated successfully!",
                                    Toast.LENGTH_SHORT
                            ).show();

                            loadAppointmentsFromDatabase();

                        } else {

                            Toast.makeText(
                                    AppointmentsActivity.this,
                                    "Update failed: " + response.code(),
                                    Toast.LENGTH_LONG
                            ).show();
                        }
                    }

                    @Override
                    public void onFailure(
                            Call<Appointment> call,
                            Throwable t) {

                        Toast.makeText(
                                AppointmentsActivity.this,
                                "Connection failed. Update not confirmed.",
                                Toast.LENGTH_LONG
                        ).show();
                    }
                });
    }

    // ================= DELETE APPOINTMENT =================

    private void confirmDeleteAppointment(
            Appointment appointment,
            CardView card) {

        new AlertDialog.Builder(this)
                .setTitle("Cancel Appointment")
                .setMessage(
                        "Are you sure you want to cancel this appointment?"
                )
                .setPositiveButton("Yes, Cancel", (dialog, which) -> {

                    RetrofitClient.getApiService()
                            .deleteAppointment(
                                    motherId,
                                    appointment.getAppointmentId()
                            )
                            .enqueue(new Callback<ResponseBody>() {

                                @Override
                                public void onResponse(
                                        Call<ResponseBody> call,
                                        Response<ResponseBody> response) {

                                    if (response.isSuccessful()) {

                                        Toast.makeText(
                                                AppointmentsActivity.this,
                                                "Appointment cancelled.",
                                                Toast.LENGTH_SHORT
                                        ).show();

                                        loadAppointmentsFromDatabase();

                                    } else {

                                        Toast.makeText(
                                                AppointmentsActivity.this,
                                                "Delete failed: "
                                                        + response.code(),
                                                Toast.LENGTH_LONG
                                        ).show();
                                    }
                                }

                                @Override
                                public void onFailure(
                                        Call<ResponseBody> call,
                                        Throwable t) {

                                    Toast.makeText(
                                            AppointmentsActivity.this,
                                            "Connection failed. Delete not confirmed.",
                                            Toast.LENGTH_LONG
                                    ).show();
                                }
                            });
                })
                .setNegativeButton("No", null)
                .show();
    }

    // ================= BOOK APPOINTMENT =================

    private void handleBookAppointment() {

        String date = edtAppointmentDate.getText().toString().trim();

        String time = edtAppointmentTime.getText().toString().trim();

        String reason = edtReason.getText().toString().trim();

        if (!doctorsLoaded || doctorList.isEmpty()) {

            Toast.makeText(this,
                    "No doctors available. Please try again.",
                    Toast.LENGTH_SHORT).show();

            return;
        }

        if (date.isEmpty()) {

            edtAppointmentDate.setError("Please select a date");
            return;
        }

        if (time.isEmpty()) {

            edtAppointmentTime.setError("Please select a time");
            return;
        }

        if (reason.isEmpty()) {

            edtReason.setError("Please enter reason for visit");
            return;
        }

        int selectedPosition = spinnerDoctors.getSelectedItemPosition();

        if (selectedPosition < 0
                || selectedPosition >= doctorList.size()) {

            Toast.makeText(this,
                    "Please select a doctor.",
                    Toast.LENGTH_SHORT).show();

            return;
        }

        Doctor selectedDoctor = doctorList.get(selectedPosition);

        int doctorId = selectedDoctor.getDoctorId();

        btnBookAppointment.setEnabled(false);
        btnBookAppointment.setText("Booking...");

        RetrofitClient.getApiService()
                .bookAppointment(
                        motherId,
                        doctorId,
                        date,
                        time,
                        reason
                )
                .enqueue(new Callback<ResponseBody>() {

                    @Override
                    public void onResponse(
                            Call<ResponseBody> call,
                            Response<ResponseBody> response) {

                        btnBookAppointment.setEnabled(true);

                        btnBookAppointment.setText(
                                "Confirm Appointment  ✓"
                        );

                        if (response.isSuccessful()) {

                            Toast.makeText(
                                    AppointmentsActivity.this,
                                    "Appointment booked successfully!",
                                    Toast.LENGTH_SHORT
                            ).show();

                            edtAppointmentDate.setText("");
                            edtAppointmentTime.setText("");
                            edtReason.setText("");

                            loadAppointmentsFromDatabase();

                        } else {

                            Toast.makeText(
                                    AppointmentsActivity.this,
                                    "Booking failed: " + response.code(),
                                    Toast.LENGTH_LONG
                            ).show();
                        }
                    }

                    @Override
                    public void onFailure(
                            Call<ResponseBody> call,
                            Throwable t) {

                        btnBookAppointment.setEnabled(true);

                        btnBookAppointment.setText(
                                "Confirm Appointment  ✓"
                        );

                        Toast.makeText(
                                AppointmentsActivity.this,
                                "Connection failed. Appointment not confirmed.",
                                Toast.LENGTH_LONG
                        ).show();
                    }
                });
    }
}
