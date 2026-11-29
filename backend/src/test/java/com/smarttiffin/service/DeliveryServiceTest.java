
package com.smarttiffin.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.smarttiffin.entity.DeliveryStatus;

class DeliveryServiceTest {

    @Test
    void demoProjectHasNamedWorkflowStatusValues() {

        assertEquals("PREPARED", DeliveryStatus.PREPARED.name());

        assertEquals("COMPLETED", DeliveryStatus.COMPLETED.name());

        assertEquals("FAILED", DeliveryStatus.FAILED.name());
    }
}
