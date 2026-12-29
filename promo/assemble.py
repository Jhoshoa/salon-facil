"""Arma el video final de un publico: toma de Higgsfield -> la app real -> toma de cierre -> tarjeta final.

    python3 promo/assemble.py <publico> [--final]

La carpeta promo/output/<publico> debe tener:
  - mievento-<publico>-app-9x16.webm   grabado con record.mjs
  - <publico>-hook.mp4, <publico>-payoff.mp4   las tomas de Higgsfield (si faltan, se usa un
    marcador con la escena descrita, para revisar el armado antes de gastar creditos; con
    --final la toma que falta se salta, para publicar con solo el gancho)

Sale mievento-<publico>-9x16.mp4 (1080x1920, H.264, 30 fps, sin audio: la musica se pone en
TikTok o CapCut). Necesita un ffmpeg completo: `pip install imageio-ffmpeg` o el del sistema
(el que trae Playwright no lee MP4).
"""

import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
FADE = 0.4
HOOK_SECONDS = 4.5
PAYOFF_SECONDS = 4.0
OUTRO_SECONDS = 3.5


def ffmpeg_exe() -> str:
    try:
        import imageio_ffmpeg

        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        found = shutil.which("ffmpeg")
        if not found:
            raise SystemExit("Falta ffmpeg: pip install imageio-ffmpeg")
        return found


def duration(ffmpeg: str, path: Path) -> float:
    probe = subprocess.run([ffmpeg, "-i", str(path)], capture_output=True, text=True).stderr
    h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", probe).groups()
    return int(h) * 3600 + int(m) * 60 + float(s)


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    name = sys.argv[1]
    audiences = json.loads((HERE / "audiences.json").read_text(encoding="utf-8"))["audiences"]
    if name not in audiences:
        raise SystemExit(f"Publico desconocido: {name}. Opciones: {', '.join(audiences)}")
    folder = HERE / "output" / name
    ffmpeg = ffmpeg_exe()
    cards = folder / "cards"
    cards.mkdir(parents=True, exist_ok=True)
    subprocess.run(["node", str(HERE / "render-cards.mjs"), name, str(cards)], cwd=HERE, check=True)

    app = folder / f"mievento-{name}-app-9x16.webm"
    if not app.exists():
        raise SystemExit(f"Falta {app}: node promo/record.mjs {name}")

    final = "--final" in sys.argv
    inputs: list[str] = []
    placeholders: list[str] = []
    skipped: list[str] = []
    filters: list[str] = []
    segments: list[tuple[str, float]] = []  # (etiqueta del filtro, duracion)
    cover = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,format=yuv420p"

    def add_input(args: list[str]) -> int:
        inputs.extend(args)
        return sum(1 for a in inputs if a == "-i") - 1

    # La toma ocupa toda la pantalla (se recorta a 9:16); su texto entra y sale con un fundido,
    # antes de la transicion, para no cruzarse con el texto de la app.
    def add_shot(key: str, seconds: float) -> None:
        clip = folder / f"{name}-{key}.mp4"
        if clip.exists():
            length = min(seconds, duration(ffmpeg, clip))
            v = add_input(["-t", f"{length}", "-i", str(clip)])
        elif final:
            skipped.append(key)
            return
        else:
            placeholders.append(key)
            length = seconds
            v = add_input(["-loop", "1", "-framerate", "30", "-t", f"{length}", "-i", str(cards / f"{name}-placeholder-{key}.png")])
        t = add_input(["-loop", "1", "-framerate", "30", "-t", f"{length}", "-i", str(cards / f"{name}-{key}.png")])
        filters.extend([
            f"[{v}:v]{cover},setpts=PTS-STARTPTS[{key}0]",
            f"[{t}:v]format=rgba,fade=in:st=0.25:d=0.45:alpha=1,fade=out:st={length - FADE - 0.3:.3f}:d=0.3:alpha=1[{key}1]",
            f"[{key}0][{key}1]overlay=0:0:shortest=1,format=yuv420p[{key}]",
        ])
        segments.append((key, length))

    add_shot("hook", HOOK_SECONDS)
    a = add_input(["-i", str(app)])
    filters.append(f"[{a}:v]fps=30,setsar=1,format=yuv420p,setpts=PTS-STARTPTS[app]")
    segments.append(("app", duration(ffmpeg, app)))
    add_shot("payoff", PAYOFF_SECONDS)
    o = add_input(["-loop", "1", "-framerate", "30", "-t", f"{OUTRO_SECONDS}", "-i", str(cards / f"{name}-outro.png")])
    filters.append(f"[{o}:v]fps=30,setsar=1,format=yuv420p[outro]")
    segments.append(("outro", OUTRO_SECONDS))

    # Une los tramos con fundidos de FADE segundos.
    current, elapsed = segments[0][0], segments[0][1]
    for i, (label, length) in enumerate(segments[1:], start=1):
        out_label = "v" if i == len(segments) - 1 else f"x{i}"
        filters.append(f"[{current}][{label}]xfade=transition=fade:duration={FADE}:offset={elapsed - FADE:.3f}[{out_label}]")
        current, elapsed = out_label, elapsed + length - FADE
    graph = ";".join(filters)
    video = folder / f"mievento-{name}-9x16.mp4"
    subprocess.run(
        [ffmpeg, "-y", "-loglevel", "error", *inputs, "-filter_complex", graph, "-map", "[v]", "-an",
         "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "30",
         "-movflags", "+faststart", str(video)],
        check=True,
    )
    note = f" (marcador en: {', '.join(placeholders)})" if placeholders else ""
    note += f" (sin toma: {', '.join(skipped)})" if skipped else ""
    print(f"{video} · {elapsed:.1f} s{note}")


if __name__ == "__main__":
    main()
