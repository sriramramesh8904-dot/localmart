package com.localmart.dto;

import com.localmart.entity.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequest {

    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    @NotNull(message = "Role is required (CUSTOMER or SHOP_OWNER)")
    private Role role;

    // Optional fields for shop registration when role == SHOP_OWNER
    private String shopName;
    private String shopDescription;
    private String shopAddress;
    private String shopContactNumber;

    public void setEmail(String email) {
        this.email = (email != null) ? email.trim().toLowerCase() : null;
    }
}
