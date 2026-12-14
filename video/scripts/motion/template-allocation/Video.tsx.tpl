import {makeAllocationVideo} from '../../story/templates/allocation/makeVideo';
import {CONTENT} from './content';
import {SCENES, SCRIPT, TAIL_SEC} from './script';

const V = makeAllocationVideo({content: CONTENT, script: SCRIPT, scenes: SCENES, tailSec: TAIL_SEC, fps: 60});

export const __COMP__Schema = V.schema;
export const calculate__COMP__Metadata = V.calculateMetadata;
/** __TITLE__ — allocation-cards template (dark emerald, 60 fps). */
export const __COMP__ = V.Component;
