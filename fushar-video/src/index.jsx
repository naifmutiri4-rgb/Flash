import {registerRoot, Composition} from 'remotion';
import {Intro} from './Intro';
const Root=()=> <Composition id="Intro" component={Intro} durationInFrames={90} fps={30} width={1080} height={1920}/>;
registerRoot(Root);
