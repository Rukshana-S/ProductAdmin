package com.example.product.dto;

public class RegistrationStatusResponse {

    private boolean registrationOpen;
    private String message;

    public RegistrationStatusResponse() {
    }

    public RegistrationStatusResponse(boolean registrationOpen, String message) {
        this.registrationOpen = registrationOpen;
        this.message = message;
    }

    public boolean isRegistrationOpen() {
        return registrationOpen;
    }

    public void setRegistrationOpen(boolean registrationOpen) {
        this.registrationOpen = registrationOpen;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}

