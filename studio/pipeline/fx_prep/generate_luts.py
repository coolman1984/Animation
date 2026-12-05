"""Generate 17-point creative RGB Rec.709 LUTs for the Factory assets library."""
from pathlib import Path
import numpy as np

ROOT=Path(__file__).resolve().parents[2]/'assets_library/luts'
LOOKS={
    'MidnightTrance': ((.030,.054,.102),(.025,.012,0),.90),
    'TealOrange': ((.004,.043,.055),(.079,.039,.006),.88),
    'WarmDrama': ((.029,.016,.010),(.069,.034,.012),.84),
    'CyberNeon': ((.032,.003,.063),(.013,.077,.050),1.14),
}
ROOT.mkdir(parents=True,exist_ok=True)
for name,(shadow,high,sat) in LOOKS.items():
    rows=[f'TITLE "{name}"','LUT_3D_SIZE 17','DOMAIN_MIN 0 0 0','DOMAIN_MAX 1 1 1']
    for b in np.linspace(0,1,17):
        for g in np.linspace(0,1,17):
            for r in np.linspace(0,1,17):
                c=np.array([r,g,b]);l=c@[.2126,.7152,.0722]
                out=np.clip(l+(c-l)*sat+np.asarray(shadow)*(1-l)**3+np.asarray(high)*l*l,0,1)
                rows.append(' '.join(f'{sample:.6f}' for sample in out))
    (ROOT/f'{name}.cube').write_text('\n'.join(rows)+'\n')
