package com.localmart.repository;

import com.localmart.entity.Shop;
import com.localmart.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ShopRepository extends JpaRepository<Shop, Long> {
    Optional<Shop> findByOwner(User owner);
    Optional<Shop> findByOwnerId(Long ownerId);
    List<Shop> findByNameContainingIgnoreCase(String name);
}
