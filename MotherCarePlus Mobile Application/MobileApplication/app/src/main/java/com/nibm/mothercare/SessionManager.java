package com.nibm.mothercare;

import android.content.Context;
import android.content.SharedPreferences;

public class SessionManager {

    private static final String PREF_NAME = "session_prefs";

    private static final String KEY_TOKEN = "jwt_token";
    private static final String KEY_USER_ID = "user_id";
    private static final String KEY_MOTHER_ID = "mother_id";
    private static final String KEY_ROLE = "user_role";
    private static final String KEY_NAME = "user_name";
    private static final String KEY_EMAIL = "user_email";

    private static final String KEY_STRING_PREFIX = "str_";

    private static SharedPreferences prefs;

    public static void init(Context context) {
        if (prefs == null) {
            prefs = context.getApplicationContext()
                    .getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        }
    }

    // TOKEN
    public static void setToken(String token) {
        if (prefs != null) {
            prefs.edit().putString(KEY_TOKEN, token).apply();
        }
    }

    public static String getToken() {
        return prefs != null
                ? prefs.getString(KEY_TOKEN, null)
                : null;
    }

    // USER ID
    public static void setUserId(int userId) {
        if (prefs != null) {
            prefs.edit().putInt(KEY_USER_ID, userId).apply();
        }
    }

    public static int getUserId() {
        return prefs != null
                ? prefs.getInt(KEY_USER_ID, -1)
                : -1;
    }

    // MOTHER ID
    public static void setMotherId(int motherId) {
        if (prefs != null) {
            prefs.edit().putInt(KEY_MOTHER_ID, motherId).apply();
        }
    }

    public static int getMotherId() {
        return prefs != null
                ? prefs.getInt(KEY_MOTHER_ID, -1)
                : -1;
    }

    // ROLE
    public static void setRole(String role) {
        if (prefs != null) {
            prefs.edit().putString(KEY_ROLE, role).apply();
        }
    }

    public static String getRole() {
        return prefs != null
                ? prefs.getString(KEY_ROLE, "")
                : "";
    }

    // NAME
    public static void setName(String name) {
        if (prefs != null) {
            prefs.edit().putString(KEY_NAME, name).apply();
        }
    }

    public static String getName() {
        return prefs != null
                ? prefs.getString(KEY_NAME, "")
                : "";
    }

    // EMAIL
    public static void setEmail(String email) {
        if (prefs != null) {
            prefs.edit().putString(KEY_EMAIL, email).apply();
        }
    }

    public static String getEmail() {
        return prefs != null
                ? prefs.getString(KEY_EMAIL, "")
                : "";
    }

    // GENERIC STRING STORAGE
    public static void setString(String key, String value) {
        if (prefs != null) {
            prefs.edit()
                    .putString(KEY_STRING_PREFIX + key, value)
                    .apply();
        }
    }

    public static String getString(String key, String defaultValue) {
        return prefs != null
                ? prefs.getString(KEY_STRING_PREFIX + key, defaultValue)
                : defaultValue;
    }

    // CLEAR SESSION
    public static void clear() {
        if (prefs != null) {
            prefs.edit().clear().apply();
        }
    }
}
