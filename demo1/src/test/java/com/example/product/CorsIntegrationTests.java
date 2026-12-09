package com.example.product;

import com.example.product.entity.User;
import com.example.product.repository.UserRepository;
import com.example.product.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@Transactional
@TestPropertySource(properties = {
        "app.cors.allowed-origins=http://localhost:5173,http://localhost:4173,https://productadmin.vercel.app"
})
class CorsIntegrationTests {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    private MockMvc mockMvc;

    @BeforeEach
    void setup() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(SecurityMockMvcConfigurers.springSecurity())
                .build();
    }

    @Test
    void preflightFromLocalhost5173IsAllowed() throws Exception {
        mockMvc.perform(options("/products")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "GET")
                        .header("Access-Control-Request-Headers", "Authorization, Content-Type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"))
                .andExpect(header().string("Access-Control-Allow-Methods", containsString("GET")))
                .andExpect(header().string("Access-Control-Allow-Headers", containsString("Authorization")));
    }

    @Test
    void preflightFromLocalhost4173IsAllowed() throws Exception {
        mockMvc.perform(options("/products")
                        .header("Origin", "http://localhost:4173")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "Authorization, Content-Type, Accept"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:4173"));
    }

    @Test
    void preflightFromConfiguredVercelOriginIsAllowed() throws Exception {
        mockMvc.perform(options("/products")
                        .header("Origin", "https://productadmin.vercel.app")
                        .header("Access-Control-Request-Method", "PUT")
                        .header("Access-Control-Request-Headers", "Authorization, Content-Type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "https://productadmin.vercel.app"));
    }

    @Test
    void requestFromUnconfiguredOriginDoesNotReceiveAllowOriginHeader() throws Exception {
        mockMvc.perform(options("/products")
                        .header("Origin", "https://untrusted-origin.example.com")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));

        mockMvc.perform(get("/auth/registration-status")
                        .header("Origin", "https://untrusted-origin.example.com"))
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }

    @Test
    void unauthenticatedGetProductsStillReturns401() throws Exception {
        mockMvc.perform(get("/products")
                        .header("Origin", "http://localhost:5173"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"))
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    void authenticatedGetProductsFromAllowedOriginSucceeds() throws Exception {
        userRepository.deleteAll();
        userRepository.flush();

        User admin = new User(
                "CORS Test Admin",
                "corsadmin@example.com",
                passwordEncoder.encode("StrongPassword123"),
                "ADMIN"
        );
        User savedAdmin = userRepository.saveAndFlush(admin);
        String token = jwtService.generateToken(savedAdmin);

        mockMvc.perform(get("/products")
                        .header("Origin", "https://productadmin.vercel.app")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "https://productadmin.vercel.app"))
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON));
    }
}
