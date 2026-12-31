# Open work

What is open, and who can do it. Finished work is in the [changelog](../CHANGELOG.md).

## 3D assembly page

| What                                                                                                 | Who                       |
| ---------------------------------------------------------------------------------------------------- | ------------------------- |
| Try the page on a real middling Android phone and on an iPhone: smoothness, two-finger zoom, battery | The owner, with the phone |
| Read the fifteen steps once as a person who has built PCs, and say where the wording is off          | The owner                 |
| Add screenshots of the page to the README once it is live                                            | Anyone, after the release |
| Draw the Intel LGA socket and the AM4 pin grid as options: the scene shows an AM5-style socket only  | Anyone, code in `scene/`  |
| Draw a 360 mm radiator: today every liquid cooler is shown as 240 mm                                 | Anyone, code in `scene/`  |

## Prices

| What                                                                                                                                                                                                     | Who                                                |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| 24 of 101 parts show no price: the last search of 2026-12-31 found too few sure offers for them. A search by the code of the manufacturer would find more, and it uses up searches of the free plan      | The owner decides, then anyone, code in `scripts/` |
| Four prices are older and stop being shown after 2027-01-05: `fury-beast-16-5600`, `nv3-1tb`, `wd-blue-4tb-hdd`, `system-power-11-550`. The refresh of 3 January looks for them first; check that it did | Anyone, after 3 January                            |

## Diagrams

| What                                                                                                                                                                             | Who    |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| `boardLayout.ts` and the home page drawing label the long side of the ATX board as horizontal. On a real board 305 mm runs along the rear edge and 244 mm goes towards the front | Anyone |
