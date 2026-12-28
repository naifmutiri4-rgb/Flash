import {registerRoot, Composition} from 'remotion';
import {Intro} from './Intro';
import {Ad} from './Ad';
const Root=()=> <>
  <Composition id="Ad" component={Ad} durationInFrames={750} fps={30} width={1080} height={1920}/>
  <Composition id="Intro" component={Intro} durationInFrames={90} fps={30} width={1080} height={1920}/>
</>;
registerRoot(Root);
