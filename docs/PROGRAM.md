# The program

A 12-week, science-based program combining strength, sprints, conditioning, a daily
mobility/stretching/posture routine, and sauna. One user. Units: **kg, metres, minutes**.

This document is the human-readable spec. The machine-readable version lives in
`src/program/default-program.ts`. If the two disagree, this document is the intent and the
code is the bug.

## 1. Context

- Goals: stronger, athletic / military-ready, healthy long-term.
- Background: some barbell experience, ex-rugby player.
- Equipment: gym with barbells and racks; pull-up bar at home; sauna; a track or field.
- Budget: **max 60 min per workout**. The daily routine does not count as a workout.

## 2. Calendar

Start: **Monday 14 December 2026**. Twelve weeks, ending **Sunday 7 March 2027**.

| Week | Dates | Block | Notes |
|---|---|---|---|
| W1 | 14-20 Dec 2026 | Block 1 - base | baseline for fast metres |
| W2 | 21-27 Dec 2026 | Block 1 - base | contains Christmas |
| W3 | 28 Dec 2026 - 3 Jan 2027 | Block 1 - base | contains New Year |
| W4 | 4-10 Jan 2027 | **Deload + test** | movable +/- 1 week |
| W5 | 11-17 Jan 2027 | Block 2 - strength | Sprint 2 starts |
| W6 | 18-24 Jan 2027 | Block 2 - strength | |
| W7 | 25-31 Jan 2027 | Block 2 - strength | |
| W8 | 1-7 Feb 2027 | **Deload + test** | movable +/- 1 week |
| W9 | 8-14 Feb 2027 | Block 3 - intensify | |
| W10 | 15-21 Feb 2027 | Block 3 - intensify | |
| W11 | 22-28 Feb 2027 | Block 3 - intensify | |
| W12 | 1-7 Mar 2027 | **Deload + test** | fixed; end-of-program report |

**Moving a deload.** W4 or W8 may move one week earlier or later. The neighbouring blocks
then get 2 or 4 build weeks instead of 3. W12 is fixed.

**Holiday week toggle.** Any week can be turned into a reduced week:

- lifts at **2 sets per exercise**, normal load,
- Sprint 1 at **4 reps**, no flying sprints,
- runs unchanged,
- daily routine at the **Short** version.

It shifts nothing else. Holiday-week logs feed the progression engine like any other log.

**Changing the start date** re-plans only future days. Existing logs keep their dates.

## 3. Default week

Every day is movable.

| Day | Workout (<=60 min) | Daily routine | Sauna |
|---|---|---|---|
| Mon | Lift A (squat focus) | Mobility + Stretch + Posture A | after lift |
| Tue | Run: Zone 2 (odd weeks) or 4x4 intervals (even weeks) | + Posture B | after run |
| Wed | Lift B (deadlift focus) | + Posture A | after lift |
| Thu | *Optional:* easy Zone 2 30 min, ruck, or rest | + Posture B | optional |
| Fri | Sprint 1: acceleration | + Posture A | after sprints |
| Sat | Lift C (bench focus) | + Posture B | after lift |
| Sun | *From W5:* Sprint 2 (top speed) + optional 20 min Zone 2. Weekly review. | + Posture A | optional |

## 4. Blocks

Three blocks of four weeks. Periodized, with RIR-based load selection.

### Block 1 - base (W1-W3)

**Lift A** (squat focus)
- Broad jumps 3x3
- Back squat 4x5
- Bench press 3x8 **superset with** chest-supported row 3x10
- Romanian deadlift 2x8
- Nordic curls 2x4-6

**Lift B** (deadlift focus)
- Deadlift 3x5
- Overhead press 4x6 **superset with** pull-ups, 4 sets at 1-2 short of failure
- Bulgarian split squat 3x8 per leg
- Farmer carry 2x40 m

**Lift C** (bench focus)
- Box or broad jumps 3x3
- Bench press 4x5 **superset with** face pulls 3x15
- Front or paused squat 3x6 (~75-80% of the Monday squat)
- Hip thrust 3x8
- Dips 3x8-10 **superset with** barbell row 3x8

Target RIR on main lifts: **W1 = 3 - W2 = 2 - W3 = 1-2**.

### W4 - deload + test

