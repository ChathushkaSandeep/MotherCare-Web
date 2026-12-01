package com.nibm.mothercare;

import android.app.Dialog;
import android.content.Context;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.view.LayoutInflater;
import android.view.View;
import android.view.Window;
import android.widget.Button;
import android.widget.TextView;

/**
 * ConnectionErrorDialog
 * ---------------------
 * A reusable dialog that shows a friendly "Connection Failed" error message
 * with a Retry button and a Cancel button.
 *
 * Usage:
 *   ConnectionErrorDialog.show(context, errorMessage, () -> yourRetryLogic());
 */
public class ConnectionErrorDialog {

    public interface RetryListener {
        void onRetry();
    }

    /**
     * Show the connection-failed dialog.
     *
     * @param context  The calling Activity context.
     * @param message  The technical error message (may be null).
     * @param listener Callback invoked when the user taps "Retry".
     */
    public static void show(Context context, String message, RetryListener listener) {

        Dialog dialog = new Dialog(context);
        dialog.requestWindowFeature(Window.FEATURE_NO_TITLE);
        dialog.setContentView(R.layout.dialog_connection_error);

        if (dialog.getWindow() != null) {
            dialog.getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        }

        dialog.setCancelable(false);

        // Bind views
        TextView txtErrorDetail = dialog.findViewById(R.id.txtErrorDetail);
        Button   btnRetry       = dialog.findViewById(R.id.btnRetry);
        Button   btnCancel      = dialog.findViewById(R.id.btnCancelDialog);

        // Show technical message and target URL
        StringBuilder detail = new StringBuilder();
        detail.append("Target: ").append(RetrofitClient.getBaseUrl());
        if (message != null && !message.isEmpty()) {
            detail.append("\n").append(message);
        }
        txtErrorDetail.setText(detail.toString());
        txtErrorDetail.setVisibility(View.VISIBLE);

        btnRetry.setOnClickListener(v -> {
            dialog.dismiss();
            if (listener != null) {
                listener.onRetry();
            }
        });

        btnCancel.setOnClickListener(v -> dialog.dismiss());

        dialog.show();
    }
}
