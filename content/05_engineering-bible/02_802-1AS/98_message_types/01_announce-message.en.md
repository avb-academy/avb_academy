---
title: "Announce Message"
date: 2026-11-23
weight: 2
---

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="10.4.2">}}  
{{< global_reference ref="IEEE8021AS" clause="10.5.3">}}
{{% /notice %}}

The Announce message is a general message used to distribute information about the transmitting time-aware system and the Grandmaster. It is media-independent.

This information includes the clock properties used by the [Best Time Transmitter Clock Algorithm](../00_btca.en.md). Receiving systems use the advertised information to determine which device should provide the reference time for the gPTP domain as the Grandmaster.  
Announce messages are therefore important for Grandmaster election, but their transmission time is not relevant to the timing calculations. They are not timestamped.

The Ethernet Frame depicted in [Fig. 2](#fig-announce-message) shows the fields of the Announce Message.

{{< frame-visualizer
    data="protocols/8021as/announce-message"
    fig-num="2"
    title="Announce Message"
    clickable="true"
    id="fig-announce-message"
>}}

## Media-independent Common Header
For brevity, the common header is described in the [Common Header](00_media-independent-common-header.en.md) section.

Please note that the control field is set to `0x5`.

[Show Frame](#fig-announce-message)

## currentUtcOffset
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.3.2.1">}}  
{{< global_reference ref="IEEE8021AS" clause="10.3.8.9">}}
{{% /notice %}}

Specifies the difference between International Atomic Time (TAI) and Coordinated Universal Time (UTC), expressed in seconds. The value is calculated as TAI minus UTC and is relative to the current {{< tooltip "GM">}} time.

The validity of this value is indicated by the `currentUtcOffsetValid` flag in the [Common Header](00_common-header.en.md#flags).

[Show Frame](#fig-announce-message)

## grandmasterPriority1
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.3.2.2">}}  
{{< global_reference ref="IEEE8021AS" clause="10.3.5">}}  
{{% /notice %}}

During the Grandmaster election process (see [Best Time Transmitter Clock Algorithm](../00_btca.en.md)), each Grandmaster-capable device advertises its own [priority1](../99_time-aware-system-attributes.en.md#priority1) value. Once a Grandmaster has been selected, the Announce messages contain the `priority1` value of the elected grandmaster.

[Show Frame](#fig-announce-message)

## grandmasterClockQuality
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.3.2.3">}}  
{{< global_reference ref="IEEE8021AS" clause="10.3.5">}}  
{{% /notice %}}

Contains the `clockQuality` parameter of the Grandmaster. It consists of the [clockClass](../99_time-aware-system-attributes.en.md#clockclass), [clockAccuracy](../99_time-aware-system-attributes.en.md#clockaccuracy), and [offsetScaledLogVariance](../99_time-aware-system-attributes.en.md#offsetscaledlogvariance) parameters.

During the Grandmaster election process (see [Best Time Transmitter Clock Algorithm](../00_btca.en.md)), each Grandmaster-capable device advertises its own `clockQuality`. Once a Grandmaster has been selected, the Announce messages contain the `clockQuality` of the elected Grandmaster.

For example, a Grandmaster with the following clock quality advertises these values in its Announce messages:

| Parameter | Value | Description |
|-|-|-|
| clockClass | 0xF8 | Free-running clock that is not related to any primary reference. |
| clockAccuracy | 0x21 | Accuracy within 100 ns. |
| offsetScaledLogVariance | 0x436A | Variance value reported by the clock. |

This results in the field value of `0xF821436A`.

[Show Frame](#fig-announce-message)

## grandmasterPriority2
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.3.2.4">}}  
{{% /notice %}}

During the Grandmaster election process (see [Best Time Transmitter Clock Algorithm](../00_btca.en.md)), each Grandmaster-capable device advertises its own [priority2](../99_time-aware-system-attributes.en.md#priority2) value. Once a Grandmaster has been selected, the Announce messages contain the `priority2` value of the elected Grandmaster.

[Show Frame](#fig-announce-message)

## grandmasterIdentity
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.3.2.5">}}
{{% /notice %}}

Contains the [clockIdentity](../99_time-aware-system-attributes.en.md#clockidentity) of the Grandmaster. During the Grandmaster election process (see [Best Time Transmitter Clock Algorithm](../00_btca.en.md)), each Grandmaster-capable device advertises its own `clockIdentity`. Once a Grandmaster has been selected, the Announce messages contain the `clockIdentity` of the elected Grandmaster.

[Show Frame](#fig-announce-message)

## stepsRemoved
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.3.2.6">}}  
{{< global_reference ref="IEEE8021AS" clause="10.3.8.3">}}
{{% /notice %}}

Indicates how many time-aware systems are between the Grandmaster and the system transmitting the Announce message. The Grandmaster starts with a value of `0`. Each time-aware system increments the value by one before forwarding the Announce message.

[Show Frame](#fig-announce-message)

## timeSource
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.3.2.7">}}
{{% /notice %}}

Contains the value of the [timeSource](../99_time-aware-system-attributes.en.md#timesource). During the Grandmaster election process (see [Best Time Transmitter Clock Algorithm](../00_btca.en.md)), each Grandmaster-capable device advertises its own `timeSource`. Once a Grandmaster has been selected, the Announce messages contain the `timeSource` of the elected Grandmaster.

The `timeSource` is informational only and is not used in the Grandmaster election.

[Show Frame](#fig-announce-message)

## pathTraceTLV
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.3.2.8">}}  
{{< global_reference ref="IEEE8021AS" clause="10.5.3.3">}}  
{{< global_reference ref="IEEE1588" clause="16.2">}}, Table 34
{{% /notice %}}

The Path Trace {{< tooltip "TLV">}} contains a list of [clockIdentity](../99_time-aware-system-attributes.en.md#clockidentity) values representing the time-aware systems along the synchronization path, starting with the Grandmaster. Each time-aware system appends its own `clockIdentity` before transmitting its Announce messages.

The `pathSequence` field contains one 64-bit `clockIdentity` per entry. Each additional time-aware system along the synchronization path adds one entry to the list.

The list allows receiving systems to detect loops. If a system finds its own `clockIdentity` already present in the received list, it discards the Announce message.

[Show Frame](#fig-announce-message)
