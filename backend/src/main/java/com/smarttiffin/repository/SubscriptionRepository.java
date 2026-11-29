package com.smarttiffin.repository;
import com.smarttiffin.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface SubscriptionRepository extends JpaRepository<Subscription, Long> { List<Subscription> findByCustomer_IdOrderByCreatedAtDesc(Long id); List<Subscription> findByStatus(SubscriptionStatus status); long countByStatus(SubscriptionStatus status); }
