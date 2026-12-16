package com.localmart.service;

import com.localmart.dto.ProductDto;
import com.localmart.entity.Product;
import com.localmart.entity.Shop;
import com.localmart.entity.User;
import com.localmart.exception.BadRequestException;
import com.localmart.exception.ResourceNotFoundException;
import com.localmart.repository.ProductRepository;
import com.localmart.repository.ShopRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ShopRepository shopRepository;

    @Autowired
    private CloudinaryService cloudinaryService;

    public List<ProductDto> getAllProducts() {
        return productRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<ProductDto> getProductsByShop(Long shopId) {
        return productRepository.findByShopId(shopId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<ProductDto> searchProducts(String query) {
        if (query == null || query.isBlank()) {
            return getAllProducts();
        }
        return productRepository.findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(query, query).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public ProductDto getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
        return mapToDto(product);
    }

    @Transactional
    public ProductDto createProduct(User owner, ProductDto dto, MultipartFile image) throws IOException {
        Shop shop = shopRepository.findByOwner(owner)
                .orElseThrow(() -> new BadRequestException("Owner does not have a shop registered"));

        String imageUrl = dto.getImageUrl();
        if (image != null && !image.isEmpty()) {
            String uploadedUrl = cloudinaryService.uploadImage(image);
            if (uploadedUrl != null) {
                imageUrl = uploadedUrl;
            }
        }

        Product product = Product.builder()
                .name(dto.getName())
                .price(dto.getPrice())
                .description(dto.getDescription())
                .imageUrl(imageUrl)
                .shop(shop)
                .stockQuantity(dto.getStockQuantity() != null ? dto.getStockQuantity() : 0)
                .build();

        Product saved = productRepository.save(product);
        return mapToDto(saved);
    }

    @Transactional
    public ProductDto updateProduct(User owner, Long productId, ProductDto dto, MultipartFile image) throws IOException {
        Shop shop = shopRepository.findByOwner(owner)
                .orElseThrow(() -> new BadRequestException("Owner does not have a shop registered"));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        if (!product.getShop().getId().equals(shop.getId())) {
            throw new BadRequestException("You are not authorized to update this product");
        }

        if (dto.getName() != null && !dto.getName().isBlank()) {
            product.setName(dto.getName());
        }
        if (dto.getPrice() != null) {
            product.setPrice(dto.getPrice());
        }
        if (dto.getDescription() != null) {
            product.setDescription(dto.getDescription());
        }
        if (dto.getStockQuantity() != null) {
            product.setStockQuantity(dto.getStockQuantity());
        }

        if (image != null && !image.isEmpty()) {
            String uploadedUrl = cloudinaryService.uploadImage(image);
            if (uploadedUrl != null) {
                product.setImageUrl(uploadedUrl);
            }
        } else if (dto.getImageUrl() != null && !dto.getImageUrl().isBlank()) {
            product.setImageUrl(dto.getImageUrl());
        }

        Product updated = productRepository.save(product);
        return mapToDto(updated);
    }

    @Transactional
    public void deleteProduct(User owner, Long productId) {
        Shop shop = shopRepository.findByOwner(owner)
                .orElseThrow(() -> new BadRequestException("Owner does not have a shop registered"));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        if (!product.getShop().getId().equals(shop.getId())) {
            throw new BadRequestException("You are not authorized to delete this product");
        }

        productRepository.delete(product);
    }

    public ProductDto mapToDto(Product product) {
        return ProductDto.builder()
                .id(product.getId())
                .name(product.getName())
                .price(product.getPrice())
                .description(product.getDescription())
                .imageUrl(product.getImageUrl())
                .shopId(product.getShop().getId())
                .shopName(product.getShop().getName())
                .stockQuantity(product.getStockQuantity())
                .createdAt(product.getCreatedAt())
                .build();
    }
}
