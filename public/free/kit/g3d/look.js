// GOLIDE's colour look (Blender's AgX, punchier), shared by the 3D blocks.
import * as THREE from 'three';

export function punchyAgX() {
  const chunk = THREE.ShaderChunk.tonemapping_pars_fragment;
  if (chunk.includes('PUNCHY_AGX')) return;
  const agx = chunk.slice(chunk.indexOf('vec3 AgXToneMapping'), chunk.indexOf('vec3 NeutralToneMapping'));
  const punchy = agx.replace('vec3 AgXToneMapping', 'vec3 PunchyAgX')
    .replace('color = agxDefaultContrastApprox( color );', `color = agxDefaultContrastApprox( color );
	color = pow( max( color, vec3( 0.0 ) ), vec3( 1.35 ) );
	float pl = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );
	color = pl + 1.4 * ( color - pl );`);
  THREE.ShaderChunk.tonemapping_pars_fragment = chunk.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
    '// PUNCHY_AGX\n' + punchy + '\nvec3 CustomToneMapping( vec3 color ) { return PunchyAgX( color ); }');
}
