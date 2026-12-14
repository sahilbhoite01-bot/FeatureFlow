package com.example.productfeedback.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

public class CompanyUpdateRequest {

    private String companyName;

    @Email(message = "Invalid email format")
    private String adminEmail;

    private String currentPassword;

    @Size(min = 6, message = "New password must be at least 6 characters")
    private String newPassword;

    private String description;
    private String logo;
    private String website;
    private String category;
    private String founded;
    private String hq;
    private Double rating;

    public CompanyUpdateRequest() {}

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }

    public String getAdminEmail() { return adminEmail; }
    public void setAdminEmail(String adminEmail) { this.adminEmail = adminEmail; }

    public String getCurrentPassword() { return currentPassword; }
    public void setCurrentPassword(String currentPassword) { this.currentPassword = currentPassword; }

    public String getNewPassword() { return newPassword; }
    public void setNewPassword(String newPassword) { this.newPassword = newPassword; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getLogo() { return logo; }
    public void setLogo(String logo) { this.logo = logo; }

    public String getWebsite() { return website; }
    public void setWebsite(String website) { this.website = website; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getFounded() { return founded; }
    public void setFounded(String founded) { this.founded = founded; }

    public String getHq() { return hq; }
    public void setHq(String hq) { this.hq = hq; }

    public Double getRating() { return rating; }
    public void setRating(Double rating) { this.rating = rating; }
}