Same days as a normal week. Every session is a deload: **half the sets, ~90% load, RIR 4**,
with one test slotted into the existing session. All tests are optional and logged.

| Day | Test |
|---|---|
| Mon (Lift A) | One squat top set of 3-5 reps at RIR 1 -> e1RM, then deload sets |
| Tue | The 12-minute run test replaces the run |
| Wed (Lift B) | Deadlift top set, as Monday |
| Fri | Deload sprints (2x30 m at 90%) plus 2 timed 30 m sprints (phone stopwatch or a friend) |
| Sat (Lift C) | Bench top set |
| Sun | No Sprint 2. Max dead hang and bodyweight |

### Block 2 - strength (W5-W7)

- Squat 5x4
- Deadlift 4x3
- Saturday bench 5x4
- Monday bench 3x6
- Overhead press 4x5

Accessories and sets as in block 1. RIR progression **3 -> 2 -> 1-2**.

### W8 - deload + test

As W4.

### Block 3 - intensify (W9-W11)

- Squat 4x3 **+ 1 back-off set of 6 at -15%**
- Deadlift 3x3
- Saturday bench 4x3
- Monday bench 3x5
- Overhead press 4x4

RIR progression **2 -> 2 -> 1**.

### W12

Same layout as W4. On **Sunday 7 March 2027**, show an end-of-program report comparing
each test with its W4 and W8 results, and offer to start a new 12-week cycle from the
latest e1RMs.

## 5. Load logic

**e1RM**, Epley with RIR:

```
e1RM = w * (1 + (reps + RIR) / 30)
```

The starting load for a block:

```
w = e1RM / (1 + (targetReps + targetRIR) / 30)      rounded to 2.5 kg
```

**Week 1 has no history.** Onboarding asks for a rough working weight per main lift, or
"unknown". For unknown lifts, W1 says "pick a weight that ends at RIR 3" and learns from
the log.

**Tracks.** Progression is tracked per exercise **per slot**. Monday bench (Lift A) and
Saturday bench (Lift C) are separate tracks.

**Main lifts, session to session within a block:**

| Outcome | Action |
|---|---|
| All reps hit **and** reported RIR >= the lower bound of the target (target "1-2" -> RIR >= 1 counts) | **+2.5 kg** (bench, OHP) or **+5 kg** (squat, deadlift) next time |
| Reps hit but RIR below target | repeat the weight |
| Reps missed | repeat the weight |
| No load increase in **3 consecutive exposures** of that slot - counted across blocks, deloads excluded | suggest **-10%** and build back up |

**Accessories.** Double progression inside their rep range. When all sets reach the top of
the range at RIR >= 1, add the smallest increment and drop back to the bottom of the range.

The user can always overwrite the suggested weight. **The engine learns from what he
actually logs, not from what was planned.**

## 6. Sprints

**Warm-up, 12 min:** jog, A-skips, B-skips, leg swings, 3 build-ups of 60 m at
~60 / 75 / 90%. Full recovery between reps (2-3 min).

**Sprint 1 - acceleration**

| Week | Prescription |
|---|---|
| W1-W2 | 6 x 20-30 m at ~80% |
| W3 | 6 x 30 m at ~90% |
| W4 | deload, see above |
| W5 | 5 x 30 m at max |
| W6-W7 | 6 x 30 m at max |
| Block 3 | 6-7 x 30 m at max |

**Sprint 2 - top speed** (W5+, not in deload weeks). Flying sprints: 30 m build-up + 20 m
at max. 3 reps in W5-W6, 4 in W7, then **+1 rep every 2 weeks up to 6**.

**Fast metres** = metres of reps prescribed at **>= 90% effort** - for flying sprints, only
the max part (the 20 m). Warm-up build-ups and 80% reps do not count.

**Hard rule.** Weekly fast metres may not rise more than **20%** versus the last
non-deload, non-holiday week. W1-W2 count as baseline (no cap).

- The default plan above is designed to respect this.
- The engine enforces the cap on changes the user or the engine makes, and explains why:
  **sudden spikes in high-speed running are linked to hamstring injury.**
- In deload weeks, fast metres stay below those of the previous week.

## 7. Conditioning

