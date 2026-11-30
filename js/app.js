const light_btn = document.querySelector(".light_btn");
const dark_light = document.querySelector(".dark_btn");
const img = document.querySelector(".input .img");
const input = document.querySelector(".input input");
const cards = document.querySelector(".cards");

const select = document.querySelector(".form select");

let mode = localStorage.getItem("mode") || "light";

if (mode === "light") {
    document.body.classList.remove("dark_mode");
    light_btn.classList.add("hidden");
    dark_light.classList.remove("hidden");
}
else if (mode === "dark") {
    document.body.classList.add("dark_mode");
    light_btn.classList.remove("hidden");
    dark_light.classList.add("hidden");
}

light_btn.addEventListener("click", () => {
    light_btn.classList.add("hidden");
    dark_light.classList.remove("hidden");
    document.body.classList.remove("dark_mode");
    localStorage.setItem("mode", "light");
    img.classList.remove("dark_img")
})

dark_light.addEventListener("click", () => {
    light_btn.classList.remove("hidden");
    dark_light.classList.add("hidden");
    document.body.classList.add("dark_mode");
    localStorage.setItem("mode", "dark");
    img.classList.add("dark_img")
})

const apiUrl = "https://countries-api-steel-theta.vercel.app/api/countries";
let latestRequest = 0;

async function getCounrty(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("So‘rovda muammo bor!");
    }

    const data = await response.json();
    return data.data;
}

function malumotYoz(arr) {
    cards.innerHTML = "";

    if (arr.length === 0) {
        cards.textContent = "Davlat topilmadi.";
        return;
    }

    arr.forEach((country) => {
        const { name, population, region, capital, flag } = country;

        cards.innerHTML += `
            <div class="card">
                <img src="${flag}" alt="${name}">
                <div class="text">
                    <h2>${name}</h2>
                    <p>Population: <span>${population}</span></p>
                    <p>Region: <span>${region}</span></p>
                    <p>Capital: <span>${capital}</span></p>
                </div>
            </div>
        `;
    });
}

async function filterCountry() {
    const requestId = ++latestRequest;
    const url = new URL(apiUrl);
    const text = input.value.trim();
    const region = select.value;

    if (text) {
        url.searchParams.set("name", text);
    }

    if (region) {
        url.searchParams.set("region", region);
    }

    try {
        const countries = await getCounrty(url);

        if (requestId === latestRequest) {
            malumotYoz(countries);
        }
    } catch (error) {
        if (requestId === latestRequest) {
            console.error(error);
            cards.textContent = "Davlatlarni yuklashda xatolik yuz berdi.";
        }
    }
}

async function start() {
    try {
        const countries = await getCounrty(apiUrl);
        const regions = [];

        select.innerHTML = '<option value="" selected>Filter by Region</option>';

        countries.forEach((country) => {
            const borMi = regions.includes(country.region);

            if (!borMi) {
                regions.push(country.region);

                select.innerHTML += `
                    <option value="${country.region}">${country.region}</option>
                `;
            }
        });

        input.value = localStorage.getItem("countrySearch") ?? "";

        const savedRegion = localStorage.getItem("countryRegion");
        select.value = regions.includes(savedRegion) ? savedRegion : "";

        input.addEventListener("input", () => {
            localStorage.setItem("countrySearch", input.value);
            filterCountry();
        });

        select.addEventListener("change", () => {
            localStorage.setItem("countryRegion", select.value);
            filterCountry();
        });

        if (input.value.trim() || select.value) {
            await filterCountry();
        } else {
            malumotYoz(countries);
        }
    } catch (error) {
        console.error(error);
        cards.textContent = "Davlatlarni yuklashda xatolik yuz berdi.";
    }
}

start();