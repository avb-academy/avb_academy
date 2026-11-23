---
title: "Message Types"
date: 2026-03-21
weight: 98
---

IEEE 802.1AS defines two message types that are exchanged between time-aware systems to establish and maintain synchronization. Although all these messages belong to the Precision Time Protocol (PTP), they serve different purposes and are not all treated in the same way.

One important distinction is whether a message is an event message or a general message. This distinction determines whether the protocol timestamps the message when it is transmitted and received.

## Event and General Messages

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.3.2">}}
{{% /notice %}}

IEEE 802.1AS divides PTP messages into two classes:

- Event messages: timestamped when they cross the reference plane of a time-aware system. Both {{< tooltip "ingress" >}} and {{< tooltip "egress" >}} timestamps are relevant to the protocol.
- General messages: not timestamped. They carry information associated with event messages or provide information and control functions that do not require timestamping.

This distinction is important because the accuracy of time synchronization and propagation delay measurement depends on knowing precisely when certain messages cross the network interface. Other messages only carry information derived from those measurements or provide information needed to operate the protocol.

The following table gives an overview of the message types defined by IEEE 802.1AS.

| Message Type          | Message Class     | Purpose   |
|---                    |---                |---        |
| Sync                  | Event             | Distributes synchronization events from the Grandmaster through the network. |
| Follow_Up             | General           | Carries the precise timestamp associated with the preceding Sync message. |
| Pdelay_Req            | Event             | Initiates a peer delay measurement on a link. |
| Pdelay_Resp           | Event             | Responds to a Pdelay_Req and provides the timestamp of its reception. |
| Pdelay_Resp_Follow_Up | General           | Provides the precise timestamp associated with the transmission of the Pdelay_Resp. |
| Announce              | General           | Advertises clock properties and information used by the {{< tooltip "BTCA" >}}. |
| Signaling             | General           | Exchanges requests and control information between neighboring time-aware systems. |

## Timestamping Event Messages

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="8.4.3">}}  
{{< global_reference ref="IEEE8021AS" clause="11.3.9">}}
{{% /notice %}}

An event message is timestamped at the point where it crosses the reference plane between the port of a time-aware system and the network medium.

For an outgoing message, this is the egress timestamp. For an incoming message, it is the ingress timestamp.

The timestamp point is precisely defined by the standard: it is the beginning of the first symbol following the Start Frame Delimiter (SFD).

This is important because timestamps taken at different points in the transmission path would include different amounts of delay. IEEE 802.1AS therefore defines the reference plane and requires the relevant ingress and egress latencies to be accounted for.

In practice, the timestamping mechanism needs to provide sufficiently accurate measurements at the MAC/PHY interface. The timestamps are based on the local clock of the time-aware system.

General messages do not require timestamping. Their transmission and reception times are not used directly in the synchronization or propagation delay calculations.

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
