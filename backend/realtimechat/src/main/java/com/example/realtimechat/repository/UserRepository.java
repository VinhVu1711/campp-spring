package com.example.realtimechat.repository;

import com.example.realtimechat.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;
//Interface truy vấn MongoDB cho bảng users
public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email);
    Optional<User> findByUsername(String username);
    boolean existsByEmail(String email);
    boolean existsByUsername(String username);
}