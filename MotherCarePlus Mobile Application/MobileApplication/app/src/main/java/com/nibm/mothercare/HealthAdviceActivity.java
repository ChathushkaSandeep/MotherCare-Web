package com.nibm.mothercare;

import android.os.Bundle;
import android.view.View;
import android.widget.ProgressBar;
import android.widget.Toast;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import java.util.List;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

/** List of health‑advice items for the mid‑wife */
public class HealthAdviceActivity extends AppCompatActivity {

    private RecyclerView rvAdvice;
    private ProgressBar progress;
    private HealthAdviceAdapter adapter;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_health_advice);

        rvAdvice = findViewById(R.id.rvHealthAdvice);
        progress = findViewById(R.id.progressHealthAdvice);
        rvAdvice.setLayoutManager(new LinearLayoutManager(this));
        adapter = new HealthAdviceAdapter();
        rvAdvice.setAdapter(adapter);

        loadAdvice();
    }

    private void loadAdvice() {
        progress.setVisibility(View.VISIBLE);
        ApiService api = RetrofitClient.getInstance().create(ApiService.class);
        api.getHealthAdvice().enqueue(new Callback<List<HealthAdvice>>() {
            @Override
            public void onResponse(Call<List<HealthAdvice>> call, Response<List<HealthAdvice>> resp) {
                progress.setVisibility(View.GONE);
                if (resp.isSuccessful() && resp.body() != null) {
                    adapter.setData(resp.body());
                } else {
                    Toast.makeText(HealthAdviceActivity.this, "Failed to load advice", Toast.LENGTH_SHORT).show();
                }
            }
            @Override
            public void onFailure(Call<List<HealthAdvice>> call, Throwable t) {
                progress.setVisibility(View.GONE);
                Toast.makeText(HealthAdviceActivity.this, "Error: " + t.getMessage(), Toast.LENGTH_LONG).show();
            }
        });
    }
}
