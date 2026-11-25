---
title: "Media-independent Common Header"
date: 2026-11-23
weight: 1
---

{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.2">}}
{{% /notice %}}

This section describes the media-independent common header used by [Announce messages](01_announce-message.en.md) and [Signaling messages](01_announce-message.en.md). Since it is rather large, it is described separately. This increases readability in the other sections. Keep in mind that this is not a standalone frame but part of the [Announce](01_announce-message.en.md) and [Signaling](02_signaling-message.en.md) messages. The Frame is shown in [Fig.1](#fig-media-independent-common-header) and the fields of the frame are described in the following.

{{< frame-visualizer 
    data="protocols/8021as/media-independent-common-header" 
    fig-num="1"
    title="Media-independent common header"
    clickable="true"
    ref="fig-media-independent-common-header">}}

### transportSpecific

{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.2.2.1">}}
{{% /notice %}}

Value hardcoded to `0x1`.

[Show Frame](#fig-media-independent-common-header)

## messageType

{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.2.2.2">}}, Table 10-5  
{{< global_reference ref="IEEE8021AS" clause="11.4.2.1">}}, Table 11-3
{{% /notice %}}

The messageType field identifies the type of PTP message and determines how it is processed. Its most significant bit distinguishes between event messages (0) and general messages (1).

IEEE 802.1AS defines media-independent message types for Announce and Signaling messages, as well as media-dependent message types for the synchronization and peer delay measurement processes. The tables below list the message types used for full-duplex, point-to-point links. Message types for IEEE 802.11 ({{< global_reference ref="IEEE8021AS" clause="12.2">}}) and Ethernet passive optical network links ({{< global_reference ref="IEEE8021AS" clause="13.3">}}) are omitted for clarity.

| Message Type          | Message Class | Value |
|-                      |-              |-      |     
| Announce              | General       | 0xB   |
| Signaling             | General       | 0xC   |
|-                      |-              |-      |
| Sync                  | Event         | 0x0   |
| Pdelay_Req            | Event         | 0x2   |
| Pdelay_Resp           | Event         | 0x3   |
| Follow_Up             | General       | 0x8   |
| Pedlay_Resp_Follow_Up | General       | 0xA   |

[Show Frame](#fig-media-independent-common-header)

## versionPTP
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.2.2.3">}}
{{% /notice %}}

Indicates the version number of the IEEE 1588 standard used in the respective profile. Is hardcoded to `0x2`.

[Show Frame](#fig-media-independent-common-header)

## messageLength
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.2.2.4">}}
{{% /notice %}}

The total length of the PTP message in octets, starting with the first octet of the PTP header and including the last octet of the message. If the message contains TLVs, their octets are included in the length.

[Show Frame](#fig-media-independent-common-header)

## domainNumber
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.2.2.5">}}  
{{< global_reference ref="IEEE8021AS" clause="8.1">}}
{{% /notice %}}

Identifies the gPTP domain to which the message belongs. IEEE 802.1AS-2011 defines a single gPTP domain with the domain number set to `0x00`. Therefore, this field is fixed to `0x00` in this version of the specification.

[Show Frame](#fig-media-independent-common-header)

## flags
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.2.2.6">}}
{{% /notice %}}

The flags field contains information about the time and frequency traceability and the {{< tooltip "UTC">}} offset. The following table lists the defined flags. For message types where a flag is not defined, its value is set to 0. All reserved bits are set to 0.

| Bit       | Message Types | Name                  | Value                                                                                                                                                                 |
|-          |-              |-                      |-                                                                                                                                                                      |
| 0         | Announce      | leap61                | Indicates that the last minute of the current {{< tooltip "UTC">}} day will be one second longer than usual (61 seconds).                                             |
| 1         | Announce      | leap59                | Indicates that the last minute of the current {{< tooltip "UTC">}} day will be one second shorter than usual (59 seconds).                                            |
| 2         | Announce      | currentUtcOffsetValid | Indicates whether the announced difference between {{< tooltip "TAI">}} and {{< tooltip "UTC">}} is known to be correct.                                              |
| 3         | All           | ptpTimescale          | Always set to 1. Reserved for future use and ignored by receiving devices.                                                                                            |
| 4         | Announce      | timeTraceable         | Indicates whether the distributed time and the difference between {{< tooltip "TAI">}} and {{< tooltip "UTC">}} can both be traced back to a primary time reference.  |
| 5         | Announce      | frequencyTraceable    | Indicates whether the frequency used to maintain the distributed time can be traced back to a primary frequency reference.                                            |
| 6 to 15   | Reserved      | -                     | 0                                                                                                                                                                     |

[Show Frame](#fig-media-independent-common-header)

## correctionField
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.2.2.7">}}
{{% /notice %}}

Set to `0x0000000000000000` by the media-independent part of IEEE 802.1AS. The media-dependent specifications may define a different value for this field.

[Show Frame](#fig-media-independent-common-header)

## sourcePortIdentity
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.2.2.8">}}  
{{< global_reference ref="IEEE8021AS" clause="8.5.2.1">}}
{{% /notice %}}

Identifies the port that transmitted the PTP message. The sourcePortIdentity consists of two sub-fields:

- clockIdentity: Identifies the time-aware system, as described in the [ClockIdentity](../99_time-aware-system-attributes.en.md#clockidentity) section.
- portNumber: Identifies the transmitting port within the time-aware system. Port numbering starts at 1.

[Show Frame](#fig-media-independent-common-header)

## sequenceId
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.2.2.9">}}  
{{< global_reference ref="IEEE8021AS" clause="10.4.7">}}
{{% /notice %}}

Each port maintains a separate sequence number for Announce and Signaling messages. The sequenceId is incremented by one for each subsequent message of the same type transmitted by that port. When the maximum value of `0xFFFF` is reached, the sequenceId rolls over to `0x0000`.

[Show Frame](#fig-media-independent-common-header)

## control
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.2.2.10">}}  
{{< global_reference ref="IEEE8021AS" clause="11.4.2.7">}}, Table 11-7
{{% /notice %}}

The value of the control field depends on the message type, as specified in the following table. The value for Announce messages is defined by the media-independent part of IEEE 802.1AS. The values for all other messages are defined by the media-dependent part. For clarity, only the values for full-duplex, point-to-point links are shown here.

| Message Type | Value |
|-|-|
| Sync | 0x0|
| Follow_Up | 0x2 |
| Announce, Pdelay_Req, Pdelay_Resp, Pdelay_Resp_Follow_up | 0x5 |

[Show Frame](#fig-media-independent-common-header)

## logMessageInterval
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="10.5.2.2.11">}}  
{{< global_reference ref="IEEE8021AS" clause="10.3.9.4">}}  
{{< global_reference ref="MILANSpec1v2" clause="4.2.6.2.2" >}}  
{{% /notice %}}

For an [Announce Message](01_announce-message.en.md), this field contains the value of `currentLogAnnounceInterval` for the port transmitting the message. It specifies the logarithm to base 2 of the mean time interval, in seconds, between successive Announce messages. For a [Signaling Message](02_signaling-message.en.md), the field is set to `0x7F` and ignored on reception.

The value `127` is supported by every port and disables Announce message transmission on that port. Other values may be supported, except for the reserved values `-128` to `-125` and `124` to `126`. A port ignores requests for values it does not support. The initial and current Announce intervals are attributes maintained separately for each port.

The default Announce transmission interval is 1 second. The Milan-AVB specification allows a tolerance of -10% to +50% around this nominal interval, resulting in an allowed transmission interval between 900 ms and 1500 ms.

To understand how the interval is encoded in this field, let us look at the default interval of 1 second.

The interval in seconds is calculated by raising 2 to the power of the `logMessageInterval` value:

{{< math >}}
\text{Interval in seconds} = 2^{\text{logMessageInterval}}
{{< /math >}}

For an interval of 1 second, this gives:

{{< math >}}
1 = 2^0
{{< /math >}}

Therefore, the value of `logMessageInterval` is `0`, which is encoded as `0x00` in the message.

[Show Frame](#fig-media-independent-common-header)