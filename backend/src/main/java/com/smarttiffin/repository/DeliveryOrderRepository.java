package com.smarttiffin.repository;
import com.smarttiffin.entity.DeliveryOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
public interface DeliveryOrderRepository extends JpaRepository<DeliveryOrder, Long> { List<DeliveryOrder> findByOrderDateOrderByIdAsc(LocalDate date); List<DeliveryOrder> findBySubscription_Customer_IdOrderByOrderDateDesc(Long customerId); boolean existsBySubscription_IdAndOrderDate(Long subscriptionId, LocalDate date); long countByOrderDate(LocalDate date); }
