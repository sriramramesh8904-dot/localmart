package com.localmart.service;

import com.localmart.dto.ShopDto;
import com.localmart.entity.Shop;
import com.localmart.entity.User;
import com.localmart.exception.ResourceNotFoundException;
import com.localmart.repository.ProductRepository;
import com.localmart.repository.ShopRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ShopService {

    @Autowired
    private ShopRepository shopRepository;

    @Autowired
    private ProductRepository productRepository;

    public List<ShopDto> getAllShops() {
        return shopRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public ShopDto getShopById(Long id) {
        Shop shop = shopRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shop not found with id: " + id));
        return mapToDto(shop);
    }

    public ShopDto getShopByOwner(User owner) {
        Shop shop = shopRepository.findByOwner(owner)
                .orElseThrow(() -> new ResourceNotFoundException("No shop registered for owner: " + owner.getEmail()));
        return mapToDto(shop);
    }

    @Transactional
    public ShopDto updateShopProfile(User owner, ShopDto dto) {
        Shop shop = shopRepository.findByOwner(owner)
                .orElseThrow(() -> new ResourceNotFoundException("No shop found for this owner"));

        if (dto.getName() != null && !dto.getName().isBlank()) {
            shop.setName(dto.getName());
        }
        if (dto.getDescription() != null) {
            shop.setDescription(dto.getDescription());
        }
        if (dto.getAddress() != null && !dto.getAddress().isBlank()) {
            shop.setAddress(dto.getAddress());
        }
        if (dto.getContactNumber() != null && !dto.getContactNumber().isBlank()) {
            shop.setContactNumber(dto.getContactNumber());
        }

        Shop updated = shopRepository.save(shop);
        return mapToDto(updated);
    }

    public ShopDto mapToDto(Shop shop) {
        int count = productRepository.findByShopId(shop.getId()).size();
        return ShopDto.builder()
                .id(shop.getId())
                .name(shop.getName())
                .description(shop.getDescription())
                .ownerId(shop.getOwner().getId())
                .ownerName(shop.getOwner().getName())
                .address(shop.getAddress())
                .contactNumber(shop.getContactNumber())
                .createdAt(shop.getCreatedAt())
                .productCount(count)
                .build();
    }
}
