import {makeAllocationVideo} from '../../story/templates/allocation/makeVideo';
import {CONTENT} from './content';
import {SCENES, SCRIPT, TAIL_SEC} from './script';

const V = makeAllocationVideo({content: CONTENT, script: SCRIPT, scenes: SCENES, tailSec: TAIL_SEC, fps: 60});

export const AllocationDemoSchema = V.schema;
export const calculateAllocationDemoMetadata = V.calculateMetadata;
/** Allocation cards template demo — allocation-cards template (dark emerald, 60 fps). */
export const AllocationDemo = V.Component;
