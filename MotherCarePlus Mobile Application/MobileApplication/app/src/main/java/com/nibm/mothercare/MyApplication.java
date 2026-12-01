package com.nibm.mothercare;

import android.app.Application;

/**
 * Application class that initializes global utilities.
 * It is referenced in AndroidManifest.xml via android:name=".MyApplication".
 */
public class MyApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        // Initialise SessionManager so that the Retrofit interceptor can read the stored token.
        SessionManager.init(this);
    }
}
