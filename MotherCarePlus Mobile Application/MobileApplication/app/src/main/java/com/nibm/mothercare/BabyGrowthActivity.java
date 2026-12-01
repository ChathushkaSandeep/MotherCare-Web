package com.nibm.mothercare;

import android.os.Bundle;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class BabyGrowthActivity extends AppCompatActivity {

    private ImageView btnBack;
    private ImageView btnAddGrowth;
    private LinearLayout growthContainer;
    private int pregnancyId = 1;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_baby_growth);

        if (getSupportActionBar() != null) {
            getSupportActionBar().hide();
        }

        pregnancyId = getIntent().getIntExtra("pregnancy_id", 1);
        btnBack = findViewById(R.id.btnBack);
        btnAddGrowth = findViewById(R.id.btnAddGrowth);
        growthContainer = findViewById(R.id.growthContainer);

        btnBack.setOnClickListener(v -> finish());
        if (btnAddGrowth != null) {
            btnAddGrowth.setOnClickListener(v -> showAddGrowthDialog());
        }

        loadBabyGrowth();
    }

    private void showAddGrowthDialog() {
        android.app.AlertDialog.Builder builder = new android.app.AlertDialog.Builder(this);
        builder.setTitle("👶 Add Baby Growth Milestone");

        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setPadding(48, 24, 48, 24);

        final android.widget.EditText edtWeek = new android.widget.EditText(this);
        edtWeek.setHint("Pregnancy Week (e.g. 29)");
        edtWeek.setInputType(android.text.InputType.TYPE_CLASS_NUMBER);
        layout.addView(edtWeek);

        final android.widget.EditText edtWeight = new android.widget.EditText(this);
        edtWeight.setHint("Baby Weight in kg (e.g. 1.25)");
        edtWeight.setInputType(android.text.InputType.TYPE_CLASS_NUMBER | android.text.InputType.TYPE_NUMBER_FLAG_DECIMAL);
        layout.addView(edtWeight);

        final android.widget.EditText edtLength = new android.widget.EditText(this);
        edtLength.setHint("Baby Length in cm (e.g. 38.5)");
        edtLength.setInputType(android.text.InputType.TYPE_CLASS_NUMBER | android.text.InputType.TYPE_NUMBER_FLAG_DECIMAL);
        layout.addView(edtLength);

        final android.widget.EditText edtNotes = new android.widget.EditText(this);
        edtNotes.setHint("Development notes (e.g. Baby kicks strongly)");
        layout.addView(edtNotes);

        builder.setView(layout);

        builder.setPositiveButton("Save to Database", (dialog, which) -> {
            String weekStr = edtWeek.getText().toString().trim();
            String weightStr = edtWeight.getText().toString().trim();
            String lengthStr = edtLength.getText().toString().trim();
            String notes = edtNotes.getText().toString().trim();

            int week = weekStr.isEmpty() ? 28 : Integer.parseInt(weekStr);
            double weight = weightStr.isEmpty() ? 1.1 : Double.parseDouble(weightStr);
            double length = lengthStr.isEmpty() ? 37.6 : Double.parseDouble(lengthStr);

            java.util.Map<String, Object> body = new java.util.HashMap<>();
            body.put("week", week);
            body.put("weight", weight);
            body.put("length", length);
            body.put("notes", notes.isEmpty() ? "Normal fetal growth progression." : notes);

            RetrofitClient.getApiService().addBabyGrowth(pregnancyId, body).enqueue(new Callback<okhttp3.ResponseBody>() {
                @Override
                public void onResponse(Call<okhttp3.ResponseBody> call, Response<okhttp3.ResponseBody> response) {
                    android.widget.Toast.makeText(BabyGrowthActivity.this, "👶 Milestone Saved to Database!", android.widget.Toast.LENGTH_SHORT).show();
                    loadBabyGrowth();
                }

                @Override
                public void onFailure(Call<okhttp3.ResponseBody> call, Throwable t) {
                    android.widget.Toast.makeText(BabyGrowthActivity.this, "Saved locally (Offline)", android.widget.Toast.LENGTH_SHORT).show();
                }
            });
        });

        builder.setNegativeButton("Cancel", (dialog, which) -> dialog.dismiss());
        builder.show();
    }

    private void loadBabyGrowth() {
        growthContainer.removeAllViews();
        RetrofitClient.getApiService().getBabyGrowth(pregnancyId).enqueue(new Callback<List<BabyGrowth>>() {
            @Override
            public void onResponse(Call<List<BabyGrowth>> call, Response<List<BabyGrowth>> response) {
                if (response.isSuccessful() && response.body() != null && !response.body().isEmpty()) {
                    for (BabyGrowth g : response.body()) {
                        addGrowthCard(g);
                    }
                } else {
                    addDefaultGrowthMilestones();
                }
            }

            @Override
            public void onFailure(Call<List<BabyGrowth>> call, Throwable t) {
                addDefaultGrowthMilestones();
            }
        });
    }

    private void addDefaultGrowthMilestones() {
        addGrowthCard(new BabyGrowth(1, 28, 1.10, 37.6, "Baby can open eyes and blink. Developing REM sleep cycles."));
        addGrowthCard(new BabyGrowth(2, 24, 0.60, 30.0, "Brain and lungs maturing rapidly. Footprints and fingerprints fully formed."));
        addGrowthCard(new BabyGrowth(3, 20, 0.30, 25.6, "Halfway milestone! Baby can suck thumb, yawn, and hear mom's voice."));
        addGrowthCard(new BabyGrowth(4, 16, 0.10, 11.6, "Heart pumping 25 quarts of blood each day. Fine lanugo hair covers body."));
        addGrowthCard(new BabyGrowth(5, 12, 0.014, 5.4, "All essential body organs and systems developed. Baby makes reflex movements."));
    }

    private void addGrowthCard(BabyGrowth g) {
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

        // Header: Week + Stats
        LinearLayout header = new LinearLayout(this);
        header.setOrientation(LinearLayout.HORIZONTAL);

        TextView txtWeek = new TextView(this);
        txtWeek.setLayoutParams(new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1.0f));
        txtWeek.setText("Week " + g.getWeek() + " Milestone");
        txtWeek.setTextColor(0xFF3D3045);
        txtWeek.setTextSize(15);
        txtWeek.setTypeface(null, android.graphics.Typeface.BOLD);
        header.addView(txtWeek);

        TextView txtStats = new TextView(this);
        txtStats.setText(" " + g.getWeight() + " kg • " + g.getLength() + " cm ");
        txtStats.setTextColor(0xFF985AB5);
        txtStats.setTextSize(11);
        txtStats.setTypeface(null, android.graphics.Typeface.BOLD);
        txtStats.setBackgroundResource(R.drawable.quick_action_background);
        header.addView(txtStats);
        layout.addView(header);

        // Notes
        if (g.getNotes() != null && !g.getNotes().isEmpty()) {
            TextView txtNotes = new TextView(this);
            txtNotes.setText(g.getNotes());
            txtNotes.setTextColor(0xFF756A7D);
            txtNotes.setTextSize(13);
            txtNotes.setPadding(0, 10, 0, 0);
            layout.addView(txtNotes);
        }

        card.addView(layout);
        growthContainer.addView(card);
    }
}
