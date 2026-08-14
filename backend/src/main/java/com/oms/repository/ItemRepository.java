package com.oms.repository;

import com.oms.entity.Item;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ItemRepository extends JpaRepository<Item, Long> {

    List<Item> findByActiveTrueOrderByName();

    /**
     * Locks the given items in a stable order (by id) so concurrent submits
     * that touch overlapping item sets can't interleave and both pass the
     * conflict check for the same item.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT i FROM Item i WHERE i.id IN :ids ORDER BY i.id")
    List<Item> lockForUpdate(@Param("ids") List<Long> ids);
}
