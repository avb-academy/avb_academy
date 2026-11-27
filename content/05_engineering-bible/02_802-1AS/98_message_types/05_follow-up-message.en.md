---
title: "Follow Up Message"
date: 2026-11-26
weight: 6
---

{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.4">}}
{{% /notice %}}

The `Follow_Up` message complements the [Sync message](04_sync-message.en.md) in the two-step synchronization mechanism. It provides the precise transmission timestamp of the associated `Sync` message, along with additional timing information required by receiving time-aware systems to maintain synchronization throughout the gPTP domain. The Ethernet Frame is based on the [Media-dependent Common Header](03_media-dependent-common-header.md) with some fields set to `Follow_Up` specific values. These fields are highlighted in yellow in [Fig. 5](#fig-follow-up-message).

{{< frame-visualizer
    data="protocols/8021as/follow-up-message"
    fig-num="5"
    title="Follow_Up Message"
    clickable="true"
    id="fig-follow-up-message"
    highlight_fields="messageType, messageLength, flags, correctionField, sequenceId, control, logMessageInterval"
>}}

## messageType
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.1">}}
{{% /notice %}}

Set to `0x8`, identifying the message as `Follow_Up` message. See [Media-dependent Common Header :: messageType](03_media-dependent-common-header.md#messagetype) for an overview of the media-dependent message types and their corresponding values.

[Show Frame](#fig-follow-up-message)

## messageLength
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.2">}}
{{% /notice %}}

The `Follow_Up` message has a length of 76 bytes (`0x004C`), including the gPTP header and the `Follow_Up` message body.

[Show Frame](#fig-follow-up-message)

## flags
{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.3">}}
{{% /notice %}}

Set to `0x0008`.

[Show Frame](#fig-follow-up-message)

## correctionField
{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.4">}}  
{{< global_reference ref="IEEE8021AS" clause="10.2.8">}}  
{{< global_reference ref="IEEE8021AS" clause="11.2.14.2.3">}}  
{{< global_reference ref="IEEE8021AS" clause="11.2.13.2.1">}}  
{{% /notice %}}

Contains the accumulated time corrections associated with the synchronization information carried by the `Follow_Up` message.

The correction accounts for three contributions:

- Fractional nanoseconds: The fractional part of the Grandmaster time that cannot be represented in the [preciseOriginTimestamp](#preciseorigintimestamp) field.
- Propagation delay and residence time: The accumulated time between the original synchronization event and the transmission of the corresponding Sync message, including link propagation delay and residence time at intermediate Switches.

The correction is expressed in nanoseconds multiplied by {{< imath >}}2^{16}{{< /imath >}}, allowing fractional nanosecond values to be represented.

A value of `0x7FFFFFFFFFFFFFFF` indicates that the correction is too large to be represented.

---

Consider a synchronization path consisting of a Grandmaster, a Switch and a downstream time-aware endstation.

The `correctionField` accumulates corrections as the synchronization information travels through the network.

For simplicity, assume:
- All time values are expressed in nanoseconds.
- The mean link propagation delay is 800 ns, as determined by the [Propagation Delay Measurement](../01_propagation-delay-measurement.en.md).
- The residence time in the Switch is 400 ns.

The Grandmaster generates synchronization information based on its current time.

Assume the precise time is:

{{< math >}}
1000000000.25\ ns
{{< /math >}}

The [preciseOriginTimestamp](#preciseorigintimestamp) field can only represent integer nanoseconds. Therefore, the fractional part cannot be included in this field:

{{< math >}}
preciseOriginTimestamp = 1000000000\ ns
{{< /math >}}

The fractional part of 0.25 ns is consequently added to the initial correction:

{{< math >}}
correctionField = 0.25\ ns
{{< /math >}}

When the Switch receives the Sync message, it records the {{< tooltip "ingress" >}} timestamp. After forwarding the message, it records the {{< tooltip "egress" >}} timestamp.

The elapsed time between these events accounts for the residence time in the Switch. Together with the propagation delay of the upstream link, it contributes to the accumulated correction.

The combined contribution of the mean link propagation delay and the Switch residence time is:

{{< math >}}
\begin{aligned}
\Delta correction &= 800\ ns + 400\ ns \\\\
                  &= 1200\ ns
\end{aligned}
{{< /math >}}

The Switch adds this contribution to the previously accumulated correction:

{{< math >}}
\begin{aligned}
correctionField &= 0.25\ ns + 1200\ ns \\\\
                &= 1200.25\ ns
\end{aligned}
{{< /math >}}

The `correctionField` is represented in units of {{< imath >}}2^{-16}{{< /imath >}} nanoseconds. This allows fractional nanosecond values to be represented.

To encode the accumulated correction, the value is multiplied by {{< imath >}}2^{16}{{< /imath >}}:

{{< math >}}
\begin{aligned}
correctionField &= 1200.25 \cdot 2^{16} \\\\
                &= 78659584
\end{aligned}
{{< /math >}}

This is represented by the hexadecimal value `0x0000000004B04000`.

[Show Frame](#fig-follow-up-message)

## sequenceId
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.6">}}  
{{< global_reference ref="IEEE8021AS" clause="11.3.8">}}
{{% /notice %}}

`Follow_Up` messages use the same `sequenceId` as their corresponding `Sync` message. When the maximum value of `0xFFFF` is reached, the `sequenceId` rolls over to `0x0000`.

[Show Frame](#fig-follow-up-message)

## control
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.7">}}, Table 11-7
{{% /notice %}}

Set to `0x02`, identifying the message as a `Follow_Up` message. See [Media-dependent Common Header :: control](03_media-dependent-common-header.md#control) for an overview of the media-dependent message types and their corresponding values.

[Show Frame](#fig-follow-up-message)

## logMessageInterval
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.2.8">}}
{{% /notice %}}

For Milan-AVB devices, this value is `0xFD` (`-3`), corresponding to a mean interval of `125 ms` between successive `Follow_Up` messages.

[Show Frame](#fig-follow-up-message)

## preciseOriginTimestamp
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.4.2.1">}}
{{% /notice %}}

Contains the `sourceTime` of the {{< tooltip "GM" >}} when the associated Sync message was sent. Fractional nanoseconds are truncated.

The [correctionField](#correctionfield) of the `Follow_Up` message contains the fractional nanoseconds and timing corrections. When added to the `preciseOriginTimestamp`, it provides the synchronized time corresponding to the Sync event {{< tooltip "egress" >}} timestamp, including fractional nanoseconds.

[Show Frame](#fig-follow-up-message)

## Follow_Up Information TLV
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.4.3.1">}}
{{% /notice %}}

The `Follow_Up` message carries the `Follow_Up information TLV` as its first {{< tooltip "TLV" >}} after the fixed fields.

[Show Frame](#fig-follow-up-message)

### tlvType
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.4.3.2">}}
{{% /notice %}}

Set to `0x0003`, indicating a standard organization extension TLV.

[Show Frame](#fig-follow-up-message)

### lengthField
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.4.3.3">}}
{{% /notice %}}

Set to `0x001C` (`28`), indicating a TLV length of 28 bytes.

[Show Frame](#fig-follow-up-message)

### organizationId
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.4.3.4">}}
{{% /notice %}}

Set to `00-80-C2`, identifying IEEE 802.1 as the organization defining this TLV.

[Show Frame](#fig-follow-up-message)

### organizationSubType
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.4.3.5">}}
{{% /notice %}}

Set to `0x000001`.

[Show Frame](#fig-follow-up-message)

## cumulativeScaledRateOffset
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.4.3.6">}}  
{{< global_reference ref="IEEE8021AS" clause="10.2.7.3">}}  
{{% /notice %}}

The `cumulativeScaledRateOffset` represents the accumulated relative frequency difference between the Grandmaster and the local clock of the time-aware system sending the `Follow_Up` message.

It is derived from the `rateRatio`, which describes the frequency of the {{< tooltip "GM" >}} relative to the frequency of that local clock.

Unlike the [neighborRateRatio](../02_neighbor-rate-ratio-measurement.en.md), which describes the frequency relationship between two directly connected time-aware systems, the `rateRatio` represents the accumulated frequency relationship along the synchronization path.

---

A time-aware system reconstructs the `rateRatio` of the upstream system from the received `cumulativeScaledRateOffset`. It then combines this value with its locally measured `neighborRateRatio` to calculate its own `rateRatio`:

{{< math >}}
\text{rateRatio}_{\text{new}} = \text{rateRatio}_{\text{received}} + (\text{neighborRateRatio} - 1.0)
{{< /math >}}

This process is repeated at each time-aware system along the synchronization path.

---

The `cumulativeScaledRateOffset` field encodes the fractional frequency offset represented by `rateRatio`.

First, `1.0` is subtracted from `rateRatio`. The result is multiplied by {{< imath >}} 2^{41} {{< /imath >}} and rounded down to the next integer:

{{< math >}}
\text{cumulativeScaledRateOffset} = \left\lfloor(\text{rateRatio} - 1.0) \cdot 2^{41} \right\rfloor
{{< /math >}}

The scaling factor allows small frequency differences to be represented using a 32-bit signed integer.

---

Consider a synchronization path consisting of a Grandmaster and two time-aware systems, Device A and Device B.

Assume the Grandmaster clock runs 10 ppm faster than the local clock of Device A, and the clock of Device A runs 5 ppm faster than the local clock of Device B.

For Device A, the relative frequency difference is:

{{< math >}}
\text{rateRatio}_A = 1.0 + \frac{10}{1\,000\,000} = 1.000010
{{< /math >}}

Device A encodes this offset in the `cumulativeScaledRateOffset` field of its `Follow_Up` information TLV.

Device B reconstructs the received `rateRatio` and combines it with its locally measured `neighborRateRatio`:

{{< math >}}
\begin{aligned}
\text{rateRatio}_B &= \text{rateRatio}_{\text{received}} + (\text{neighborRateRatio} - 1.0) \\
&= 1.000010 + 0.000005 \\
&= 1.000015
\end{aligned}
{{< /math >}}

The corresponding `cumulativeScaledRateOffset` is:

{{< math >}}
\begin{aligned}
\text{cumulativeScaledRateOffset} &= \left\lfloor (1.000015 - 1.0) \cdot 2^{41} \right\rfloor \\
&= \left\lfloor 0.000015 \cdot 2^{41} \right\rfloor \\ 
&= 32\,986\,722
\end{aligned}
{{< /math >}}

[Show Frame](#fig-follow-up-message)

## gmTimeBaseIndicator
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.4.3.7">}}  
{{< global_reference ref="IEEE8021AS" clause="9.2.2.2">}}
{{% /notice %}}

Changes whenever the Grandmaster time base experiences a phase or frequency change. Receiving time-aware systems can use this value to detect changes in the time base distributed by the Grandmaster.

For example, when the Grandmaster loses its external time source (like GPS) and moves to the local oscillator, the `gmTimeBaseIndicator` changes to indicate that the source of time has been lost.

The indicator does not describe the magnitude or direction of the change. This information is provided by the [lastGmPhaseChange](#lastgmphasechange) and [scaledLastGmFreqChange](#scaledlastgmfreqchange) fields.

[Show Frame](#fig-follow-up-message)

## lastGmPhaseChange
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.4.3.8">}}  
{{< global_reference ref="IEEE8021AS" clause="10.2.2.1.9">}}
{{% /notice %}}

The `lastGmPhaseChange` represents the time difference between the current time reference of the Grandmaster and its previous time reference, at the moment the Grandmaster switches to the new time reference.

In simpler terms, the Grandmaster changes its time source, for example, from GPS to an internal clock. The physical device remains the same Grandmaster.

A change of time source can cause a step change in the time of the current Grandmaster. Such a change in its time base is indicated by a change in the [gmTimeBaseIndicator](#gmtimebaseindicator) field.

The value is calculated by subtracting the time of the previous time reference from the time of the new time reference:

{{< math >}}
\text{lastGmPhaseChange} = \text{new time} - \text{previous time}
{{< /math >}}

A positive value means that the new time base is ahead of the previous time base. A negative value means that it is behind.

---

For example, consider a Grandmaster that switches its time source from GPS to an internal clock. Assume that this change causes a step in the time reported by the Grandmaster.

At the moment of the change, the two time sources report the following times:

| Time source | Time |
|---|---|
| GPS (previous) | 12:00:00.000000000 |
| Internal clock (new) | 12:00:00.000000100 |

The resulting `lastGmPhaseChange` is:

{{< math >}}
\begin{aligned}
\text{lastGmPhaseChange} &= 100\ \text{ns}
\end{aligned}
{{< /math >}}

The positive value indicates that the new time base is 100 ns ahead of the previous time base.

The value is propagated through the synchronization path and included in the `Follow_Up` information TLV. Intermediate time-aware systems forward the received value without recalculating it.

[Show Frame](#fig-follow-up-message)

## scaledLastGmFreqChange
{{% notice info%}}
{{< global_reference ref="IEEE8021AS" clause="11.4.4.3.9">}}  
{{< global_reference ref="IEEE8021AS" clause="10.2.2.1.10">}}
{{% /notice %}}

The `scaledLastGmFreqChange` represents the fractional frequency difference between the current time reference of the Grandmaster and its previous time reference, at the moment the Grandmaster switches to the new time reference.

It describes a different aspect of the time-base change than [lastGmPhaseChange](#lastgmphasechange):

- [lastGmPhaseChange](#lastgmphasechange) describes the difference in time between the two time references at the moment of the change.
- `scaledLastGmFreqChange` describes the difference in frequency between the two time references, indicating how quickly their time values progress relative to each other.

In other words, [lastGmPhaseChange](#lastGmPhaseChange) describes a difference in time, while `scaledLastGmFreqChange` describes a difference in the rate at which time progresses.

A positive value means that the new time reference runs faster than the previous time reference. A negative value means that it runs slower.

---

The field value is multiplied by {{< imath >}} 2^{41} {{< /imath >}} and truncated to the next smaller signed integer:

{{< math >}}
\text{scaledLastGmFreqChange} = \left\lfloor \text{lastGmFreqChange} \cdot 2^{41} \right\rfloor
{{< /math >}}

The scaling allows small fractional frequency differences to be represented using a 32-bit signed integer. It provides a resolution of {{< imath >}} 2^{-41} {{< /imath >}} and an approximate range of {{< imath >}} -9.766 \cdot 10^{-4} {{< /imath >}} to {{< imath >}} +9.766 \cdot 10^{-4} {{< /imath >}}.

The original fractional frequency difference can be reconstructed by dividing the field value by {{< imath >}} 2^{41} {{< /imath >}}. Due to the truncation during encoding, the reconstructed value is an approximation.

---

For example, consider the Grandmaster switching its time reference from GPS to an internal clock.

Assume that, at the moment of the change, the internal clock is 100 ns ahead of the GPS reference. This time difference is represented by `lastGmPhaseChange`, as described in the [lastGmPhaseChange](#lastgmphasechange).

Now assume that the internal clock also runs 1 ppm faster than the GPS reference. This means that the difference between the two time values will continue to increase over time. This frequency difference is represented by `scaledLastGmFreqChange`.

The fractional frequency difference is:

{{< math >}}
\text{lastGmFreqChange} = \frac{1}{1\,000\,000} = 0.000001
{{< /math >}}

The resulting `scaledLastGmFreqChange` is:

{{< math >}}
\begin{aligned}
\text{scaledLastGmFreqChange} &= \left\lfloor 0.000001 \cdot 2^{41} \right\rfloor \\
&= 2\,199\,023
\end{aligned}
{{< /math >}}

The positive value indicates that the new time reference runs 1 ppm faster than the previous time reference.

The value is propagated through the synchronization path and included in the `Follow_Up` information TLV. Intermediate time-aware systems forward the received value without recalculating it.

[Show Frame](#fig-follow-up-message)
