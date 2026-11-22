---
title: "Time-Aware System Attributes"
date: 2026-05-11
weight: 99
---

## Introduction
This page contains the description of the parameters used to describe a time-aware system. These parameters are used for the [Best Time Transmitter Algorithm](00_btca.en.md) amongst others.

## priority1

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="8.6.2.1">}}, Table 8-2
{{% /notice %}}

The `priority1` field is the first considered attribute in the {{< tooltip "BTCA">}}. It describes the type of the system the clock sits in. The lower the quality, the better the clock.  The 802.1AS specification recommends four default values:

<!-- IEEE 802.1AS-2011, Table 8-2—Default values for priority1, for the respective media -->
| System type | Default priority1 value |
|-|-|
| Network infrastructure time-aware system | 246 |
| Other timer-aware systems | 248 |
| Portable time-aware system | 250 |
| Time-aware system that is not {{< tooltip "GM" >}} capable | 255 |

The `priority1` value can be used to force a specific device to become the {{< tooltip "GM">}}. This is only recommended for special situations. Using the default values results in a stable system.

## clockClass

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="8.6.2.2">}}  
{{< global_reference ref="IEEE1588" clause="7.6.2.4">}}, Table 5
{{% /notice %}}

The `clockClass` tells you how reliable the time is that a device distributes when it acts as the {{< tooltip "GM" >}}. The value of the `clockClass` is based on how closely its time is tied to an official reference. An example for an official reference is GPS time.  
The `clockClass` is used by the {{< tooltip "BTCA">}} as part of the Grandmaster selection process. It is considered after [priority1](#priority1). Lower values are preferred.  
The values for the `clockClass` are

<!-- IEEE 1588-2008, Table 5 - clockClass specifications -->
| clockClass | Specification|
|-|-|
| 6 | Best possible clockClass. Locked to a primary reference like GPS or an atomic clock. Fully traceable to UTC. |
| 7 | A clock that was previously locked to a primary reference (class 6) but has lost it and is currently in holdover mode. |
| 52 | A clock that has lost its reference and no longer meets the requirements for holdover performance. |
| 187 | A clock that is not directly traceable to a primary reference and is synchronized via the network. |
| 248 | A free running clock that is not related to any primary reference. |
| 255 | A clock that is not suitable to become Grandmaster and is therefore excluded as a candidate in the BMCA. |

## clockAccuracy

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="8.6.2.3">}}
{{% /notice %}}

The `clockAccuracy` parameter describes how closely the time of a ClockLeader matches a reference time. It represents the maximum expected deviation between the local clock and the reference.  
Lower values indicate higher accuracy. During the {{< tooltip "BTCA">}}, clocks with better accuracy are preferred.  
The specified accuracy windows range from 25ns to more than 10s:

<!-- IEEE1588-2008, Table 6 - clockAccuracy enumeration -->
| Value | Accuracy      | Value | Accuracy |
|-|-|-|-|
| 0x20  | within 25ns   | 0x29  | within 1ms    |
| 0x21  | within 100ns  | 0x2A  | within 2.5ms  |
| 0x22  | within 250ns  | 0x2B  | within 10ms   |
| 0x23  | within 1us    | 0x2C  | within 25ms   |
| 0x24  | within 2.5us  | 0x2D  | within 100ms  |
| 0x25  | within 10us   | 0x2E  | within 250ms  |
| 0x26  | within 25us   | 0x2F  | within 1s     |
| 0x27  | within 100us  | 0x30  | within 10s    |
| 0x28  | within 250us  | 0x31  | >10s          |

## offsetScaledLogVariance

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="8.6.2.4">}}
{{% /notice %}}

The `offsetScaledLogVariance` is an estimate of the {{< tooltip "gPTP">}} variance. It describes the precision and frequency stability of the ClockMaster.  
For connaisseurs of formulas and deep math it is recommended to read through {{< global_reference ref="IEEE1588" clause="7.6.3" >}}. Everybody else can enjoy this summary in the meantime.


In short, the value tells you how stable the clock is: smaller numbers mean higher precision and stability, larger numbers mean lower precision.  

Technically, the variance is represented as follows:

1. Start with the variance of the clock in seconds squared.
2. Take the base-2 logarithm of this value.
3. Multiply the logarithm by {{< imath >}} 2^8 {{< /imath>}} to scale it.
4. Apply any hysteresis adjustments.
5. Represent the result as a 16-bit integer using two's complement, with 0x8000 added. Overflow is ignored.
6. The final number is called the `offsetScaledLogVariance`.

The value is either manufacturer-specified, measured online, or defaulted:

