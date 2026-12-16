package com.localmart;

import com.localmart.dto.AuthRequest;
import com.localmart.dto.AuthResponse;
import com.localmart.service.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("h2")
class LocalMartApplicationTests {

    @Autowired
    private AuthService authService;

    @Test
    void testCustomerLogin() {
        AuthResponse response = authService.login(new AuthRequest("customer@localmart.com", "password123"));
        assertNotNull(response);
        assertNotNull(response.getToken());
        assertEquals("customer@localmart.com", response.getEmail());
    }

    @Test
    void testShopOwnerLogin() {
        AuthResponse response = authService.login(new AuthRequest("sharma.kirana@localmart.com", "password123"));
        assertNotNull(response);
        assertNotNull(response.getToken());
        assertEquals("sharma.kirana@localmart.com", response.getEmail());
    }

}
