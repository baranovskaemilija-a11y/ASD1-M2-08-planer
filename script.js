const formularz = document.getElementById("formularz-zadania"); // Pobiera formularz z HTML.
const lista = document.getElementById("lista-zadan"); // Pobiera listę aktywnych zadań.
const listaUkonczonych = document.getElementById("lista-ukonczonych"); // Pobiera listę ukończonych zadań.
const dataOdniesienia = document.getElementById("data-odniesienia"); // Pobiera pole daty odniesienia.
const sumaMinut = document.getElementById("suma-minut"); // Pobiera miejsce na sumę minut.

const zadania = []; // Tworzy pustą tablicę wszystkich zadań.
const zadaniaWedlugWiersza = new WeakMap(); // Łączy elementy HTML z obiektami zadań.

function obliczPozostaleMinuty(zadanie) { // Oblicza pozostały czas jednego zadania.
    if (zadanie.zakonczone) { // Sprawdza, czy zadanie jest ukończone.
        return 0; // Dla ukończonego zadania zwraca zero minut.
    }

    return Math.max(0, zadanie.planowaneMinuty - zadanie.wykonaneMinuty); // Odejmuje wykonany czas, bez wyniku ujemnego.
}

function aktualizujSumeMinut() { // Aktualizuje łączny pozostały czas.
    let suma = 0; // Zaczyna liczenie od zera.

    for (const zadanie of zadania) { // Przechodzi przez wszystkie zadania.
        suma += obliczPozostaleMinuty(zadanie); // Dodaje pozostałe minuty danego zadania.
    }

    sumaMinut.textContent = `Łącznie zostało: ${suma} min`; // Wyświetla sumę na stronie.
}

function wstawDoListy(pozycja, zadanie) { // Wstawia zadanie we właściwym miejscu listy.
    for (const wiersz of lista.children) { // Przegląda elementy aktywnej listy.
        const inneZadanie = zadaniaWedlugWiersza.get(wiersz); // Pobiera zadanie powiązane z elementem HTML.

        const kolejnosc = // Oblicza, które zadanie powinno znaleźć się wcześniej.
            zadanie.termin.localeCompare(inneZadanie.termin) || // Najpierw porównuje terminy.
            inneZadanie.priorytet - zadanie.priorytet || // Przy równych terminach wybiera większy priorytet.
            zadanie.id - inneZadanie.id; // Przy dalszym remisie wybiera mniejsze ID.

        if (kolejnosc < 0) { // Jeśli nowe zadanie powinno być wcześniej.
            lista.insertBefore(pozycja, wiersz); // Wstawia je przed aktualnie sprawdzanym elementem.
            return; // Kończy funkcję po wstawieniu.
        }
    }

    lista.appendChild(pozycja); // Jeśli nie znalazło wcześniejszego miejsca, dodaje na końcu.
}

