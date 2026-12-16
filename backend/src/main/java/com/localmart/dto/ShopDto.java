package com.localmart.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ShopDto {
    private Long id;
    private String name;
    private String description;
    private Long ownerId;
    private String ownerName;
    private String address;
    private String contactNumber;
    private LocalDateTime createdAt;
    private Integer productCount;
}
