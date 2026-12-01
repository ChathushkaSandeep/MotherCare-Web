package com.nibm.mothercare;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import java.util.ArrayList;
import java.util.List;

public class HealthAdviceAdapter extends RecyclerView.Adapter<HealthAdviceAdapter.VH> {

    private final List<HealthAdvice> data = new ArrayList<>();

    public void setData(List<HealthAdvice> list) {
        data.clear();
        data.addAll(list);
        notifyDataSetChanged();
    }

    @NonNull @Override
    public VH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.health_advice_item, parent, false);
        return new VH(v);
    }

    @Override
    public void onBindViewHolder(@NonNull VH holder, int position) {
        HealthAdvice ha = data.get(position);
        holder.title.setText(ha.getTitle());
        holder.desc.setText(ha.getDescription());
    }

    @Override
    public int getItemCount() { return data.size(); }

    static class VH extends RecyclerView.ViewHolder {
        TextView title, desc;
        VH(View itemView) {
            super(itemView);
            title = itemView.findViewById(R.id.tvAdviceTitle);
            desc = itemView.findViewById(R.id.tvAdviceDesc);
        }
    }
}
