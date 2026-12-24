document.addEventListener("DOMContentLoaded", function () {

    //--- Яндекс Карты API

    const mapElement = document.getElementById("cityMap");

    const places = [
        {
            name: "Государственный Эрмитаж",
            address: "Дворцовая площадь, 2",
            coordinates: [30.3146, 59.9398]
        },
        {
            name: "Исаакиевский собор",
            address: "Исаакиевская площадь",
            coordinates: [30.3061, 59.9343]
        },
        {
            name: "Петропавловская крепость",
            address: "Заячий остров",
            coordinates: [30.3167, 59.9500]
        },
        {
            name: "Казанский собор",
            address: "Казанская площадь",
            coordinates: [30.3241, 59.9343]
        },
        {
            name: "Спас на Крови",
            address: "Набережная канала Грибоедова",
            coordinates: [30.3286, 59.9400]
        }
    ];

    function showMapError(message) {
        if (!mapElement) return;

        mapElement.innerHTML = "";

        const error = document.createElement("div");
        error.className = "map-error";
        error.textContent = message;

        mapElement.appendChild(error);
    }

    async function initYandexMap() {
        if (!mapElement) return;

        if (typeof ymaps3 === "undefined") {
            showMapError("Не удалось загрузить Яндекс Карты. Проверьте подключение API и ключ.");
            return;
        }

        try {
            await ymaps3.ready;

            const {
                YMap,
                YMapDefaultSchemeLayer,
                YMapDefaultFeaturesLayer,
                YMapMarker,
                YMapFeature
            } = ymaps3;

            const map = new YMap(mapElement, {
                location: {
                    center: [30.3231, 59.9386],
                    zoom: 13
                }
            });

            map.addChild(new YMapDefaultSchemeLayer());
            map.addChild(new YMapDefaultFeaturesLayer());

            const routeCoordinates = places.map(place => place.coordinates);

            //--- Линия маршрута
            const route = new YMapFeature({
                id: "petersburg-walking-route",
                geometry: {
                    type: "LineString",
                    coordinates: routeCoordinates
                },
                style: {
                    stroke: [{ color: "#1769c2", width: 4 }]
                }
            });

            map.addChild(route);

            //--- Карточка метки
            function showPlaceInfo(place, number) {
                const oldInfo = mapElement.querySelector(".map-place-info");

                if (oldInfo) {
                    oldInfo.remove();
                }

                const info = document.createElement("div");
                info.className = "map-place-info";

                const close = document.createElement("button");
                close.className = "map-info-close";
                close.type = "button";
                close.setAttribute("aria-label", "Закрыть");
                close.textContent = "×";

                close.addEventListener("click", function () {
                    info.remove();
                });

                const title = document.createElement("b");
                title.textContent = place.name;

                const address = document.createElement("span");
                address.textContent = place.address;

                const numberText = document.createElement("small");
                numberText.textContent = "Достопримечательность №" + number;

                info.append(close, title, address, numberText);
                mapElement.appendChild(info);
            }

            //--- Метки
            places.forEach(function (place, index) {
                const markerElement = document.createElement("button");

                markerElement.type = "button";
                markerElement.className = "yandex-map-marker";
                markerElement.textContent = String(index + 1);
                markerElement.title = place.name;
                markerElement.setAttribute("aria-label", place.name);

                markerElement.addEventListener("click", function () {
                    showPlaceInfo(place, index + 1);
                });

                const marker = new YMapMarker(
                    {
                        coordinates: place.coordinates
                    },
                    markerElement
                );

                map.addChild(marker);
            });

            //--- Автоматическое масштабирование карты
            const longitudes = routeCoordinates.map(point => point[0]);
            const latitudes = routeCoordinates.map(point => point[1]);

            const minLon = Math.min(...longitudes);
            const maxLon = Math.max(...longitudes);
            const minLat = Math.min(...latitudes);
            const maxLat = Math.max(...latitudes);

            map.setLocation({
                bounds: [
                    [minLon - 0.006, minLat - 0.004],
                    [maxLon + 0.006, maxLat + 0.004]
                ],
                duration: 300
            });

            window.addEventListener("resize", function () {
                map.update({
                    location: {
                        center: [30.3231, 59.9386],
                        zoom: 13
                    }
                });
            });

        } catch (error) {
            console.error("Ошибка Яндекс Карт:", error);

            showMapError(
                "Карта не загрузилась. Проверьте API-ключ и ограничения доступа в кабинете Яндекса."
            );
        }
    }

    initYandexMap();


    //--- Сезоны

    const seasons = {
        spring: {
            title: "Весна в Петербурге",
            text: "Город постепенно просыпается, а прогулки по паркам и набережным становятся особенно приятными.",
            imageText: "Весенний Петербург",
            image: "images/season-spring-garden.jpg",
        },

        summer: {
            title: "Лето в Петербурге",
            text: "Лето — время белых ночей, прогулок по набережным и наблюдения за разводными мостами.",
            imageText: "Летний Петербург",
            image: "images/season-summer-bridges.jpg",
        },

        autumn: {
            title: "Осень в Петербурге",
            text: "Осенью город приобретает особенную атмосферу. Парки окрашиваются в золотые цвета.",
            imageText: "Осенний Петербург",
            image: "images/season-autumn-park.jpg",
        },

        winter: {
            title: "Зима в Петербурге",
            text: "Зимой Петербург украшен праздничной иллюминацией. Это хорошее время для посещения музеев.",
            imageText: "Зимний Петербург",
            image: "images/season-winter-square.jpg",
        }
    };

    const seasonButtons = document.querySelectorAll(".season-btn");
    const seasonTitle = document.getElementById("seasonTitle");
    const seasonText = document.getElementById("seasonText");
    const seasonImage = document.getElementById("seasonImage");

    seasonButtons.forEach(function (button) {
        button.addEventListener("click", function () {

            seasonButtons.forEach(function (item) {
                item.classList.remove("active");
            });

            button.classList.add("active");

            const season = seasons[button.dataset.season];

            if (!season || !seasonTitle || !seasonText || !seasonImage) {
                return;
            }

            seasonTitle.textContent = season.title;
            seasonText.textContent = season.text;

            seasonImage.innerHTML = "";
            const seasonPhoto = document.createElement("img");
            seasonPhoto.src = season.image;
            seasonPhoto.alt = season.imageText;
            seasonPhoto.loading = "lazy";
            seasonImage.appendChild(seasonPhoto);
        });
    });


    //--- Кнопка сезона

    const seasonMore = document.getElementById("seasonMore");

    if (seasonMore) {
        seasonMore.addEventListener("click", function () {

            const title = seasonTitle.textContent;
            const description = seasonText.textContent;

            alert(title + "\n\n" + description);
        });
    }


    //--- Модальные окна

    const placeModal = document.getElementById("placeModal");
    const modalTitle = document.getElementById("modalTitle");
    const modalDescription = document.getElementById("modalDescription");

    document.querySelectorAll(".details-button").forEach(function (button) {

        button.addEventListener("click", function () {

            if (
                !placeModal ||
                !modalTitle ||
                !modalDescription ||
                typeof bootstrap === "undefined"
            ) {
                return;
            }

            modalTitle.textContent =
                button.dataset.title || "Достопримечательность";

            modalDescription.textContent =
                button.dataset.description || "";

            bootstrap.Modal.getOrCreateInstance(placeModal).show();
        });
    });


    //--- Подписка

    const subscribeForm = document.getElementById("subscribeForm");
    const subscribeMessage = document.getElementById("subscribeMessage");

    if (subscribeForm) {
        subscribeForm.addEventListener("submit", function (event) {

            event.preventDefault();

            if (subscribeMessage) {
                subscribeMessage.textContent =
                    "Спасибо! Это демонстрационная форма учебного проекта.";
            }

            subscribeForm.reset();
        });
    }


    //--- Мобильное меню

    document.querySelectorAll("#mainMenu .nav-link").forEach(function (link) {

        link.addEventListener("click", function () {

            const menu = document.getElementById("mainMenu");

            if (
                menu &&
                menu.classList.contains("show") &&
                typeof bootstrap !== "undefined"
            ) {
                bootstrap.Collapse.getOrCreateInstance(menu).hide();
            }
        });
    });


    //--- Поиск

    const searchButton = document.getElementById("searchButton");

    if (searchButton) {
        searchButton.addEventListener("click", function () {

            const searchText = prompt(
                "Введите название достопримечательности:"
            );

            if (!searchText) return;

            const cards = document.querySelectorAll(".place-card");
            let found = false;

            cards.forEach(function (card) {

                const titleElement = card.querySelector("h6");

                if (!titleElement) return;

                const title = titleElement.textContent.toLowerCase();

                if (title.includes(searchText.trim().toLowerCase())) {

                    card.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });

                    card.style.outline = "2px solid #1769c2";

                    setTimeout(function () {
                        card.style.outline = "";
                    }, 2000);

                    found = true;
                }
            });

            if (!found) {
                alert("В популярных местах ничего не найдено.");
            }
        });
    }

});
