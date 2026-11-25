---
title: "Signaling Message"
date: 2026-11-23
weight: 3
---

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="10.4.2">}}  
{{< global_reference ref="IEEE8021AS" clause="10.5.4">}}  
{{< global_reference ref="IEEE8021AS" clause="10.5.4.3">}}
{{% /notice %}}

TODO: Add Pdelay References

The media-independent Signaling Message carries a Message Interval Request {{< tooltip "TLV">}}. It allows a time-aware system to request changes to the transmission intervals of specific gPTP messages sent by the port at the other end of the link.

The requested intervals apply to Sync, Pdelay_Req, and Announce messages. The receiving port uses the request to adjust its transmission behavior accordingly.

The Signaling Message is a General message and is therefore not timestamped. The frame format is shown in [Fig. 3](#fig-signaling-message).

{{< frame-visualizer
    data="protocols/8021as/signaling-message"
    fig-num="3"
    title="Signaling Message"
    clickable="true"
    id="fig-signaling-message"
>}}

## Media-independent Common Header

For brevity, the common header is described in the [Common Header](00_media-independent-common-header.en.md) section.

Please note that the control field is set to `0x5`.

[Show Frame](#fig-signaling-message)

## targetPortIdentity
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.4.2.1">}}
{{< global_reference ref="IEEE1588" clause="7.5.2">}}  
{{< global_reference ref="IEEE1588" clause="13.12.1">}}  
{{% /notice %}}

The targetPortIdentity consists of two subfields:

- [clockIdentity](../99_time-aware-system-attributes.en.md#clockidentity): Identifies the time-aware system.
- portNumber: Identifies a port within that system. Port numbering starts at 1.

For the media-independent Signaling Message carrying a Message Interval Request {{< tooltip "TLV">}}, this field is fixed to `0xFFFFFFFFFFFFFFFFFFFF`. Both subfields are set to all ones, which specifies a special destination that addresses all ports of the receiving time-aware system.

[Show Frame](#fig-signaling-message)

## messageIntervalRequestTLV
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.4.2.2">}}  
{{< global_reference ref="IEEE8021AS" clause="10.5.4.3">}}  
{{< global_reference ref="IEEE1588" clause="14.3">}}
{{% /notice %}}

The Message Interval Request {{< tooltip "TLV">}} allows a time-aware system to request changes to the transmission intervals of three types of gPTP messages sent by the port at the other end of the link:

- `Pdelay_Req` messages, used for link delay measurement as described in [Propagation Delay Measurement](../01_propagation-delay-measurement.en.md).
- Sync messages, used to distribute synchronized time. TODO: provide reference.
- [Announce messages](01_announce-message.en.md), used to advertise Grandmaster information and support the Grandmaster election process.

The requested intervals are specified separately in the [linkDelayInterval](#linkdelayinterval), [timeSyncInterval](#timesyncinterval), and [announceInterval](#announceinterval) fields, respectively.

The TLV subfields are described in the following sections.

[Show Frame](#fig-signaling-message)

### tlvType
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.4.3.2">}}  
{{< global_reference ref="IEEE1588" clause="14.3.2.1">}}  
{{% /notice %}}

Identifies the {{< tooltip "TLV">}} as an *organization extension TLV*. The value is fixed to `0x0003` (`ORGANIZATION_EXTENSION`).

[Show Frame](#fig-signaling-message)

### lengthField
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.4.3.3">}}  
{{% /notice %}}

Specifies the length of the {{< tooltip "TLV">}} value in octets, excluding the `tlvType` and `lengthField` fields. The value is fixed to `12` (`0x000C`).

[Show Frame](#fig-signaling-message)

### organizationId
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.4.3.4">}}  
{{% /notice %}}

Identifies the organization defining the TLV. The value is fixed to `00-80-C2`, the IEEE 802 {{< tooltip "OUI">}}.

[Show Frame](#fig-signaling-message)

### organizationSubType
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.4.3.5">}}  
{{< global_reference ref="IEEE1588" clause="14.3.2.4">}}  
{{% /notice %}}

Identifies the specific organization-defined {{< tooltip "TLV">}} format. The value is defined by the 802.1AS specification and fixed to `0x000002`.

[Show Frame](#fig-signaling-message)

### linkDelayInterval
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.4.3.6">}}  
{{< global_reference ref="IEEE8021AS" clause="11.5.2.2">}}
{{% /notice %}}

Specifies the desired mean time interval between successive `Pdelay_Req` messages sent by the port at the other end of the link.

The interval is represented by a signed integer. This value is used as the exponent of 2 to calculate the interval in seconds:

{{< math >}}
\text{Interval in seconds} = 2^{\text{linkDelayInterval}}
{{< /math >}}

For an interval of 1 second, this gives:

{{< math >}}
1s = 2^0
{{< /math >}}

Therefore, a `linkDelayInterval` value of `0` represents an interval of 1 second, which is encoded as `0x00` in the {{< tooltip "TLV">}}.

For an interval of 0.5 seconds, this gives:

{{< math >}}
0.5s = 2^{-1}
{{< /math >}}

Therefore, a `linkDelayInterval` value of `-1` represents an interval of 0.5 seconds, which is encoded as `0xFF` in the TLV.

Three values have special meanings:

| Decimal value | Hexadecimal value | Meaning |
|---:|---:|---|
| `127` | `0x7F` | Requests the receiving port to stop sending `Pdelay_Req` messages. |
| `126` | `0x7E` | Requests the receiving port to restore its initial transmission interval. |
| `-128` | `0x80` | Requests no change to the current transmission interval. |

A receiving port ignores requests for interval values it does not support.

[Show Frame](#fig-signaling-message)

### timeSyncInterval
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.4.3.7">}}  
{{< global_reference ref="IEEE8021AS" clause="10.6.2.3">}}  
{{< global_reference ref="IEEE8021AS" clause="11.5.2.3">}}  
{{% /notice %}}

Specifies the desired mean time interval between successive Sync messages sent by the port at the other end of the link.

The interval is represented by a signed integer. This value is used as the exponent of 2 to calculate the interval in seconds:

{{< math >}}
\text{Interval in seconds} = 2^{\text{timeSyncInterval}}
{{< /math >}}

For the default interval of 125 ms, this gives:

{{< math >}}
0.125s = 2^{-3}
{{< /math >}}

Therefore, a `timeSyncInterval` value of `-3` represents an interval of 125 ms, which is encoded as `0xFD` in the {{< tooltip "TLV">}}.

Three values have special meanings:

| Decimal value | Hexadecimal value | Meaning |
|---:|---:|---|
| `127` | `0x7F` | Requests the receiving port to stop sending Sync messages. |
| `126` | `0x7E` | Requests the receiving port to restore its initial transmission interval. |
| `-128` | `0x80` | Requests no change to the current transmission interval. |

A receiving port ignores requests for interval values it does not support.

[Show Frame](#fig-signaling-message)

### announceInterval
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.4.3.8">}}  
{{< global_reference ref="IEEE8021AS" clause="10.6.2.2">}}  
{{< global_reference ref="MILANSpec1v2" clause="4.2.6.2.2">}}
{{% /notice %}}

Specifies the desired mean time interval between successive [Announce](01_announce-message.en.md) messages sent by the port at the other end of the link.

The interval is represented by a signed integer. This value is used as the exponent of 2 to calculate the interval in seconds:

{{< math >}}
\text{Interval in seconds} = 2^{\text{announceInterval}}
{{< /math >}}

For the default interval of 1 second, this gives:

{{< math >}}
1 = 2^0
{{< /math >}}

Therefore, an `announceInterval` value of `0` represents an interval of 1 second, which is encoded as `0x00` in the TLV.

Three values have special meanings:

| Decimal value | Hexadecimal value | Meaning |
|---:|---:|---|
| `127` | `0x7F` | Requests the receiving port to stop sending Announce messages. |
| `126` | `0x7E` | Requests the receiving port to restore its initial transmission interval. |
| `-128` | `0x80` | Requests no change to the current transmission interval. |

A receiving port ignores requests for interval values it does not support.

For Milan-AVB, the nominal Announce transmission interval is 1 second, with a permitted tolerance of -10% to +50%. This means that the actual interval between successive Announce messages may range from 900 ms to 1500 ms.

[Show Frame](#fig-signaling-message)

### flags
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.4.3.9">}}
{{% /notice %}}

The flags field contains two control bits that indicate which peer delay measurement results the receiving port is requested to calculate:

| Bit | Name | Meaning |
|---|---|---|
| 1 | computeNeighborRateRatio | Requests the receiving port to calculate the [Neighbor Rate Ratio](../02_neighbor-rate-ratio-measurement.en.md). |
| 2 | computeNeighborPropDelay | Requests the receiving port to calculate the [Neighbor Propagation Delay](../01_propagation-delay-measurement.en.md). |

All other bits are reserved and set to `0`. They are ignored by the receiver.

[Show Frame](#fig-signaling-message)
