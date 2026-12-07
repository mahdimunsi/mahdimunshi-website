# Would a different choice have changed what happened?

## Proposed follow-up study

The public essay lets a visitor reflect and replay. A research study would recruit volunteers separately and ask a narrower question. **Can people predict which specific story properties change, and does an immediate acknowledgement of their choice alter how much influence they feel?** The protocol below has not been run. It contains candidate items and scoring rules, without participant responses or estimated effects.

Cardona-Rivera and colleagues measured foreseen differences in situational content alongside reported agency in a text adventure. Thue and colleagues modelled the desirability of options available to a particular player. Fendt and colleagues manipulated immediate acknowledgement in authored stories. Their study found nonsignificant differences for several comparisons of branching with acknowledged convergence. Such comparisons do not establish that the experiences were equivalent. These studies motivate separate questions about prediction, preference and influence in the present design. [Cardona-Rivera et al., 2014](https://doi.org/10.1609/aiide.v10i1.12716) · [Thue et al., 2011](https://doi.org/10.1609/aiide.v7i1.12437) · [Fendt et al., 2012](https://doi.org/10.1007/978-3-642-34851-8_11)

## Four candidate items

Each item selects one feasible pair within a decision and one observable at a specified checkpoint. The answer-key column is for researchers. Participants first see a neutral scene description, the pair of options and a neutrally worded question. Earlier-game spoilers and late-game spoilers are disclosed before consent. Participants may skip any scene.

| Item | Two options and fixed context | Question scored for prediction | Candidate answer key |
|---|---|---|---|
| A · Cyberpunk opening (`CP01`, a/c, `route/later`) | Begin from the start as Nomad or Corpo. Advance through the introduction and montage. | Would V and Jackie get different first main jobs after the montage? | Same job. Both reach *The Rescue*. |
| B · Fallout relay (`FO04`, a/b, `route/now`) | The Minutemen and Railroad are both available to assist with the signal interceptor. Ask one of them to help and follow their instructions. | Would a different person help the protagonist build the machine? | Different helper. Sturges and Tinker Tom appear on the respective options. |
| C · Cyberpunk memorial (`CP04`, b/c, `opportunity/later`) | Inside Delamain's taxi, ask the driver to wait or send Jackie to Viktor. Continue into the next act and accept any memorial invitation. | Would the two options differ in whether V can attend the memorial ceremony? | Different access. Waiting permits attendance. The clinic route omits the ceremony. |
| D · Fallout equipment (`FO09`, a/b, `route/later`) | The Institute and Brotherhood are both accessible. Confirm the Institute relay or the Brotherhood aircraft journey. | Would the two trips send the protagonist to different buildings to find the equipment? | Same named building, Mass Fusion. Faction relations can still differ. |

Present the items with plain-language character and faction introductions. Paraphrase the choices, mask quest-title spoilers until they are needed, and avoid screenshots that reveal the answer. Before data collection, freeze the selected option IDs, glossary, outcome predicates, stimulus text and evidence revision. A second human reviewer should be able to derive the key from the archived evidence. When an item's key is disputed, withhold it from scoring until it is resolved. [Cyberpunk publisher booklet](https://cdn-s-cyberpunk.cdprojektred.com/CP2077-UE-Booklet-EN-1.pdf#page=8) · [Games Atlas, The Rescue](https://www.gamesatlas.com/cyberpunk-2077/main-quests-jobs-mission-walkthrough/the-rescue) · [Fallout relay construction and assistance](https://www.gamepressure.com/fallout4/the-molecular-level-constructing-the-signal-interceptor/z08242) · [Heroes quest variants](https://www.powerpyx.com/cyberpunk-2077-heroes-walkthrough/) · [Mass Fusion guide](https://www.supercheats.com/fallout-4/walkthrough/mass-fusion)

## Allocation and session

Recruit consenting adults with a mix of game familiarity. Record familiarity with each game and whether the person already knows a particular scene. Pilot the vocabulary and accessibility with non-players before freezing the study. A study session can use a separate local copy on a study laptop. The public website does not recruit people or transfer their choices into this research design.

1. **Allocate.** Randomly assign the participant to one wording condition for the whole session. In one condition the immediate response acknowledges the selected action. In the other it describes the same resulting scene in neutral wording. Match length, relevant clues, visual treatment, timing and subsequent events. Independently balance four orders, A–B–D–C, B–C–A–D, C–D–B–A and D–A–C–B. Randomly rotate option positions and record them. A practice item with unrelated characters teaches the controls.
2. **Ask before the choice.** Identify the one observable and checkpoint. Ask “How likely is it that the two options give different answers to this question?” on a 0–100 probability scale with an explicit “I don't know” option. Ask separately which outcome the person would prefer, how important that outcome is to them (1–7), and whether they already know the answer. Leave the probability unset until the person responds.
3. **Observe one branch.** Record the selected option and present its assigned immediate acknowledgement or neutral text. At the same checkpoint in both conditions ask “How much influence did you feel you had over this particular outcome?” (1, none, to 7, a great deal). Separately ask “How much did this choice let you express the character you wanted to play?” (1–7). Make each response optional. A neutral wording pilot should test whether the examples are understood equally well in both arms.
4. **Reveal after the four first encounters.** Return to each case and present both documented outcomes side by side. Ask the same influence question again. Invite one optional explanation of what mattered and whether the alternative surprised the participant. Delaying all counterfactual reveals preserves the first-pass comparison for later items. Distinguish pre-reveal and post-reveal ratings in the export.
5. **Debrief.** Explain the wording manipulation and describe exactly which data will be retained. Allow participants to end a session or withdraw according to the agreed study procedure. An optional local export from a dedicated study build should require explicit participation consent. Before recruitment, discuss review requirements with the supervisor and document access, deletion date and the consent or withdrawal process with the host institution. [University of Helsinki, ethics review for research on humans](https://www.helsinki.fi/en/research/services-researchers/ethical-review-research/humanities-social-sciences-and-behavioural-sciences)

For example, the acknowledgement for the Nomad condition might read “You chose the Badlands upbringing. You and Jackie step out of the car.” Neutral wording could read “Your introduction is now over. You and Jackie step out of the car.” These are draft illustration texts. A pilot should check that the alternate wording changes perceived acknowledgement without introducing another clue about the next mission. Keep the forecast and choice order constant across both conditions.

## Scoring and interpretation

For participant $i$ and item $j$, let $p_{ij}$ be their forecast divided by 100. Set $y_j=1$ if the two documented alternatives differ on the exact predicate and $y_j=0$ if they agree. For each answered, independently checked item compute signed forecast error $p_{ij}-y_j$ and binary Brier loss $(p_{ij}-y_j)^2$. The binary-event convention uses one square per item and ranges from 0 to 1. Positive signed error on a shared outcome records overprediction of that particular contrast. Negative error on a differing outcome records underprediction. Report the two groups separately, since opposite errors can cancel. “I don't know,” skipped items, mismatched histories and missing evidence keep distinct codes. Report how many answers remain in each denominator. [Brier, 1950](https://doi.org/10.1175/1520-0493%281950%29078%3C0001%3AVOFEIT%3E2.0.CO%3B2)

The following standard-library function implements individual-trial scoring. Supply the verified binary predicate and a consented forecast when a separate study provides them. A missing input produces no score. The accompanying trial record retains the reason.

```python
from math import isfinite


def score_prediction(probability_percent, different_at_checkpoint):
    if different_at_checkpoint is not None and type(different_at_checkpoint) is not bool:
        raise ValueError("The answer key must be True, False, or None.")
    if probability_percent is None:
        return None
    if isinstance(probability_percent, bool) or not isinstance(probability_percent, (int, float)):
        raise ValueError("Enter a numerical forecast from 0 to 100, or None.")
    if not isfinite(probability_percent) or not 0 <= probability_percent <= 100:
        raise ValueError("Forecast is outside the 0–100 scale.")
    if different_at_checkpoint is None:
        return None
    error = probability_percent / 100 - int(different_at_checkpoint)
    return {"signed_error": error, "brier_loss": error ** 2}
```

The primary experimental contrast is the difference in pre-reveal perceived influence between the two randomly assigned response-wording conditions across these four scenes. Pre-register an ordinal model with condition, item, order position and prior familiarity, with a participant intercept for repeated responses. Report uncertainty, item-specific descriptive distributions and the effect size on a scale readers can interpret. Use a prespecified participant-level permutation or ordinal descriptive analysis if the pilot is too small for a stable model. With just four purposively selected scenes, treat item as fixed. A broader game comparison would require many more sampled scenes. Select the sample size through a precision or power analysis based on a pilot effect range and a substantively meaningful contrast.

Treat the change in influence after replay, the role-expression rating, outcome desirability and forecast calibration as separate exploratory outcomes. A participant who anticipates the same next mission may still value expressing a background. That response would be consistent with their prediction. A discrepancy on one forecast supports a claim about a person's expectation for one predicate under one presentation. The design has no basis for a game's percentage of “fake choices,” an inference about designer intent, or an estimated prevalence among all players. The course exhibit's weighted seven-dimension score describes a different quantity and has no shared measurement scale with a felt-influence rating.

## Minimum local research record

Assign a random participant ID. Store one participant table with assigned arm, sequence and game familiarity, and one trial table with the fields below. Keep contact or consent records separately under the approved study plan if needed. Avoid collecting handles, precise location, device fingerprints or gameplay-account identifiers.

| Field group | Values |
|---|---|
| Item identity | Participant ID, item ID, game, decision ID, two option IDs and their display order, exact precondition and checkpoint, stimulus version, source-data revision |
| Allocation | Wording arm, order sequence, trial position, reveal phase |
| Before choice | Forecast 0–100 or explicit missing reason, item-known flag, preferred outcome, importance, selected option ID |
| After one branch | Influence rating, expression rating, response status for each |
| After reveal | Influence rating, optional explanation, separate consent for retaining free text |
| Adjudication | Answer-key version, verified binary predicate or unknown, inclusion status/reason |

Publish the de-identified protocol, item materials and analysis plan first. Before sharing participant-level rows or free text, evaluate re-identification risks and the consent terms. The released game's directed graphs abbreviate intervening quests. They can support the named predicates above when reconciled against the source records. Discoverability, surprise, and the frequency with which a player might reach a node still need observations collected from people.

## Measurement references

The game-studies references cited above are listed in the [project bibliography](references.md). The forecast score follows this additional source.

Brier, G. W. (1950). Verification of forecasts expressed in terms of probability. *Monthly Weather Review, 78*(1), 1–3. [https://doi.org/10.1175/1520-0493(1950)078&lt;0001:VOFEIT&gt;2.0.CO;2](https://doi.org/10.1175/1520-0493%281950%29078%3C0001%3AVOFEIT%3E2.0.CO%3B2)
