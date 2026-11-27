---
title: "Sync Message"
date: 2026-11-25
weight: 5
---

{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.3">}}
{{% /notice %}}

The Sync message is an event message transmitted by the Grandmaster (GM) to its time-aware neighbors to distribute timing information throughout the gPTP domain. It is [timestamped](_index.en.md#timestamping-event-messages) when transmitted and received by time-aware systems. In the mandatory two-step synchronization mechanism, each `Sync` message is followed by a corresponding [Follow_Up](05_follow-up-message.en.md) message containing the precise transmission timestamp of the `Sync` message. The Ethernet Frame is based on the [Media-dependent Common Header](03_media-dependent-common-header.md) with some fields set to `Sync` specific values. These fields are highlighted in yellow in [Fig. 5](#fig-sync-message).

{{< frame-visualizer
    data="protocols/8021as/sync-message"
    fig-num="5"
    title="Sync Message"
    clickable="true"
    id="fig-sync-message"
    highlight_fields="messageType, messageLength, flags, control, logMessageInterval"
>}}

## messageType
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.1">}}
{{% /notice %}}

Set to `0x0`, identifying the message as a Sync message. See [Media-dependent Common Header :: messageType](03_media-dependent-common-header.md#messagetype) for an overview of the media-dependent message types and their corresponding values.

[Show Frame](#fig-sync-message)

## messageLength
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.2">}}
{{% /notice %}}

The Sync message has a length of 44 bytes (`0x002C`), including the gPTP header and the Sync message body.

[Show Frame](#fig-sync-message)

## flags
{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.3">}}
{{% /notice %}}

The flags field is set to `0x0208`, indicating that the `twoStepFlag` is `TRUE`. This means that the precise transmission timestamp of the Sync message is provided in a separate [Follow_Up](05_follow-up-message.en.md) message.

[Show Frame](#fig-sync-message)

## control
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.7">}}, Table 11-7
{{% /notice %}}

The control field is set to `0x00`. See [Media-dependent Common Header :: control](03_media-dependent-common-header.md#control) for the message-specific values.

[Show Frame](#fig-sync-message)

## logMessageInterval
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.8">}}  
{{% /notice %}}

The field contains the value of `currentLogSyncInterval` for the transmitting port. For Milan-AVB devices, this value is `0xFD` (`-3`), corresponding to a mean interval of `125 ms` between successive Sync messages.

For details on how the interval is encoded in this field, see [Media-dependent Common Header :: logMessageInterval](03_media-dependent-common-header.md#logmessageinterval).

[Show Frame](#fig-sync-message)
