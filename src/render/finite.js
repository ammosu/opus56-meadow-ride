// 只排除 IEEE 754 指數全為 1 的值（正負無窮大和 NaN）。
// 某些 ANGLE 後端會在快速浮點最佳化時略過 isnan。
export const finiteGLSL=/* glsl */`
bool invalidPixel(highp vec3 v){
  highp uvec3 bits=floatBitsToUint(v)&uvec3(0x7f800000u);
  return any(equal(bits,uvec3(0x7f800000u)));
}
bool invalidPixel(highp vec4 v){
  highp uvec4 bits=floatBitsToUint(v)&uvec4(0x7f800000u);
  return any(equal(bits,uvec4(0x7f800000u)));
}
`;
