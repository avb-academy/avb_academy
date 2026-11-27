---
title: "Pdelay_Resp Message"
date: 2026-11-26
weight: 8
---

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.6">}}
{{% /notice %}}

TODO: Link to the other messages

The `Pdelay_Resp` message is an event message transmitted by a time-aware system in response to a received [Pdelay_Req](06_pdelay-req-message.en.md) message. It carries the {{< tooltip "ingress">}} timestamp of the associated `Pdelay_Req` message, allowing the requesting system to determine when the request arrived at its peer. Together with the locally recorded timestamps and the timestamp conveyed in the corresponding `Pdelay_Resp_Follow_Up` message, this information is used to calculate the mean [propagation delay](../01_propagation-delay-measurement.en.md). The Ethernet Frame is based on the [Media-dependent Common Header](03_media-dependent-common-header.md) with some fields set to `Pdelay_Resp` specific values. These fields are highlighted in yellow in [Fig. 8](#fig-pdelay-resp-message).

{{< frame-visualizer
    data="protocols/8021as/pdelay-resp-message"
    fig-num="8"
    title="Pdelay_Resp Message"
    clickable="true"
    id="fig-pdelay-resp-message"
    highlight_fields="messageType, messageLength, flags, correctionField, sequenceId, control, logMessageInterval"
>}}

## messageType
{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.1">}}
{{% /notice %}}

Set to `0x3`, identifying the message as a `Pdelay_Resp` event message. See [Media-dependent Common Header :: messageType](03_media-dependent-common-header.md#messagetype) for an overview of the media-dependent message types and their corresponding values.

[Show Frame](#fig-pdelay-resp-message)

## messageLength
{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.2">}}
{{% /notice %}}

Set to 54 bytes (`0x0036`), representing the total length of the PTP message, including the gPTP header and the `Pdelay_Req` message body.

[Show Frame](#fig-pdelay-resp-message)

## flags
{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.3">}}
{{% /notice %}}

Set to `0x0208`. This indicates that the `twoStepFlag` is `TRUE`. Which means that the precise transmission timestamp of the `Pdelay_Resp` message is provided in a separate `Follow_Up` message.

[Show Frame](#fig-pdelay-resp-message)

## correctionField

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.4" >}}  
{{< global_reference ref="IEEE1588" clause="11.2.16.2" >}}
{{% /notice %}}

Contains the fractional nanosecond portion of the {{< tooltip "ingress">}} timestamp of the associated [Pdelay_Req message](06_pdelay-req-message.en.md).

The remaining seconds and nanoseconds of the [hardware timestamp](_index.en.md#timestamping-event-messages) are stored in the [requestReceiptTimestamp](#requestreceipttimestamp) field of this frame.

[Show Frame](#fig-pdelay-resp-message)

## sequenceId
{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.6">}}
{{< global_reference ref="IEEE8021AS" clause="11.2.16.2.1">}}
{{% /notice %}}

`Pdelay_Resp` messages use the same `sequenceId` as their corresponding [Pdelay_Req](06_pdelay-req-message.en.md) message. When the maximum value of `0xFFFF` is reached, the `sequenceId` rolls over to `0x0000`.


[Show Frame](#fig-pdelay-resp-message)

## control
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.7">}}, Table 11-7
{{% /notice %}}

Set to `0x05`, identifying the message as a `Pdelay_Resp` message. See [Media-dependent Common Header :: control](03_media-dependent-common-header.md#control) for an overview of the media-dependent message types and their corresponding values.

[Show Frame](#fig-pdelay-resp-message)

## logMessageInterval

{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.8">}}
{{% /notice %}}

Set to the reserved value of `0x7F` and is ignored on reception. See [Media-dependent Common Header :: logMessageInterval](03_media-dependent-common-header.md#logmessageinterval) for an explanation of how the interval is encoded.

[Show Frame](#fig-pdelay-resp-message)

## requestReceiptTimestamp

{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.6.2.1">}}  
{{< global_reference ref="IEEE8021AS" clause="11.2.16.2">}}
{{% /notice %}}

Contains the seconds and nanoseconds portion of the {{< tooltip "ingress">}} timestamp of the associated [Pdelay_Req message](06_pdelay-req-message.en.md). Any fractional nanosecond portion is truncated and stored in the [correctionField](#correctionfield).

The receiving time-aware system captures the arrival time of the `Pdelay_Req` message using [hardware timestamping](_index.en.md#timestamping-event-messages).

[Show Frame](#fig-pdelay-resp-message)

## requestingPortIdentity
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.6.2.2">}}  
{{% /notice %}}

Identifies the port that sent the associated [Pdelay_Req message](06_pdelay-req-message.en.md). The value is copied from the [sourcePortIdentity](00_media-independent-common-header.en.md#sourceportidentity) field of that message.

[Show Frame](#fig-pdelay-resp-message)