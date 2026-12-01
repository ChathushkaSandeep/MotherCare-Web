package com.nibm.mothercare;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.Gravity;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class MedicalReportsActivity extends AppCompatActivity {

    private static final String TAG = "MEDICAL_REPORTS";

    private ImageView btnBack;
    private LinearLayout reportsContainer;

    private int motherId;

    // Physical Phone - PC Wi-Fi IP Address
    private static final String PDF_BASE_URL =
            "http://10.47.127.186:8080/uploads/medical-reports/";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        setContentView(R.layout.activity_medical_reports);

        if (getSupportActionBar() != null) {
            getSupportActionBar().hide();
        }

        btnBack = findViewById(R.id.btnBack);
        reportsContainer = findViewById(R.id.reportsContainer);

        btnBack.setOnClickListener(v -> finish());

        // Get Mother ID
        motherId = getIntent().getIntExtra("mother_id", -1);

        if (motherId <= 0) {
            motherId = getIntent().getIntExtra("motherId", -1);
        }

        if (motherId <= 0) {
            motherId = SessionManager.getMotherId();
        }

        Log.d(TAG, "================================");
        Log.d(TAG, "Medical Reports Activity Started");
        Log.d(TAG, "Mother ID: " + motherId);
        Log.d(TAG, "================================");

        if (motherId <= 0) {

            showMessage("Mother ID not found. Please login again.");

            Toast.makeText(
                    this,
                    "Invalid Mother ID",
                    Toast.LENGTH_LONG
            ).show();

            return;
        }

        Toast.makeText(
                this,
                "Logged Mother ID: " + motherId,
                Toast.LENGTH_LONG
        ).show();

        loadReports();

    }

    // ================= LOAD MEDICAL REPORTS =================

    private void loadReports() {

        reportsContainer.removeAllViews();

        showMessage("Loading medical reports...");

        Log.d(TAG, "Sending API request...");
        Log.d(TAG, "Request Mother ID: " + motherId);

        Call<List<MedicalReport>> call =
                RetrofitClient.getApiService()
                        .getMedicalReports(motherId);

        Log.d(TAG, "Request URL: " + call.request().url());

        call.enqueue(new Callback<List<MedicalReport>>() {

            @Override
            public void onResponse(
                    Call<List<MedicalReport>> call,
                    Response<List<MedicalReport>> response) {

                if (isFinishing() || isDestroyed()) {
                    return;
                }

                Log.d(TAG, "Response Code: " + response.code());
                Log.d(TAG, "Response Successful: " + response.isSuccessful());

                reportsContainer.removeAllViews();

                if (response.isSuccessful()) {

                    List<MedicalReport> reports = response.body();

                    if (reports == null) {

                        Log.e(TAG, "Response body is NULL");

                        showMessage("Unable to read medical reports.");

                        return;
                    }

                    Log.d(TAG, "Reports Count: " + reports.size());

                    if (reports.isEmpty()) {

                        Log.d(TAG, "No reports found for Mother ID: " + motherId);

                        showMessage("No medical reports yet.");

                        return;
                    }

                    int displayedCount = 0;

                    for (MedicalReport report : reports) {

                        if (report != null) {

                            Log.d(TAG,
                                    "Report ID: " + report.getReportId()
                                            + " | Mother ID: " + report.getMotherId()
                                            + " | Title: " + report.getReportTitle()
                                            + " | File: " + report.getReportFile()
                            );

                            addReportCard(report);

                            displayedCount++;
                        }
                    }

                    Log.d(TAG, "Displayed Reports: " + displayedCount);

                    if (displayedCount == 0) {

                        showMessage("No medical reports available.");
                    }

                } else {

                    Log.e(TAG,
                            "API Error Code: " + response.code()
                                    + " | Message: " + response.message()
                    );

                    showMessage(
                            "Unable to load medical reports.\n"
                                    + "Error code: " + response.code()
                    );
                }
            }

            @Override
            public void onFailure(
                    Call<List<MedicalReport>> call,
                    Throwable t) {

                if (isFinishing() || isDestroyed()) {
                    return;
                }

                Log.e(TAG, "API Request Failed", t);

                reportsContainer.removeAllViews();

                showMessage(
                        "Unable to connect to server.\n"
                                + "Please check your internet connection."
                );

                Toast.makeText(
                        MedicalReportsActivity.this,
                        "Error: " + t.getMessage(),
                        Toast.LENGTH_LONG
                ).show();
            }
        });
    }

    // ================= SHOW MESSAGE =================

    private void showMessage(String message) {

        reportsContainer.removeAllViews();

        TextView textView = new TextView(this);

        textView.setText(message);
        textView.setTextSize(14);
        textView.setTextColor(0xFF756A7D);
        textView.setGravity(Gravity.CENTER);
        textView.setPadding(32, 48, 32, 48);

        reportsContainer.addView(textView);
    }

    // ================= CREATE REPORT CARD =================

    private void addReportCard(MedicalReport report) {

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

        // HEADER

        LinearLayout header = new LinearLayout(this);

        header.setOrientation(LinearLayout.HORIZONTAL);
        header.setGravity(Gravity.CENTER_VERTICAL);

        // Report Title

        TextView txtTitle = new TextView(this);

        LinearLayout.LayoutParams titleParams =
                new LinearLayout.LayoutParams(
                        0,
                        LinearLayout.LayoutParams.WRAP_CONTENT,
                        1.0f
                );

        txtTitle.setLayoutParams(titleParams);

        String title = report.getReportTitle();

        if (title == null || title.trim().isEmpty()) {
            title = "Medical Report";
        }

        txtTitle.setText(title);
        txtTitle.setTextColor(0xFF3D3045);
        txtTitle.setTextSize(15);

        txtTitle.setTypeface(
                null,
                android.graphics.Typeface.BOLD
        );

        header.addView(txtTitle);

        // View PDF Button

        TextView txtView = new TextView(this);

        txtView.setText("View PDF");
        txtView.setTextColor(0xFF985AB5);
        txtView.setTextSize(12);

        txtView.setTypeface(
                null,
                android.graphics.Typeface.BOLD
        );

        txtView.setPadding(20, 12, 20, 12);

        txtView.setBackgroundResource(
                R.drawable.quick_action_background
        );

        txtView.setClickable(true);
        txtView.setFocusable(true);

        header.addView(txtView);

        txtView.setOnClickListener(v -> openPdf(report));

        layout.addView(header);

        // REPORT DETAILS

        TextView txtDate = new TextView(this);

        String uploadDate = report.getUploadDate();

        if (uploadDate == null || uploadDate.trim().isEmpty()) {
            uploadDate = "Date not available";
        }

        String fileName = report.getReportFile();

        if (fileName == null || fileName.trim().isEmpty()) {
            fileName = "File not available";
        }

        txtDate.setText(
                "Uploaded: " + uploadDate
                        + "\nFile: " + fileName
        );

        txtDate.setTextColor(0xFF756A7D);
        txtDate.setTextSize(12);
        txtDate.setPadding(0, 12, 0, 0);

        layout.addView(txtDate);

        // Whole Card Click

        card.setOnClickListener(v -> openPdf(report));

        card.addView(layout);

        reportsContainer.addView(card);
    }

    // ================= OPEN PDF =================

    private void openPdf(MedicalReport report) {

        String fileName = report.getReportFile();

        if (fileName == null || fileName.trim().isEmpty()) {

            Toast.makeText(
                    this,
                    "PDF file not available.",
                    Toast.LENGTH_SHORT
            ).show();

            return;
        }

        try {

            String encodedFileName = Uri.encode(fileName.trim());

            String pdfUrl = PDF_BASE_URL + encodedFileName;

            Log.d(TAG, "Opening PDF: " + pdfUrl);

            Uri pdfUri = Uri.parse(pdfUrl);

            Intent pdfIntent = new Intent(Intent.ACTION_VIEW);

            pdfIntent.setDataAndType(
                    pdfUri,
                    "application/pdf"
            );

            pdfIntent.addCategory(Intent.CATEGORY_BROWSABLE);

            Intent chooser = Intent.createChooser(
                    pdfIntent,
                    "Open Medical Report"
            );

            startActivity(chooser);

        } catch (ActivityNotFoundException e) {

            Toast.makeText(
                    this,
                    "No PDF viewer available. Please install a PDF viewer.",
                    Toast.LENGTH_LONG
            ).show();

        } catch (Exception e) {

            Toast.makeText(
                    this,
                    "Unable to open PDF: " + e.getMessage(),
                    Toast.LENGTH_LONG
            ).show();
        }
    }
}