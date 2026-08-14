package com.oms.controller;

import com.oms.dto.item.ItemResponse;
import com.oms.repository.ItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
public class ItemController {

    private final ItemRepository itemRepository;

    @GetMapping
    public List<ItemResponse> list() {
        return itemRepository.findByActiveTrueOrderByName().stream()
                .map(ItemResponse::from)
                .toList();
    }
}
