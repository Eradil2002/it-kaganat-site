"""Еженедельный розыгрыш IT Kaganat: рендерит карусель (3 слайда) и сторис с датой итогов.
Использование: python3 generate.py 2026-12-19 [папка_вывода]
Нужен Playwright (chromium)."""
import sys, pathlib, datetime, tempfile, shutil
from playwright.sync_api import sync_playwright

MONTHS = ["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"]
HERE = pathlib.Path(__file__).resolve().parent

def caption(end_h):
    return f"""🎁 РОЗЫГРЫШ: напечатаем вашу идею на 3D-принтере!

Брелок с логотипом, фигурка, подставка, деталь или подарок близкому — придумайте, а мы смоделируем и напечатаем. Бесплатно для одного победителя.

Как участвовать:
1️⃣ Подпишитесь на @it_kaganat
2️⃣ Поставьте лайк этому посту
3️⃣ Отметьте в комментариях двух друзей. Каждый новый комментарий с другими друзьями — ещё один шанс
⭐ Бонус: репост в сторис с отметкой @it_kaganat

🏆 Приз: одно изделие до 15 см, пластик PLA, один цвет. Поможем сделать 3D-модель по эскизу, фото или описанию. Самовывоз в Бишкеке или доставка по городу.

📅 Итоги — {end_h} в 20:00 в сторис, победителя выберем случайно.

Профиль участника должен быть открыт, аккаунты-боты не участвуют. Победитель отвечает в директ в течение 48 часов, иначе выберем другого. Розыгрыш проводит IT Kaganat и не связан с Instagram и Meta.

#розыгрыш #3dпечать #бишкек #кыргызстан #itkaganat #3dprinting #подарок
"""

def main():
    end = datetime.date.fromisoformat(sys.argv[1])
    out = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "out").resolve()
    out.mkdir(parents=True, exist_ok=True)
    end_h = f"{end.day} {MONTHS[end.month-1]}"
    tmp = pathlib.Path(tempfile.mkdtemp())
    shutil.copy(HERE / "base.css", tmp / "base.css")
    specs = [("s1", 1080, 1350, "Розыгрыш 1 обложка"), ("s2", 1080, 1350, "Розыгрыш 2 условия"),
             ("s3", 1080, 1350, "Розыгрыш 3 приз"), ("story", 1080, 1920, "Розыгрыш сторис")]
    with sync_playwright() as p:
        b = p.chromium.launch()
        for name, w, h, title in specs:
            html = (HERE / f"{name}.html").read_text(encoding="utf-8")
            html = html.replace("{{END_FULL}}", f"{end_h} в 20:00").replace("{{END}}", end_h)
            (tmp / f"{name}.html").write_text(html, encoding="utf-8")
            pg = b.new_page(viewport={"width": w, "height": h})
            pg.goto((tmp / f"{name}.html").as_uri()); pg.wait_for_timeout(200)
            pg.screenshot(path=str(out / f"{title} {end.isoformat()}.png"))
        b.close()
    (out / f"Текст поста {end.isoformat()}.txt").write_text(caption(end_h), encoding="utf-8")
    print(out)

if __name__ == "__main__":
    main()
