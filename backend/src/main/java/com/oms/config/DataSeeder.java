package com.oms.config;

import com.oms.entity.Item;
import com.oms.entity.Role;
import com.oms.entity.User;
import com.oms.repository.ItemRepository;
import com.oms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private static final List<String> CATALOG_ITEMS = List.of(
            "A4 Paper Ream", "Stapler", "Ballpoint Pens (Box of 12)", "Whiteboard Markers",
            "Sticky Notes", "Printer Toner Cartridge", "Envelopes (Box of 50)",
            "Desk Organizer", "USB Flash Drive (32GB)", "Hand Sanitizer (500ml)"
    );

    private final UserRepository userRepository;
    private final ItemRepository itemRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            seedUser("creator1", "Creator@123", "Alex Creator", Role.CREATOR);
            seedUser("purchaser1", "Purchaser@123", "Sam Purchaser", Role.PURCHASER);
            log.info("Seeded demo users: creator1/Creator@123, purchaser1/Purchaser@123");
        }

        if (itemRepository.count() == 0) {
            CATALOG_ITEMS.forEach(name -> {
                Item item = new Item();
                item.setName(name);
                item.setUnit("unit");
                item.setActive(true);
                itemRepository.save(item);
            });
            log.info("Seeded {} catalog items", CATALOG_ITEMS.size());
        }
    }

    private void seedUser(String username, String rawPassword, String fullName, Role role) {
        User user = new User();
        user.setUsername(username);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setFullName(fullName);
        user.setRole(role);
        userRepository.save(user);
    }
}
