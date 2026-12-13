<h3 align="center">PATHORA</h3>

<h3 align="center">Stop planning. Start wandering.</h3>

<p align="center">
  Name a city and how many days you have.<br>
  Get a day-by-day route with times, a map and places worth the walk.
</p>

<p align="center">
  <img src="docs/screenshots/plan.png" width="31%" alt="A day-by-day plan for Kraków with start times and walking minutes">
  &nbsp;
  <img src="docs/screenshots/map.png" width="31%" alt="Day 1 on a map as numbered stops joined by a dashed line">
  &nbsp;
  <img src="docs/screenshots/place.png" width="31%" alt="Wawel Cathedral with a photo and a short description">
</p>

<p align="center">
  <b>No account · No ads · Your trips stay on your phone</b>
</p>

<p align="center">
  <a href="../../releases/latest"><b>Download for Android</b></a>
</p>

### Three steps to a trip

**1. Pick** your cities, one or a whole chain across countries.<br>
**2. Tune** the pace, the way you get around and what you love.<br>
**3. Go.** Nearby places land on the same day, already in order.

### Made for real holidays

**Changed your mind?** Move, pin or drop any stop.<br>
**Travelling together?** Send the plan as text, a trip file or GPX.<br>
**No signal?** Saved plans still open.<br>
**Your way:** light or dark, in English, Deutsch, Polski or Dansk.

<details>
<summary><b>Run it yourself</b></summary>

<br>

Expo SDK 58, React Native, TypeScript. It needs a native build (SQLCipher and MapLibre are not in Expo Go), and Android needs Android Studio. So far it has been tried on the iOS Simulator only; the Android APK from Releases has not been tried on a device.

```bash
npm install
```

```bash
npm run ios
```

```bash
npm run android
```

```bash
npm test
```

</details>

<details>
<summary><b>Good to know</b></summary>

<br>

- Travel times are estimates. Check timetables and opening hours.
- Offline, the map shows only areas you have already viewed.
- Trips are encrypted on the device. City searches and map areas are sent to the services below. Exported files are not encrypted.

</details>

<sub>Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · tiles <a href="https://openfreemap.org">OpenFreeMap</a> · places <a href="https://www.wikidata.org">Wikidata</a> · text <a href="https://www.wikipedia.org">Wikipedia</a> (CC BY-SA) · photos <a href="https://commons.wikimedia.org">Wikimedia Commons</a> · search <a href="https://photon.komoot.io">Photon</a>. Cathedral photo: Jakub Hałun, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.</sub>
