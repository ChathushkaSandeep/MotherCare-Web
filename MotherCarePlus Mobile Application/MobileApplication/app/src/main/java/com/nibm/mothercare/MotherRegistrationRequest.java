package com.nibm.mothercare;

public class MotherRegistrationRequest {
    private final String name;
    private final String email;
    private final String password;
    private final String phone;
    private final String address;
    private final String dateOfBirth;

    public MotherRegistrationRequest(String name, String email, String password, String phone, String address, String dateOfBirth) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.phone = phone;
        this.address = address;
        this.dateOfBirth = dateOfBirth;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPassword() {
        return password;
    }

    public String getPhone() {
        return phone;
    }

    public String getAddress() {
        return address;
    }

    public String getDateOfBirth() {
        return dateOfBirth;
    }
}
