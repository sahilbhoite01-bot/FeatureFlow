package com.example.productfeedback.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class SignupRequest {

    private String name;
    private String email;
    private String password;

    public SignupRequest() {}

    public SignupRequest(String name, String email, String password) {
        this.name = name;
        this.email = email;
        this.password = password;
    }

    @JsonProperty("name")
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    @JsonProperty("email")
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    @JsonProperty("password")
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}