- **Zone 2:** 35 min in block 1, 40 in block 2, 45 in block 3.
- **Intervals:** 4 x 4 min hard / 3 min easy jog; **5 x 4** in block 3.
- The **12-minute test** replaces the Tuesday run in W4, W8 and W12.
- **Ruck:** start at 10 kg, +2 kg every 2 weeks, capped at **25 kg**.

## 8. Daily routine (25-55 min, every day)

Three lengths: **Short / Medium / Long**. Medium is the default.

**Mobility, 5-15 min**
- dead hang 2 x 30-60 s
- cat-cow x 10
- hip CARs + shoulder CARs 5 / side
- 90/90 hip switches 10 / side
- thoracic open-book 8 / side, or foam-roller extensions 1 min
- knee-to-wall ankle rocks 10 / side

**Stretching, 10-30 min, holds 30-60 s**
- (*) couch stretch
- (*) pigeon / 90-90 hold
- frog stretch
- (*) hamstring stretch
- calf stretch
- (*) doorway pec stretch
- lat stretch
- upper-trap / levator stretch

Short = 1 round of the (*) items. Long = 2-3 rounds of all.

**Posture A - pelvis and hips**
- dead bug 2 x 8 / side
- glute bridge 2 x 12 (single-leg 2 x 8 later)
- side-lying hip abduction 2 x 15
- tibialis raises 2 x 15 + single-leg calf raises 2 x 12

**Posture B - shoulders, neck, grip, groin**
- prone Y-T-W 2 x 8
- band pull-aparts 2 x 15 + external rotations 2 x 12
- chin tucks 2 x 10
- neck isometrics, 4 directions, 2 x 10 s -> progressing to plate neck curls/extensions 2 x 15
- Copenhagen adduction 2 x 6-8 / side
- plate pinch or towel hang 2 x 20 s

**Minimum version (busy day, 10 min):** dead hang + the 4 (*) stretches + 2 posture
exercises. **Doing the minimum still counts for the streak.**

## 9. Sauna

Target **4x/week** (5-7 is fine), **15-20 min at ~80 degrees C**. Never right before
sprints or lifting. Water, no alcohol.

## 10. Switching rules

Warn with a one-line reason. **Never hard-block** - the user can always override.

1. At least one day between lift days; the order stays **A -> B -> C**. A missed lift is
   done next in line, never doubled up.
2. **No sprints the day after** a session with deadlift, back squat (as the main lift) or
   RDLs. The light front/paused squat on Lift C does not count, so Sat Lift C -> Sun
   Sprint 2 is allowed. Sprinting the day *before* a lift is fine.
3. Sprints and lifting on the same day: **sprint first, lift >= 3 h later**.
4. Zone 2 runs and rucks up to 20 kg can go anywhere. "Hard" sessions (intervals, tests,
   lifts, rucks > 20 kg) should not be on the day before sprints.
5. A **heavy work day** is a toggle: skip that day's optional session, keep the lifts.
6. **Bad readiness:** drop sprints first, then halve lift sets.

## 11. Readiness check-in

Four taps, before any workout: **sleep hours, soreness 1-5, energy 1-5, pain
(none / minor / sharp)**.

| Level | Trigger | Adjustment |
|---|---|---|
| **Red** | sleep < 6 h, **or** sharp pain, **or** soreness 5 | Sprints become Zone 2 or mobility. Lifts: main lift sets halved, no jumps, no Nordics |
| **Amber** | sleep >= 6 h and < 7 h, **or** soreness 4, **or** energy <= 2 | Drop 1 accessory set per exercise. Sprints -2 reps, no flying sprints |
| **Green** | sleep >= 7 h and none of the above | as planned |

**Pain.** "minor" or "sharp" also asks for a body location from a short list: hip/groin,
knee, lower back, shoulder, neck, hamstring, other.

Show **"see a sports physio before loading this harder"** when:

- pain is **sharp**, or
- the same location is flagged on **>= 3 check-ins spread over >= 14 days**.

Also offer an exercise swap from the alternatives list.
**Never give medical advice beyond this physio line.**

## 12. Exercise library

Every exercise has:

- an **NL + EN name**,
- **2-3 short form cues**,
- a **muscle group**,
- **1-3 alternatives**.

Examples: back squat <-> goblet / safety-bar squat, bench <-> dumbbell bench,
pull-ups <-> lat pulldown, Nordic <-> slider leg curl.

**Swapping keeps the progression history per exercise.**
