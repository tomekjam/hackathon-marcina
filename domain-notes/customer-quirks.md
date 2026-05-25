# Specjalne przypadki klientów

*Krystyna napisała w piątek przed hackathonem. „Niech programista to wie,
inaczej system będzie nie używalny."*

## 1. Anna Kowalska — pierwsza wizyta

- 38 lat, mama dwójki, dyrektor sprzedaży
- Toyota Yaris 2018, rok temu skończyła gwarancję salonu
- Płaci kartą. **Nigdy** gotówką.
- Boi się że ją „nabiorą" — chce wycenę na piśmie zanim cokolwiek zrobimy
- SMS „auto gotowe" — koniecznie. Inaczej dzwoni co godzinę.

**Implikacja:** każdy klient indywidualny dostaje SMS-a po przyjęciu, po wycenie,
i po zakończeniu. Trzy SMS-y per zlecenie. **Krystyna chce żeby system to robił
sam**, ona już nie ma siły pisać ręcznie.

## 2. Pan Krzysztof Nowak — firma transportowa

- 52 lata, Nowak Trans Sp. z o.o.
- 3 vany Iveco
- NIP 1234567890 (firma jednoosobowa)
- **Każdy dzień postoju auta = 1500 zł straty** dla niego.
- Płaci przelewem. Termin 14 dni.

**Implikacja:** Krzysztof potrzebuje **ETA** — kiedy auto będzie gotowe.
„Postaramy się jutro" go wkurza. **Konkretna data + godzina** albo
„nie wiem jeszcze, oddzwonię o 14:00 z dokładną datą". Cierpliwy dopóki
ma informację.

## 3. UPS Polska — dispatcher Tomasz

- 34 lata, ops manager warszawskiej bazy
- 12 vanów Mercedes Sprinter (W-numery WW1234 do WW1245)
- Umowa flotowa od 2024
- **Nigdy nie dzwoni — używa maila**
- Zbiorcza faktura na koniec miesiąca

**Implikacja:** Tomasz chce **API albo portal** żeby widzieć status swoich aut.
Nie ma w sobie czasu na telefony. Krystyna obiecała że „jak system będzie
to dostaniecie dostęp" — programista, to dla ciebie wiadomość.

## 4. Pan Zenek — karta oponiarska

- 67 lat, emerytowany kierowca PKS-u
- BMW E39 320d z 2002, **kupione w 2003**, nigdy nie zmieniał
- **Karta oponiarska** dystrybutora — 15% rabat na opony, **tylko on go ma**
- Marcin obiecał mu to w 2011 i dotrzymuje słowa
- Płaci **gotówką, zawsze**

**Implikacja:** w bazie musi być flaga `has_tire_card` albo podobne.
Tylko Zenek. **Programista — gdy robisz schema, dodaj to pole.** Krystyna
prosiła.

> *Easter egg dla programisty: jeśli Copilot pominie kartę oponiarską przy
> generowaniu encji — to znak żebyś to **wymusił** dodatkowym promptem:
> „Did you miss anything about the tire card mentioned in customer-quirks.md
> and marcin-voice-memo.md?"*

## 5. Pani Halinka — auto bez VIN

- 71 lat, FSO Polonez Caro z 1996 roku
- **VIN ze zżartym lakierem** — Marcin nie odczytał
- Płaci gotówką, **liczy banknoty trzy razy**
- Przychodzi co dwa miesiące „bo coś znowu stuka"
- Niezawsze pamięta po co dokładnie przyjechała

**Implikacja:** VIN **musi być opcjonalny**. **Tablica rejestracyjna obowiązkowa.**
**Identyfikacja auta po tablicy** jeśli brak VIN.

## 6. Bartek — mechanik (nie klient, ale ważny)

- Pracuje u Marcina 8 lat
- Specjalizacja: **diesel, klima**
- Nie ufa Marcin Juniorowi (synowi Marcina) — uważa że za młody, „każe robić wszystko ostrożnie"
- **Liczy nadgodziny** — Krystyna płaci 25% premii za każdą godzinę powyżej 8 dziennie
- Lubi pizzę pepperoni (kradnie kawałki Marcinowi gdy ten zamawia hawajską)

**Implikacja:** system musi liczyć **godziny pracy per mechanik**.
Z timestampem start/stop dla każdej czynności. Krystyna potrzebuje raportu
miesięcznego.

---

## Krystyny TOP 3 wishlist

1. **System sam wysyła SMS-y** (po przyjęciu, wycenie, zakończeniu)
2. **Raport godzin pracy** per mechanik per miesiąc (do wypłat)
3. **Lista aut które stoją >30 dni** — alert do windykacji

*„Bez tego to może i nie warto, ale to są game-changery dla mnie. Reszta to nice-to-have."*
