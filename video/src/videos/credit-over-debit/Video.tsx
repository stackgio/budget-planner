import React from 'react';
import {AbsoluteFill} from 'remotion';
import {slide} from '@remotion/transitions/slide';
import {iris, matchCut, panelSweep} from '../../story/components/Transitions';
import {makeCalculateMetadata, NarratedVideo, narratedSchema, type NarratedProps, type VideoDef} from '../../story/lib/NarratedVideo';
import {BigCaptions, P} from './kit';
import {CashScene} from './scenes/CashScene';
import {DepositScene} from './scenes/DepositScene';
import {FraudScene} from './scenes/FraudScene';
import {HookScene} from './scenes/HookScene';
import {OutroScene} from './scenes/OutroScene';
import {PurchaseScene} from './scenes/PurchaseScene';
import {RuleScene} from './scenes/RuleScene';
import {ScoreScene} from './scenes/ScoreScene';
import {SCENES, SCRIPT, TAIL_SEC} from './script';

type Id = (typeof SCENES)[number]['id'];

const DEF: VideoDef<Id> = {
	script: SCRIPT,
	scenes: SCENES,
	tailSec: TAIL_SEC,
	components: {hook: HookScene, fraud: FraudScene, cash: CashScene, score: ScoreScene, purchase: PurchaseScene, deposit: DepositScene, rule: RuleScene, outro: OutroScene},
	looks: {hook: P, fraud: P, cash: P, score: P, purchase: P, deposit: P, rule: P, outro: P},
	transitions: {
		fraud: {presentation: panelSweep({color: P.accent, direction: 'left'})},
		cash: {presentation: slide({direction: 'from-right'}), timing: 'spring'},
		score: {presentation: iris({x: 540, y: 800})},
		purchase: {presentation: slide({direction: 'from-bottom'}), timing: 'spring'},
		deposit: {presentation: panelSweep({color: P.accent, direction: 'up'})},
		rule: {presentation: matchCut()},
		outro: {presentation: panelSweep({color: P.accent, direction: 'left'})},
	},
};

export const CreditOverDebitSchema = narratedSchema;
export const calculateCreditOverDebitMetadata = makeCalculateMetadata(DEF);

/** Credit Card Instead of Debit. Uses its own larger captions in place of the shared ones. */
export const CreditOverDebit: React.FC<NarratedProps> = (props) => (
	<AbsoluteFill>
		<NarratedVideo def={DEF} props={{...props, captions: false}} />
		{props.captions && props.narration && <BigCaptions narration={props.narration} />}
	</AbsoluteFill>
);
