package com.oms.repository;

import com.oms.entity.Order;
import com.oms.entity.OrderStatus;
import com.oms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByCreatorOrderByCreatedAtDesc(User creator);

    List<Order> findByCreatorAndStatusOrderByCreatedAtDesc(User creator, OrderStatus status);

    List<Order> findByStatusOrderByCreatedAtAsc(OrderStatus status);

    List<Order> findByResolvedByOrderByResolvedAtDesc(User resolvedBy);

    List<Order> findByResolvedByAndStatusOrderByResolvedAtDesc(User resolvedBy, OrderStatus status);
}