formularz.addEventListener("submit", function (zdarzenie) { // Reaguje na wysłanie formularza.
    zdarzenie.preventDefault(); // Zapobiega domyślnemu przeładowaniu strony.

    const nazwa = document.getElementById("nazwa").value.trim();
    if (nazwa === "") {
        alert("Wpisz nazwę zadania.");
        return;
    }

    const zadanie = { // Tworzy obiekt opisujący zadanie.
        id: zadania.length + 1, // Nadaje kolejny numer.
        nazwa,
        termin: document.getElementById("termin").value, // Pobiera termin.
        priorytet: Number(document.getElementById("priorytet").value), // Pobiera priorytet jako liczbę.
        planowaneMinuty: document.getElementById("planowane-minuty").valueAsNumber, // Pobiera planowany czas jako liczbę.
        wykonaneMinuty: 0, // Początkowo wykonano zero minut.
        zakonczone: false // Początkowo zadanie nie jest ukończone.
    };

    zadania.push(zadanie); // Dodaje zadanie do tablicy.

    const pozycja = document.createElement("tr");
    zadaniaWedlugWiersza.set(pozycja, zadanie);

    const nazwaKomorka = pozycja.insertCell();
    pozycja.insertCell().textContent = zadanie.termin;
    pozycja.insertCell().textContent = zadanie.priorytet;
    pozycja.insertCell().textContent = zadanie.planowaneMinuty;
    const minutyKomorka = pozycja.insertCell();
    const pozostaleKomorka = pozycja.insertCell();
    const akcjeKomorka = pozycja.insertCell();

    const ukonczone = document.createElement("li");
    ukonczone.append(zadanie.nazwa + " ");

    function aktualizujOpis() {
        const zalegle = !zadanie.zakonczone &&
            dataOdniesienia.value !== "" &&
            zadanie.termin < dataOdniesienia.value;

        nazwaKomorka.textContent = zalegle ? zadanie.nazwa + " (zaległe)" : zadanie.nazwa;
        pozostaleKomorka.textContent = obliczPozostaleMinuty(zadanie);
    }

    dataOdniesienia.addEventListener("change", aktualizujOpis); // Odświeża opis po zmianie daty.

    const etykieta = document.createElement("label"); // Tworzy podpis pola minut.
    etykieta.textContent = "Wykonane minuty: "; // Ustawia treść podpisu.

    const poleMinut = document.createElement("input"); // Tworzy pole do wpisywania minut.
    poleMinut.type = "number"; // Ustawia pole liczbowe.
    poleMinut.min = "0"; // Nie dopuszcza wartości mniejszych od zera.
    poleMinut.step = "1"; // Ustawia krok wartości na jedną minutę.
    poleMinut.required = true; // Pole nie może być puste.
    poleMinut.value = zadanie.wykonaneMinuty; // Wyświetla zapisany wykonany czas.

    poleMinut.addEventListener("change", function () { // Reaguje na zatwierdzoną zmianę minut.
        if (!poleMinut.reportValidity()) { // Sprawdza, czy wpisana wartość jest nieprawidłowa.
            poleMinut.value = zadanie.wykonaneMinuty; // Przywraca poprzednią wartość.
            return; // Przerywa obsługę błędnej zmiany.
        }

        zadanie.wykonaneMinuty = poleMinut.valueAsNumber; // Zapisuje nową liczbę minut.
        aktualizujOpis(); // Aktualizuje opis zadania.
        aktualizujSumeMinut(); // Aktualizuje łączny pozostały czas.
    });

    etykieta.appendChild(poleMinut); // Umieszcza pole minut w jego podpisie.

    const poleUkonczone = document.createElement("input"); // Tworzy pole oznaczania ukończenia.
    poleUkonczone.type = "checkbox"; // Ustawia typ pola do zaznaczania.

    const etykietaUkonczone = document.createElement("label"); // Tworzy podpis checkboxa.
    etykietaUkonczone.append(" Ukończone ", poleUkonczone); // Dodaje tekst i checkbox do podpisu.

    poleUkonczone.addEventListener("change", function () { // Reaguje na zmianę zaznaczenia.
        zadanie.zakonczone = poleUkonczone.checked; // Zapisuje, czy zadanie jest ukończone.

        if (zadanie.zakonczone) { // Jeśli zadanie ukończono.
            ukonczone.append(etykietaUkonczone);
            listaUkonczonych.append(ukonczone);
            pozycja.remove();
        } else { // Jeśli cofnięto ukończenie.
            akcjeKomorka.append(etykietaUkonczone);
            ukonczone.remove();
            wstawDoListy(pozycja, zadanie);
        }

        aktualizujOpis(); // Odświeża opis zadania.
        aktualizujSumeMinut(); // Przelicza sumę pozostałych minut.
    });

    minutyKomorka.append(etykieta);
    akcjeKomorka.append(etykietaUkonczone);
    aktualizujOpis(); // Tworzy początkowy opis.
    wstawDoListy(pozycja, zadanie); // Dodaje element do aktywnej listy.
    aktualizujSumeMinut(); // Aktualizuje sumę po dodaniu zadania.

    formularz.reset(); // Przywraca domyślne wartości formularza.
});