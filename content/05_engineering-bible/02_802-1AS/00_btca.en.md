---
title: "Best TimeTransmitter Clock Algorithm"
date: 2026-04-02
weight: 1
---

{{% notice info %}}
- The BTCA automatically selects the Grandmaster as defined in IEEE 802.1AS, no manual configuration required.
- Selection is based on a strict priority order: `priority1`, `clockClass`, `clockAccuracy`, `offsetScaledLogVariance`, `priority2`, then MAC address.
- For each attribute, lower values are preferred; the first decisive comparison determines the winner.
- If all attributes are equal, the device with the lowest MAC address is selected.
{{% /notice %}}

In a network, configuring the Clock Leader does not require manual intervention. The {{< tooltip "gPTP">}} specification defines an algorithm that automatically selects the most suitable Clock Leader for the network.  

This mechanism is called the Best TimeTransmitter Clock Algorithm (BTCA), previously known as the Best Master Clock Algorithm (BMCA). The BTCA ensures that the network always operates under the most reliable and accurate time source available.

The election of a Clock Leader follows these rules:

- The election process stops if in any category a winner is determined.
- If two potential Clock Leaders have the same values in all categories, the final decision is made based on the MAC address of the device. The lower MAC address wins.

The election considers the following attributes, in order of priority:

1. [priority1](99_time-aware-system-attributes.en.md#priority1): Lower values are preferred and can influence which device becomes the Clock Leader.
2. [clockClass](99_time-aware-system-attributes.en.md#clockclass): Clocks are assigned a class reflecting their traceability to a primary time reference. Lower class numbers indicate higher reliability.
3. [clockAccuracy](99_time-aware-system-attributes.en.md#clockaccuracy): Clocks report their accuracy, and the algorithm favors clocks with higher accuracy (smaller deviation from the reference time).
4. [offsetScaledLogVariance](99_time-aware-system-attributes.en.md#offsetscaledlogvariance): The algorithm considers the clock's stability and precision. Smaller variances are preferred.
5. [priority2](99_time-aware-system-attributes.en.md#priority2): priority2 is evaluated after all quality metrics are equal.
5. [MAC address](99_time-aware-system-attributes.en.md#mac-address): If all other parameters are equal, the clock with the lowest MAC address is selected.
