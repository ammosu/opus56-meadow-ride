// 兩章共用相同的地圖格式。錯誤頁或截斷的檔案也能讀成位元組，解碼前先核對尺寸。
export async function terrainFiles(base, n, farN) {
  async function get(name) {
    const response = await fetch(base + name);
    if (!response.ok) throw new Error(name + ' HTTP ' + response.status);
    return response;
  }
  async function bytes(name) {
    const data = new Uint8Array(await (await get(name)).arrayBuffer());
    if (data[0] !== 0x1f || data[1] !== 0x8b) return data;
    const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  const [height, far, cover, shore, world] = await Promise.all([
    bytes('height.bin'), bytes('far.bin'), bytes('cover.bin'), bytes('shore.bin'), get('world.json').then(r => r.json())
  ]);
  const size = world.coverN ** 2;
  if (!size || height.length !== n * n * 2 || far.length !== farN * farN * 2 ||
      cover.length !== size * 4 || shore.length !== size) throw new Error('地圖資料大小不符');
  return { height, far, cover, shore, world };
}