- Manufacturer-specified: The device may come with a known variance for its clock hardware (e.g., a GPS-disciplined oscillator). The manufacturer can predefine `offsetScaledLogVariance` based on that.  
- Measured online: If the device can measure its own clock stability in real time, it can compute the `offsetScaledLogVariance` from that measurement.  
- Fallback/default: If neither the manufacturer nor online measurement provides a value, the standard specifies 0x4100 as a safe default.

The smallest representable variance corresponds to an extremely stable clock, at about {{< imath >}} 3\cdot10^{-39}s^2 {{< /imath >}}. This gives an `offsetScaledLogVariance` of 0x0000.  

The largest representable variance corresponds to an extremely unstable or unknown clock, at about {{< imath >}} 2^{127.99609}s^2 {{< /imath >}}. This gives 0xFFFF.  

A value of 0xFFFF also indicates that the variance is too large to represent or has not been computed.

## priority2

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="8.6.2.5">}}
{{% /notice %}}

The `priority2` field allows fine tuning of the clock selection in the {{< tooltip "BTCA">}}. The default value is 248.  
It is evaluated after `priority1`, `clockClass`, `clockAccuracy`, and `offsetScaledLogVariance`. This means it is only used when multiple clocks are otherwise considered equal.  
Lower values are preferred. The ordering is identical to the `priority1` field.

The `priority2` field provides a final configurable tie breaker before the selection falls back to the MAC address.

## clockIdentity

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause=8.5.2.2 >}}
{{% /notice %}}

Every time-aware system participating in gPTP has a unique identifier called the `clockIdentity`. It allows other devices in the network to distinguish between the different clocks, for example when determining which clock should become the {{< tooltip "GM" >}}.

The identifier is 8 bytes long and is derived from the Ethernet MAC address of the device. To create it, the 6-byte MAC address is extended to an 8-byte value by inserting `0xFFFE` between the {{< tooltip "OUI" >}} (the first three bytes) and the remaining three bytes of the MAC address.

For example, consider a device with the MAC address `0x3CC0C65BCEDE`:

{{< frame-visualizer data="protocols/8021as/eui-48-to-eui-64" >}}

| | Value |
|---|---|
| MAC address | `3C:C0:C6:5B:CE:DE` |
| OUI | `3C:C0:C6` |
| Inserted bytes | `FF:FE` |
| Extension identifier | `5B:CE:DE` |
| clockIdentity | `3C:C0:C6:FF:FE:5B:CE:DE` |

This way, the `clockIdentity` retains a relationship with the device's MAC address while providing the 8-byte identifier required by gPTP.

The organization assigning the MAC address is responsible for ensuring that it is used to generate only one `clockIdentity`. This ensures that different clocks can be distinguished from one another.

One special value is reserved: `0xFFFFFFFFFFFFFFFF`. It represents all clocks in the gPTP domain rather than an individual clock.

## timeSource

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="8.6.2.7">}}, Table 8-3  
{{< global_reference ref="IEEE1588" clause="7.6.2.6">}}
{{% /notice %}}

The `timeSource` attribute describes the origin of the time used by a {{< tooltip "GM">}}. It provides information about how the clock obtains its time, for example from a satellite-based timing system, an atomic clock, or an internal oscillator.

This attribute is purely informational and does not influence the selection of the {{< tooltip "GM" >}}. If the time source is known when the device initializes, the corresponding value is used. Otherwise, the attribute defaults to `0xA0` (INTERNAL_OSCILLATOR).

The following values are defined:

| Value | Time Source | Description |
|---|---|---|
| `0x10` | ATOMIC_CLOCK | The time is obtained from a clock based on atomic resonance, calibrated against international standards for frequency and time. |
| `0x20` | GPS | The clock is synchronized to a satellite-based system that distributes time and frequency tied to international standards. This includes systems such as GPS and Galileo. |
| `0x30` | TERRESTRIAL_RADIO | The clock is synchronized through a terrestrial radio system that distributes time and frequency tied to international standards. |
| `0x40` | PTP | The clock is synchronized to an IEEE 1588 PTP time source outside the gPTP domain. |
| `0x50` | NTP | The clock is synchronized via {{< tooltip "NTP" >}} to servers that distribute time and frequency tied to international standards. |
| `0x60` | HAND_SET | The time has been manually set by a person using a human interface, based on observation of an international standards source of time. |
| `0x90` | OTHER | The time comes from a source not covered by the other categories, or the source is unknown. |
| `0xA0` | INTERNAL_OSCILLATOR | The clock uses a free-running oscillator that is neither based on atomic resonance nor calibrated against international standards. Its time reference is arbitrary or unknown. |

## numberPorts

{{% notice info %}}
{{< global_reference ref="IEEE8021AS" clause="8.6.2.8">}}
{{% /notice %}}

Attribute to indicate the number of ports of the time-aware system.
