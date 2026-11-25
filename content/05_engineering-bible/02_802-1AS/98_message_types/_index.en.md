---
title: "Message Types"
date: 2026-03-21
weight: 98
---

The {{< global_reference ref="IEEE8021AS">}} specification defines the message formats and procedures used by gPTP to establish and maintain synchronization between time-aware systems. It distinguishes between media-independent and media-dependent message definitions. Media-independent definitions describe message formats and information that are common across different network media. Media-dependent definitions specify the messages and procedures required for a particular network medium.

The media-dependent definitions are made for full-duplex point-to-point links, IEEE 802.11 (WLAN) links, and {{< tooltip "EPON">}} links.

A separate distinction classifies gPTP messages as either Event messages or General messages. This classification determines whether a message is timestamped when it is transmitted and received.

## Event and General Messages

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="10.4.2">}}
{{% /notice %}}

The 802.1AS specification distinguishes between Event messages and General messages. Event messages are timestamped (see [Timestamping Event Messages](#timestamping-event-messages)) when transmitted and received, while General messages are not timestamped.

The following table provides an overview of the message types used by gPTP, their message class, and their media dependence. The media-dependent message definitions listed here apply to full-duplex, point-to-point links, which are commonly used in Ethernet-based gPTP networks.

| Message Type | Message Class | Media dependence | Purpose |
|---|---|---|---|
| [Announce](01_announce-message.en.md) | General | Media-independent | Advertises clock properties and information used by the [Best TimeTransmitter Clock Algorithm](../00_btca.en.md). |
| [Signaling](02_signaling-message.en.md) | General | Media-independent | Exchanges requests and control information between neighboring time-aware systems. |
| Sync | Event | Media-dependent | Distributes synchronization events from the Grandmaster through the network. |
| Follow_Up | General | Media-dependent | Carries the precise timestamp associated with the preceding Sync message. |
| Pdelay_Req | Event | Media-dependent | Initiates a peer delay measurement on a link. |
| Pdelay_Resp | Event | Media-dependent | Responds to a Pdelay_Req and carries the timestamp of its reception. |
| Pdelay_Resp_Follow_Up | General | Media-dependent | Provides the precise timestamp associated with the transmission of the Pdelay_Resp. |

## Timestamping Event Messages

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="8.4.3">}}  
{{< global_reference ref="IEEE8021AS" clause="11.3.9">}}
{{% /notice %}}

All Event messages are timestamped both when transmitted (egress) and when received (ingress). These timestamps are measured relative to the local clock of the time-aware system.

The timestamp represents the time at which the message timestamp point crosses the reference plane. The reference plane marks the boundary between the time-aware system and the network medium. It provides a common reference for measuring transmission and reception times, independent of the internal implementation of the time-aware system.

For full-duplex Ethernet links, the message timestamp point is the beginning of the first symbol following the Start Frame Delimiter (SFD).

In practice, the timestamp may be measured at a different location within the system, called the timestamp measurement plane. The time difference between the timestamp measurement plane and the reference plane is accounted for by applying a latency correction. The egress and ingress measurement planes can have different offsets, so separate latency corrections are used.

The corrected timestamps are calculated as follows:

{{< math >}}
\text{egressTimestamp} =
\text{egressMeasuredTimestamp} + \text{egressLatency}
{{< /math >}}

{{< math >}}
\text{ingressTimestamp} =
\text{ingressMeasuredTimestamp} - \text{ingressLatency}
{{< /math >}}

{{< figure src="/images/gPTP-timestamp-reference-plane.drawio.svg" alt="Definition of message timestamp point, reference plane, timestamp measurement plane and latency constants" fig-num="1" title="Definition of message timestamp point, reference plane, timestamp measurement plane and latency constants" id="fig-gptp-timestamp-reference-plane">}}

These corrections ensure that the timestamps represent the time at which the message timestamp point crossed the reference plane, rather than the time at which it was detected at the timestamp measurement plane.

The timestamp measurement plane is located below MAC operations such as retransmission and queuing. This prevents variations introduced by these operations from affecting the timestamps used by gPTP.

## Common Header
{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="10.5.2.1">}}  
{{% /notice %}}

All gPTP messages have a common header which is described in detail in the [Common Header](00_common-header.en.md) section.

