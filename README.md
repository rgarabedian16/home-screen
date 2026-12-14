# Home Screen

A kitchen display for home with several screens. It starts on a menu page, and each screen has its own file.

## Files

| File | What it is |
|---|---|
| `index.html` | **Home** menu: the page that opens first, with a button for each screen |
| `flights.html` | **Flights** screen: planes flying near home (radar, featured flight with route, altitude, speed, aircraft type and photo, and a list of everything in range) |
| `weather.html` | **Weather** screen: live radar, current conditions, weather alerts, the next 8 hours and a 5-day forecast |
| `sports.html` | **Sports** screen: your teams (live score, today's final, or next game with record), today's scores across the leagues you follow, and a rotating news ticker with your teams' headlines first. Change teams and leagues in its **Settings**. |
| `display.html` | **Display mode**: shows Flights, Weather and Sports one after the other on a timer. Swipe left/right (or use the arrow keys or the dots at the bottom) to switch yourself. Pause, and how long each screen stays up, are in the bar at the bottom. It waits while a settings box is open. |
| `screens.js` | Lets the Flights and Weather screens work inside Display mode (swipes, tabs, full screen) |
| `location.js` | The shared **Location** box. Every screen uses one location, and you can change it from any screen by tapping the location box at the top. |
| `server.py` | Small helper program that serves the screens and fetches the flight and sports data. Those sites don't allow web pages to call them directly, so the helper does it for the page. Needs only Python 3. |
| `start-windows.bat` | Double-click launcher for Windows |

Every screen has Home / Flights / Weather / Sports buttons at the top to move between them. All screens share one saved location: tap the location box at the top of any screen to change it (search an address, city or ZIP, use the device's location, or type coordinates).

## Run it on a Windows computer

1. Install **Python 3** from the Microsoft Store (free, one time).
2. On this GitHub page click **Code → Download ZIP**, then unzip it somewhere (e.g. Documents).
3. Double-click **start-windows.bat**. Your browser opens **http://localhost:8000** on the Home menu.
4. Tap the location box (under the date on Home) and search for your address.

Keep the black window open while you use it; close it to stop.

## Run it on a Raspberry Pi (kitchen display)

```bash
git clone https://github.com/rgarabedian16/home-screen.git
cd home-screen
python3 server.py
```

Then open http://localhost:8000 in Chromium. (Auto-start on boot in full-screen kiosk mode: steps to come once the Pi is set up.)

## Flights settings (saved on each device)

Radius, minimum/maximum altitude, hide planes on the ground, refresh rate, and the **Featured plane** mode:
- **Mix it up** (default): rotates through planes, favouring international flights, wide-body jets, military and unusual aircraft, never the same airline twice in a row
- **Most interesting**: stays on the most unusual plane in range
- **Always closest**: the nearest plane

## Data sources

- Flights: adsb.lol (backups: airplanes.live, adsb.fi) · Routes: adsbdb · Photos: Planespotters.net (photographer credited on screen) · Place names: OpenStreetMap Nominatim
- Sports: ESPN's public scores and news feed (unofficial, so it may need a fix now and then)
- Weather: Open-Meteo (forecast) · RainViewer (radar) · National Weather Service (alerts) · Map: Esri (dark gray canvas)

The GitHub Pages copy can show the Home and Weather screens, but not live planes, because it has no helper behind it. For flights, run it on your computer or the Pi as above.
