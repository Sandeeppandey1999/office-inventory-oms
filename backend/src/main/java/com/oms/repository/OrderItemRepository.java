package com.oms.repository;

import com.oms.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {

    @Query("""
            SELECT oi FROM OrderItem oi
            WHERE oi.order.status = com.oms.entity.OrderStatus.SUBMITTED
              AND oi.item.id IN :itemIds
              AND oi.order.id <> :excludeOrderId
            """)
    List<OrderItem> findConflictingSubmittedItems(@Param("itemIds") List<Long> itemIds,
                                                    @Param("excludeOrderId") Long excludeOrderId);
}
