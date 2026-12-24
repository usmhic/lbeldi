// A rug from a name. The hash is the one of packages/shared/src/rug.ts, and so are the patterns.
{
  const weave = document.querySelector('.weave');
  if (weave) {
    const input = weave.querySelector('input');
    const rug = weave.querySelector('.rug');
    const output = weave.querySelector('output');
    const save = weave.querySelector('a');
    const rugs = JSON.parse(weave.dataset.rugs);
    const dyes = JSON.parse(weave.dataset.dyes);
    const tile = Number(weave.dataset.tile);
    let shown = -1;
    let url;
    const draw = () => {
      const seed = input.value.trim() || input.defaultValue;
      let hash = 0;
      for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
      const variant = hash % rugs.length;
      if (variant === shown) return;
      shown = variant;
      const [ground, main, accent, mainPath, accentPath] = rugs[variant];
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${tile * 4 + 1} ${tile * 2 + 1}" preserveAspectRatio="xMidYMid slice"><defs><pattern id="tile" width="${tile}" height="${tile}" patternUnits="userSpaceOnUse"><path fill="${ground}" d="M0 0h${tile}v${tile}H0z"/><path fill="${main}" d="${mainPath}"/><path fill="${accent}" d="${accentPath}"/></pattern></defs><path fill="url(#tile)" d="M0 0h${tile * 4 + 1}v${tile * 2 + 1}H0z"/></svg>`;
      rug.innerHTML = svg;
      rug.firstChild.classList.add('new');
      output.textContent = weave.dataset.caption
        .replace('{dye}', dyes[variant % dyes.length])
        .replace('{motif}', Math.floor(variant / dyes.length) + 1);
      URL.revokeObjectURL(url);
      url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      save.href = url;
    };
    input.addEventListener('input', draw);
    draw();
  }
}