## Announce Messages

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="10.4.2">}}  
{{< global_reference ref="IEEE8021AS" clause="10.5.3">}}
{{% /notice %}}

The Announce message is a general message used to distribute information about the transmitting time-aware system and the Grandmaster.

This information includes the clock properties used by the Best Time Transmitter Clock Algorithm (BTCA). Receiving systems use the advertised information to determine which device should provide the reference time for the gPTP domain.

Announce messages are therefore important for Grandmaster election, but their transmission time is not relevant to the timing calculations. They are not timestamped.

The details for the BTCA are described here: [Best Time Transmitter Clock Algorithm](../00_btca.en.md). A detailed description of the fields of the Announce Message can be found in the [Announce Message](01_announce-message.en.md) section.

## Signaling Messages

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="10.4.2">}}  
{{< global_reference ref="IEEE8021AS" clause="10.5.4">}}  
{{< global_reference ref="IEEE8021AS" clause="10.5.4.3">}}
{{% /notice %}}

Signaling messages are general messages used to exchange requests and control information between neighboring time-aware systems.

They carry information in the form of Type-Length-Value (TLV) structures. IEEE 802.1AS defines a Message Interval Request TLV that allows a system to request changes to the intervals at which its neighbor transmits certain messages.

For example, a system can request a different interval for:

- Sync messages
- Pdelay_Req messages
- Announce messages

The Signaling message itself is not timestamped. Its purpose is to communicate a request, not to provide a timing event used in the synchronization calculations.

## Sync and Follow_Up Messages

### Sync

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.3.2.1">}}  
{{< global_reference ref="IEEE8021AS" clause="11.4.3">}}
{{% /notice %}}

The Sync message is an event message used to distribute synchronization events from the Grandmaster through the network.

It is timestamped when transmitted and received by time-aware systems. These timestamps allow each system to determine when the synchronization event crossed its port.

However, the Sync message does not itself carry the precise timestamp of its transmission by the Grandmaster. Instead, this information is provided in a separate Follow_Up message.

### Follow_Up

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.4">}}
{{% /notice %}}

The Follow_Up message is a general message and is not timestamped. It contains the `preciseOriginTimestamp`, which represents the time at which the associated Sync message was transmitted by the Grandmaster.

Separating the event from the information describing its precise origin allows the Grandmaster to transmit the Sync message first and provide its precise egress timestamp afterwards.

This is known as a two-step synchronization mechanism.

As the Sync message travels through the network, time-aware Bridges account for the time spent forwarding it. This residence time is included in the correction information associated with the synchronization event.

The receiving system combines the precise origin timestamp, the correction information, and its local measurements to determine the synchronized time.

## Peer Delay Messages

While Sync and Follow_Up messages distribute time through the network, the peer delay mechanism measures the propagation delay of each individual link.

This measurement uses three message types:

- Pdelay_Req
- Pdelay_Resp
- Pdelay_Resp_Follow_Up

Unlike the synchronization messages, the peer delay exchange is performed independently between the two time-aware systems connected by a link.

### Pdelay_Req

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.3.2.1">}}  
{{< global_reference ref="IEEE8021AS" clause="11.4.5">}}
{{% /notice %}}

The system initiating the measurement transmits a Pdelay_Req message.

Pdelay_Req is an event message. The transmitting system records the egress timestamp, while the receiving system records the ingress timestamp.

These timestamps represent the transmission and reception of the request at the two ends of the link.

### Pdelay_Resp

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.3.2.1">}}  
{{< global_reference ref="IEEE8021AS" clause="11.4.6">}}
{{% /notice %}}

After receiving the Pdelay_Req, the neighboring system responds with a Pdelay_Resp message.

Pdelay_Resp is also an event message. The responding system records its egress timestamp, and the requesting system records the ingress timestamp when the response arrives.

The Pdelay_Resp message also contains the timestamp at which the associated Pdelay_Req was received by the responding system. This is the request's ingress timestamp.

### Pdelay_Resp_Follow_Up

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.7">}}
{{% /notice %}}

The Pdelay_Resp_Follow_Up message provides the precise egress timestamp of the associated Pdelay_Resp message.

Like Follow_Up, Pdelay_Resp_Follow_Up is a general message. It is not timestamped itself; instead, it carries the timestamp captured for the preceding event message.

This allows the requesting system to obtain all four timestamps required for the peer delay calculation.
