# Modele 3D — Ziemia i Łuk: Droga (Sagami, 1180–1185)

Pliki:
- `chata.glb`: chata chłopska. Słupy wkopane w ziemię, glina na plecionce z deskami u dołu, strzecha irimoya z otworem dymnym, mata *mushiro* zamiast drzwi, okienko z listew (bez papieru i szkła).
- `dwor.glb`: *yakata* drobnego wojownika. Fosa, wał ziemny, parkan z desek, brama z wieżyczką (*yaguramon*) i tarczami *tate*, mostek, dom główny na palach z werandą i dachem z desek, stajnia, studnia.
- `bohater.glb`: 13-letni syn chłopa, sługa (*genin*). Ubiór: kosode z konopi zapięte lewą połą na prawej (kształt „y”), pasek ze sznura, *kukuri-bakama* w indygo, owijki *habaki*, sandały *ashinaka*. Włosy związane z tyłu, bez eboshi (jeszcze przed *genpuku*), bez golenia czubka głowy (to zwyczaj dopiero z Sengoku). Model jest podzielony na części (tułów, ręce, nogi), żeby gra mogła je animować.
- `bohater_mixamo.fbx`: ta sama postać w T-pozie, jedna siatka, 1,55 m wzrostu, przodem do -Z, bez szkieletu.
- `modele.blend`: plik źródłowy, `podglad_*.png`: podglądy z Blendera.

Skrypty są w `..\zrodla\`.

## Jak przebudować modele w swoim Blenderze
```
"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python ..\zrodla\modele.py -- .
```
Skrypt tworzy wszystkie pliki od nowa.

## Mixamo
1. Na mixamo.com wybierz Upload Character i wskaż `bohater_mixamo.fbx`.
2. Postaw markery: broda, nadgarstki, łokcie, kolana, pachwina. Skeleton LOD ustaw na „No Fingers” (dłonie są w kształcie rękawicy).
3. Wybierz animacje (Walking, Idle, Running, Bow…) i pobierz je jako FBX, „With Skin”.
4. Odeślij pliki, a podepnę je do gry przez `AnimationMixer` w miejsce prostego machania rękami i nogami.

Z Blendera bez wiersza poleceń: zakładka Scripting → konsola Pythona → `exec(open(r"D:\Aplikacje Claude\Gry\Gra1_Droga_3D\zrodla\sprawdz_godot.py", encoding="utf-8").read())` (Godot + przebudowa modeli do `modele_pc`).
