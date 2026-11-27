---
title: "Pdelay_Req Message"
date: 2026-11-26
weight: 7
---

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.5">}}
{{% /notice %}}

TODO: Link to the other messages

The `Pdelay_Req` message is an event message transmitted by a time-aware system to its peer to initiate a [Propagation Delay Measurement](../01_propagation-delay-measurement.en.md) of the point-to-point link between them. The transmitting and receiving systems record the {{< tooltip "egress">}} and {{< tooltip "ingress">}} timestamps locally. These timestamps are then used together with the timestamps conveyed in the corresponding [Pdelay_Resp](07_pdelay-resp-messagen.en.md) and `Pdelay_Resp_Follow_Up` messages to calculate the mean propagation delay. The Ethernet Frame is based on the [Media-dependent Common Header](03_media-dependent-common-header.md) with some fields set to `Pdelay_Req` specific values. These fields are highlighted in yellow in [Fig. 7](#fig-pdelay-req-message).

{{< frame-visualizer
    data="protocols/8021as/pdelay-req-message"
    fig-num="7"
    title="Pdelay_Req Message"
    clickable="true"
    id="fig-pdelay-req-message"
    highlight_fields="messageType, messageLength, flags, correctionField, sequenceId, control, logMessageInterval"
>}}

## messageType
{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.1">}}
{{% /notice %}}

Set to `0x2`, identifying the message as a `Pdelay_Req` event message. See [Media-dependent Common Header :: messageType](03_media-dependent-common-header.md#messagetype) for an overview of the media-dependent message types and their corresponding values.

[Show Frame](#fig-pdelay-req-message)

## messageLength
{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.2">}}
{{% /notice %}}

Set to 54 bytes (`0x0036`), representing the total length of the PTP message, including the gPTP header and the `Pdelay_Req` message body.

[Show Frame](#fig-pdelay-req-message)

## flags
{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.3">}}
{{% /notice %}}

Set to `0x0008`. This sets the `ptpTimescale` flag to `TRUE`, indicating that the message uses the PTP timescale. All other flags are set to `FALSE`, as they are either not defined for `Pdelay_Req` messages or are not applicable. See [Media-dependent Common Header :: flags](03_media-dependent-common-header.md#flags) and [Media-independent Common Header :: flags](00_media-independent-common-header.en.md#flags) for the details.

[Show Frame](#fig-pdelay-req-message)

## correctionField

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.4" >}}  
{{< global_reference ref="IEEE1588" clause="11.4.3" >}}
{{% /notice %}}

The correctionField of a Pdelay_Req message is set to zero (`0x0000000000000000`).

[Show Frame](#fig-pdelay-req-message)

## sequenceId
{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.6">}}
{{< global_reference ref="IEEE8021AS" clause="11.3.8">}}
{{% /notice %}}

Each transmitting port maintains a separate sequence number for `Pdelay_Req` messages. The `sequenceId` is incremented by one for each subsequent message of the same type transmitted by that port.

The sequence number rolls over to `0x0000` when the 16-bit value reaches its maximum of `0xFFFF`.

[Show Frame](#fig-pdelay-req-message)

## control
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.7">}}, Table 11-7
{{% /notice %}}

Set to `0x05`, identifying the message as a `Pdelay_Req` message. See [Media-dependent Common Header :: control](03_media-dependent-common-header.md#control) for an overview of the media-dependent message types and their corresponding values.

[Show Frame](#fig-pdelay-req-message)

## logMessageInterval

{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.8">}}
{{% /notice %}}

Set to the value of the `currentLogPdelayReqInterval` attribute of the transmitting port. For Milan-AVB devices, this value is `0x00`, corresponding to an interval of 1 second. See [Media-dependent Common Header :: logMessageInterval](03_media-dependent-common-header.md#logmessageinterval) for an explanation of how the interval is encoded.

[Show Frame](#fig-pdelay-req-message)
