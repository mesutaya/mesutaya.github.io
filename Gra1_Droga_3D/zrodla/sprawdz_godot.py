# Uruchom w konsoli Pythona Blendera:
# exec(open(r"D:\Aplikacje Claude\Gry\Gra1_Droga_3D\zrodla\sprawdz_godot.py", encoding="utf-8").read())
# Szuka Godota, czyta wersję, sprawdza szablony eksportu Web i (w osobnym procesie)
# przebudowuje modele tym Blenderem. Niczego nie instaluje ani nie usuwa.
import os, sys, re, subprocess, json, glob, time, shutil
import bpy
GRA = r"D:\Aplikacje Claude\Gry\Gra1_Droga_3D"
OUT = os.path.join(GRA, "godot_info.txt")
L = []
def log(*a):
    s = " ".join(str(x) for x in a); L.append(s); print(s)
log("Czas:", time.strftime("%Y-%m-%d %H:%M:%S"))
log("Blender:", bpy.app.version_string, "|", bpy.app.binary_path, "| Python", sys.version.split()[0])

home = os.path.expanduser("~"); la = os.environ.get("LOCALAPPDATA", ""); ad = os.environ.get("APPDATA", "")
roots = [os.path.join(home, d) for d in ("Desktop", "Downloads", "Documents", "OneDrive", "scoop", "Apps", "Programs")]
roots += [os.path.join(la, "Programs"), os.path.join(la, "Microsoft", "WinGet", "Packages"), os.path.join(la, "Godot"),
          r"C:\Program Files", r"C:\Program Files (x86)", r"C:\Godot", r"C:\Tools", r"C:\Games",
          r"C:\Program Files (x86)\Steam\steamapps\common", r"D:\\"]
SKIP = {"windows", "$recycle.bin", "system volume information", "node_modules", ".git", "appdata", "winsxs"}
found = set()
for r in roots:
    if not os.path.isdir(r): continue
    base = r.rstrip("\\").count("\\")
    for dp, dn, fn in os.walk(r):
        if dp.count("\\") - base >= 4: dn[:] = []
        dn[:] = [d for d in dn if d.lower() not in SKIP]
        for f in fn:
            if f.lower().startswith("godot") and f.lower().endswith(".exe"):
                found.add(os.path.join(dp, f))
w = shutil.which("godot") or shutil.which("godot4")
if w: found.add(w)
log("Znalezione pliki Godota:", len(found))
for exe in sorted(found):
    try:
        p = subprocess.run([exe, "--version"], capture_output=True, text=True, timeout=25,
                           creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
        v = (p.stdout or p.stderr).strip().splitlines()
        log(" ", exe, "->", v[-1] if v else "(brak odpowiedzi)")
    except Exception as e:
        log(" ", exe, "-> błąd:", e)

tdir = os.path.join(ad, "Godot", "export_templates")
log("Szablony eksportu:", tdir, "istnieje" if os.path.isdir(tdir) else "BRAK")
if os.path.isdir(tdir):
    for v in sorted(os.listdir(tdir)):
        web = [os.path.basename(x) for x in glob.glob(os.path.join(tdir, v, "web*")) + glob.glob(os.path.join(tdir, v, "webassembly*"))]
        log("  wersja", v, "| web:", ", ".join(web) if web else "BRAK")
for exe in sorted(found):   # tryb samowystarczalny (._sc_ obok exe)
    d = os.path.dirname(exe)
    if os.path.exists(os.path.join(d, "._sc_")) or os.path.exists(os.path.join(d, "_sc_")):
        log("  tryb przenośny:", d, "| szablony:", os.listdir(os.path.join(d, "editor_data", "export_templates")) if os.path.isdir(os.path.join(d, "editor_data", "export_templates")) else "BRAK")

# przebudowa modeli w osobnym procesie Blendera (bieżąca scena zostaje nietknięta)
src = os.path.join(GRA, "zrodla", "modele.py"); dst = os.path.join(GRA, "modele_pc")
try:
    t = time.time()
    p = subprocess.run([bpy.app.binary_path, "--background", "--factory-startup", "--python", src, "--", dst],
                       capture_output=True, text=True, timeout=300, creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
    ok = [l for l in p.stdout.splitlines() if l.startswith("OK")]
    err = [l for l in (p.stdout + p.stderr).splitlines() if "Error" in l or "Traceback" in l]
    log("Modele na tym Blenderze:", "OK" if ok else "BŁĄD", "(%.1f s)" % (time.time() - t), ok[-1] if ok else "")
    for l in err[:15]: log("  ", l)
    for f in sorted(os.listdir(dst)) if os.path.isdir(dst) else []:
        log("  ", f, os.path.getsize(os.path.join(dst, f)), "B")
except Exception as e:
    log("Modele: błąd uruchomienia:", e)

open(OUT, "w", encoding="utf-8").write("\n".join(L) + "\n")
print("ZAPISANO:", OUT)
