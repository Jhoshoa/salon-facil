"""Lista las tomas de Higgsfield de cada publico (audiences.json), listas para generar.

    python3 promo/higgsfield_shots.py              # que falta y donde va cada archivo
    python3 promo/higgsfield_shots.py --json       # los pedidos completos (modelo, parametros, prompt)
    python3 promo/higgsfield_shots.py propietario  # solo un publico

Cada toma se genera con el conector de Higgsfield (o en higgsfield.ai) con exactamente el
modelo, los parametros y el prompt que salen aqui, y el MP4 se guarda con el nombre indicado.
Despues: python3 promo/assemble.py <publico>.

Para cuidar los creditos: primero una toma de prueba, despues los ganchos (deciden si la gente
sigue mirando) y al final los cierres. Si una toma sale mal, se repite solo esa.
"""

import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DATA = json.loads((HERE / "audiences.json").read_text(encoding="utf-8"))
DEFAULTS = DATA["_shot_defaults"]
ORDER = ["hook", "payoff"]


def shots(only: str | None):
    for key in ORDER:
        for name, audience in DATA["audiences"].items():
            if only and name != only:
                continue
            shot = audience["shots"][key]
            target = HERE / "output" / name / f"{name}-{key}.mp4"
            yield {
                "id": f"{name}-{key}",
                "audience": audience["label"],
                "model": shot.get("model", DEFAULTS["model"]),
                "params": {
                    "aspect_ratio": DEFAULTS["aspect_ratio"],
                    "duration": shot.get("duration", DEFAULTS["duration"]),
                    "resolution": DEFAULTS["resolution"],
                    "generate_audio": DEFAULTS["generate_audio"],
                },
                "prompt": f"{shot['prompt']} {DEFAULTS['style']}",
                "caption": shot["caption"][1].replace("<br>", " ").replace("<em>", "").replace("</em>", ""),
                "file": str(target.relative_to(HERE.parent)),
                "done": target.exists(),
            }


def main() -> None:
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    items = list(shots(args[0] if args else None))
    if "--json" in sys.argv:
        print(json.dumps(items, ensure_ascii=False, indent=2))
        return
    for item in items:
        mark = "listo " if item["done"] else "falta "
        print(f"{mark} {item['id']:<24} {item['params']['duration']} s  {item['file']}")
        print(f"        texto: {item['caption']}")
    pending = sum(not i["done"] for i in items)
    print(f"\n{pending} de {len(items)} tomas por generar")


if __name__ == "__main__":
    main()
