#!/usr/bin/env python3
"""Local Arabic narration with Chatterbox Multilingual 0.1.7.

Use only the built-in voice or a Kokoro synthetic preset WAV for timbre.
No voice from a person is required by this adapter, and no network upload occurs.
The supplied model files and the synthetic voice preset must have documented rights.
"""
import argparse
import json
import os
from pathlib import Path

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("script", type=Path)
    p.add_argument("--model-dir", required=True, type=Path)
    p.add_argument("--out", required=True, type=Path)
    p.add_argument("--kokoro-reference", type=Path, help="optional locally synthesized Kokoro WAV (not a person recording)")
    p.add_argument("--threads", type=int, default=6, choices=range(1, 17))
    args = p.parse_args()
    os.environ["HF_HUB_OFFLINE"] = "1"
    import torch, soundfile
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    from chatterbox.models.tokenizers.tokenizer import ChineseCangjieConverter
    import re
    episode = json.loads(args.script.read_text(encoding="utf-8"))
    scenes = episode["scenes"]
    if episode.get("language") != "ar" or any(s.get("language", "ar") != "ar" or re.search(r"[\u3400-\u9fff]", s["text"]) for s in scenes):
        p.error("this adapter is for Arabic script only")
    ids = [s["id"] for s in scenes]
    if len(set(ids)) != len(ids) or any(not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{0,63}", i) for i in ids):
        p.error("unsafe or duplicate scene id")
    for name in ("ve.pt", "s3gen.pt", "t3_mtl23ls_v2.safetensors", "grapheme_mtl_merged_expanded_v1.json", "conds.pt"):
        if not (args.model_dir / name).is_file():
            p.error(f"missing local model file {name}")
    args.out.mkdir()  # refuse to replace a prior take
    # No Chinese tokenizer download for an explicitly Arabic-only script.
    ChineseCangjieConverter._init_segmenter = lambda self: None
    torch.set_num_threads(args.threads)
    torch.set_num_interop_threads(1)
    torch.manual_seed(319)
    m = ChatterboxMultilingualTTS.from_local(args.model_dir, "cpu")
    if args.kokoro_reference:
        m.prepare_conditionals(str(args.kokoro_reference), exaggeration=.42)
    for s in scenes:
        wave = m.generate(s["text"], language_id="ar", exaggeration=.42, cfg_weight=.40, temperature=.70)
        soundfile.write(args.out / (s["id"] + ".wav"), wave.squeeze().cpu().numpy(), m.sr, subtype="PCM_16")
        print(s["id"], flush=True)
if __name__ == "__main__":
    main()
