package com.oms.exception;

import java.util.List;

public class ItemAlreadyReservedException extends RuntimeException {

    private final List<String> conflictingItemNames;

    public ItemAlreadyReservedException(List<String> conflictingItemNames) {
        super("Item(s) already reserved by another submitted order: " + String.join(", ", conflictingItemNames));
        this.conflictingItemNames = conflictingItemNames;
    }

    public List<String> getConflictingItemNames() {
        return conflictingItemNames;
    }
}
