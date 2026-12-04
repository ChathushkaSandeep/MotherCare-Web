package com.nibm.mothercare;

import android.app.Application;

// App class to initialize session on startup
public class MyApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        // Init session manager
        SessionManager.init(this);
    }
}
