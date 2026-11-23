---
title: "802.1AS - gPTP"
date: 2026-03-21
weight: 3
---

{{% notice info %}}
- gPTP operates at OSI Layer 2 and is designed for time synchronization in bridged Ethernet networks.
- All participants in a gPTP domain must be time-aware, including endstations and network bridges. The shared time reference enables the coordination required by AVB's bounded-latency architecture.
- The Best Time Transmitter Clock Algorithm elects a Grandmaster that provides the common time reference for the domain.
- Propagation delay is measured independently on each link, between the two connected ports. This allows to account individually for the delay of each link.
- Neighbor Rate Ratio measurement tracks frequency differences between neighboring clocks, allowing devices to maintain a common frequency basis and synchronize their local time to the Grandmaster.
{{% /notice %}}

The Milan specification uses the Generalized Precision Time Protocol (gPTP), defined in {{< global_reference ref="IEEE8021AS">}}, to synchronize all participants in the network. Unlike many other audio protocols, Milan requires all participants to be time-aware. This includes endstations such as {{< tooltip "Talkers" "Talker">}} and {{< tooltip "Listeners" "Listener">}}, as well as the time-aware {{< tooltip "Bridges" "Bridge">}} connecting them.

The reason becomes apparent when looking at one of the fundamental features of AVB: guaranteed bounded latency for Ethernet packet transmission.

A {{< tooltip "Talker" >}} timestamps each audio packet with its intended presentation time, taking the Presentation Time Offset (PTO) into account. When the packet arrives, the {{< tooltip "Listener" >}} can compare this timestamp with the current network time and determine whether the packet has arrived in time for presentation.

Since the network time is shared across all devices, it is possible to reason about packet delivery times throughout the network. For example, using the rules of thumb described in the [Number of Hops](../../02_user-guides/number-of-hops.md) section, we can estimate whether a particular {{< tooltip "PTO" >}} can be achieved even during the planning stage, before the network is physically deployed.

The network time also provides the reference for the Media Clock used by {{< tooltip "AVTP">}}, which is described in the Media Clock section of: **TODO: Provide Reference**

## Syntonization and Synchronization

To understand how {{< tooltip "gPTP" >}} establishes a common time, it is important to distinguish between two related concepts: syntonization and synchronization.

A clock has two independent properties:

- Frequency: Describes how fast time advances. For example, does one second on a local clock correspond to exactly one second on the Grandmaster clock?
- Phase: Describes the current time value of the clock. For example, does the local clock show 12:00:00, or is it ahead by 500 ns?

Two clocks can run at exactly the same frequency while showing different times. Consider two clocks:

- Clock A: 12:00:00
- Clock B: 12:00:05

If both clocks advance at exactly the same rate, they are syntonized but not synchronized. Their frequencies are identical, but their time values differ by five seconds.

Syntonization means aligning the frequency of two or more clocks so that they advance at the same rate.

Synchronization means aligning their time values so that they represent the same instant.

Both are necessary to maintain a common understanding of time. If two clocks run at different frequencies, their time difference continuously changes, even if they initially show exactly the same time.

## The Main Mechanisms of gPTP

The {{< global_reference ref="IEEE8021AS">}} specification defines the mechanisms required to establish and maintain a common time throughout a network. {{< tooltip "gPTP">}} is based on the Precision Time Protocol version 2 (PTPv2), defined in {{< global_reference ref="IEEE1588">}}. It specifies a PTP profile adapted to the requirements of time-sensitive applications in bridged LANs.

At a high level, the operation of gPTP can be understood through the following mechanisms. They operate continuously and interact with each other to maintain synchronization:

1. Grandmaster election: The {{< tooltip "BTCA" >}} selects the device that provides the reference time for the network. The election is based on the clock properties advertised by the participating devices. The protocol continuously monitors the network and adapts to changes, including the failure or addition of network components and the election of a new {{< tooltip "GM" >}} when necessary. See [Best Time Transmitter Clock Algorithm](00_btca).

2. Logical syntonization: Devices continuously measure the relative frequency of their neighboring clocks. This allows them to compensate for differences between their local oscillators and maintain a common frequency basis. See [Neighbor Rate Ratio Measurement](02_neighbor-rate-ratio-measurement.en.md).

3. Propagation delay measurement: Each link measures the propagation delay between its two connected ports. This information is required to compensate for the time it takes timing messages to travel through the network. See [Propagation Delay Measurement](01_propagation-delay-measurement.en.md).

4. Time synchronization: Devices exchange timing messages and use the measured frequency relationships and propagation delays to align their local time with the Grandmaster. gPTP synchronizes the devices within a domain to the timescale established by its Grandmaster. This does not necessarily mean that the network time is synchronized to UTC or another external time reference.

Once the Grandmaster has been elected, it provides the common time reference for the entire gPTP domain. Time is distributed from device to device on a port-to-port basis. Time-aware switches participate in this process by compensating for the time spent forwarding timing messages through the switch.

The synchronization process runs continuously, allowing the network to compensate for differences between local clocks and maintain a common time reference during operation.

The following sections describe the individual mechanisms and the protocol attributes used by gPTP in more detail.
