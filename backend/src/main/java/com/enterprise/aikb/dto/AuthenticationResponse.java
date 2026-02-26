package com.enterprise.aikb.dto;

import com.enterprise.aikb.entity.User;

public record AuthenticationResponse(
    String accessToken,
    String refreshToken,
    String tokenType,
    Long expiresIn,
    UserDTO user
) {}
