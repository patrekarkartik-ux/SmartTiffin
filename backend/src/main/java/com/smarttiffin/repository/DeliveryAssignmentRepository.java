package com.smarttiffin.repository;
import com.smarttiffin.entity.DeliveryAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.*;
public interface DeliveryAssignmentRepository extends JpaRepository<DeliveryAssignment, Long> { Optional<DeliveryAssignment> findByDeliveryOrder_Id(Long orderId); List<DeliveryAssignment> findByDeliveryStaff_IdAndDeliveryOrder_OrderDate(Long staffId, LocalDate date); List<DeliveryAssignment> findByDeliveryOrder_OrderDate(LocalDate date); }
