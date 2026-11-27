---
title: "Media-dependent Common Header"
date: 2026-11-25
weight: 4
---


{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2">}}
{{% /notice %}}

This section describes the Ethernet-specific, media-dependent common header for full-duplex, point-to-point links. It complements the [Media-independent Common Header](00_media-independent-common-header.en.md), which defines the fields shared by all gPTP messages.

As shown in [Fig. 4](#fig-media-dependent-common-header), the overall field layout is identical. Fields whose definitions or values differ are highlighted in yellow and described in detail below. Fields that remain unchanged are referenced in the corresponding descriptions of the media-independent common header.

The media-dependent message formats and procedures described in this chapter are based on full-duplex, point-to-point Ethernet links.

{{< frame-visualizer
    data="protocols/8021as/media-independent-common-header"
    fig-num="4"
    title="Media-dependent common header"
    clickable="true"
    id="fig-media-dependent-common-header"
    highlight_fields="messageType,messageLength,flags,correctionField,sequenceId,control,logMessageInterval"
>}}

## transportSpecific

See [Media-independent Common Header :: transportSpecific](00_common-header.en.md#transportspecific)

[Show Frame](#fig-media-dependent-common-header)

## messageType
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.1">}}
{{% /notice %}}

TODO: Link message pages

The media-dependent message types are used for [Synchronsiation]() and [Propagation Delay Measurement](../01_propagation-delay-measurement.en.md). The corresponding `messageType` values are listed in the following table.

| Message type                                  | Message class | Value |
|-                                              |-              |-      |
| [Sync](04_sync-message.en.md)                 | Event         | 0x0   |
| [Pdelay_Req](06_pdelay-req-message.en.md)     | Event         | 0x2   |
| [Pdelay_Resp](07_pdelay-resp-messagen.en.md)  | Event         | 0x3   |
| [Follow_Up](05_follow-up-message.en.md)       | General       | 0x8   |
| Pdelay_Resp_Follow_Up                         | General       | 0xA   |

[Show Frame](#fig-media-dependent-common-header)

## versionPTP

See [Media-independent Common Header :: versionPTP](00_media-independent-common-header.en.md#versionptp)

[Show Frame](#fig-media-dependent-common-header)

## messageLength
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.2">}}
{{% /notice %}}

Specifies the total length of the gPTP message in bytes. The count starts with the first byte of the PTP header and includes all fields up to and including the last byte of the message. If the message contains one or more {{< tooltip "TLV">}} structures, their bytes are included in the count.

The Ethernet header and Frame Check Sequence (FCS) are not included in this length.

[Show Frame](#fig-media-dependent-common-header)

## flags

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.3">}}  
{{< global_reference ref="IEEE8021AS" clause="10.5.2.2.6">}}
{{% /notice %}}

The flags field is set to `0x0208` for `Sync` and [Pdelay_Resp](07_pdelay-resp-messagen.en.md) messages. This sets the `twoStepFlag` to `TRUE`, indicating that gPTP always uses the two-step process for synchronization and [Propagation Delay Measurement](../01_propagation-delay-measurement.en.md). In this process, a separate `Follow_Up` message carries the precise transmission timestamp of the preceding `Sync` or `Pdelay_Resp` message. The receiving device ignores this flag.

| Bit | Message Type | Name | Value |
|---|---|---|---|
| 1 | Sync, Pdelay_Resp | twoStep | TRUE |
| 3 | All               | ptpTimescale  | Always set to 1. Reserved for future use and ignored by receiving devices. |

[Show Frame](#fig-media-dependent-common-header)

## correctionField

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.4">}}  
{{< global_reference ref="IEEE8021AS" clause="10.2.8">}}
{{% /notice %}}

The `correctionField` carries timing corrections associated with a gPTP message. Its value is expressed in nanoseconds and scaled by {{< imath >}} 2^{16} {{< /imath >}}, allowing fractional nanoseconds to be represented.

For example, a correction of 2.5 ns is encoded as `0x0000000000028000`.

The corrections included in this field depend on the message type, as described in the following table:

TODO: Link to message details.

| Message Type | Corrections |
|---|---|
| [Follow_Up](05_follow-up-message.en.md) | Corrections for fractional nanoseconds, the difference between the `preciseOriginTimestamp` and the current synchronized time, and communication path asymmetry. |
| [Pdelay_Req](06_pdelay-req-message.en.md), [Pdelay_Resp](07_pdelay-resp-messagen.en.md), Pdelay_Resp_Follow_Up | Corrections for fractional nanoseconds. |

For peer delay measurement messages, the correction field accounts for fractional nanoseconds. As the peer delay mechanism calculates the mean propagation delay over a full-duplex, point-to-point link, asymmetry corrections are not required. The corrections for the two directions cancel each other in the mean propagation delay calculation.

A value of `0x7FFFFFFFFFFFFFFF` indicates that the correction is too large to be represented.

[Show Frame](#fig-media-dependent-common-header)

## sourcePortIdentity

See [Media-independent Common Header :: sourcePortIdentity](00_media-independent-common-header.en.md#sourceportidentity)

[Show Frame](#fig-media-dependent-common-header)

## sequenceId
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.6">}}  
{{< global_reference ref="IEEE8021AS" clause="11.3.8">}}
{{% /notice %}}

Each transmitting port maintains a separate sequence number for `Sync` and `Pdelay_Req` messages. The `sequenceId` is incremented by one for each subsequent message of the same type transmitted by that port.

`Follow_Up` messages use the same sequenceId as their corresponding `Sync` message. `Pdelay_Resp` and `Pdelay_Resp_Follow_Up` messages use the same sequenceId as their corresponding `Pdelay_Req` message.

When the maximum value of `0xFFFF` is reached, the sequenceId rolls over to `0x0000`.

[Show Frame](#fig-media-dependent-common-header)

## control
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.7">}}, Table 11-7
{{% /notice %}}

The field value depends on the message type. The media dependent message types are shown in the following table:

| Message Type | Value |
|-|-|
| Sync | 0x00|
| Follow_Up | 0x02 |
| Announce, Pdelay_Req, Pdelay_Resp, Pdelay_Resp_Follow_up | 0x05 |

[Show Frame](#fig-media-dependent-common-header)

## logMessageInterval
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.8">}}  
{{< global_reference ref="IEEE8021AS" clause="10.2.4.3">}}  
{{< global_reference ref="IEEE8021AS" clause="10.6.2.3">}}  
{{% /notice %}}

For `Sync`, `Follow_Up`, and `Pdelay_Req` messages, this field contains the value of the corresponding interval attribute (`currentLogSyncInterval` or `currentLogPdelayReqInterval`) for the transmitting port. It specifies the logarithm to base 2 of the mean time interval, in seconds, between successive messages of the same type.

For `Pdelay_Resp` and `Pdelay_Resp_Follow_Up` messages, the field is set to `0x7F` and ignored on reception.

To understand how the interval is encoded in this field, let us look at an interval of 1 second.

The interval in seconds is calculated by raising 2 to the power of the `logMessageInterval` value:

{{< math >}}
\text{Interval in seconds} = 2^{\text{logMessageInterval}}
{{< /math >}}

For an interval of 1 second, this gives:

{{< math >}}
1 = 2^0
{{< /math >}}

Therefore, the value of `logMessageInterval` is `0`, which is encoded as `0x00` in the message.

[Show Frame](#fig-media-dependent-common-header)
