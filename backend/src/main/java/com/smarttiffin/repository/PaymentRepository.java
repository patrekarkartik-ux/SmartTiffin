
package com.smarttiffin.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smarttiffin.entity.Payment;
import com.smarttiffin.entity.PaymentStatus;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByCustomer_IdOrderByPaidAtDesc(Long id);

    boolean existsBySubscription_IdAndStatus(
            Long subscriptionId,
            PaymentStatus status
    );
}
