const RecipeApp = (() => {
    console.log("RecipeApp initializing...");

    /* ========= DATA ========= */
    const recipes = [
        {
            id: 1,
            title: "Spaghetti Carbonara",
            time: 25,
            difficulty: "easy",
            description: "Creamy Italian pasta.",
            ingredients: ["pasta", "egg", "cheese", "pepper"],
            steps: ["Boil pasta", "Mix sauce", "Combine"]
        },
        {
            id: 2,
            title: "Chicken Tikka Masala",
            time: 45,
            difficulty: "medium",
            description: "Spicy Indian curry.",
            ingredients: ["chicken", "tomato", "cream", "spices"],
            steps: [
                "Marinate chicken",
                {
                    text: "Cook gravy",
                    substeps: ["Heat oil", "Add spices", "Simmer"]
                }
            ]
        },
        {
            id: 3,
            title: "Greek Salad",
            time: 15,
            difficulty: "easy",
            description: "Fresh vegetable salad.",
            ingredients: ["tomato", "cucumber", "feta", "olive"],
            steps: ["Chop veggies", "Mix", "Serve"]
        }
    ];

    /* ========= STATE ========= */
    let currentFilter = "all";
    let currentSort = "none";
    let searchQuery = "";
    let favorites = JSON.parse(localStorage.getItem("recipeFavorites")) || [];

    /* ========= DOM ========= */
    const recipeContainer = document.querySelector("#recipe-container");
    const filterButtons = document.querySelectorAll("[data-filter]");
    const sortButtons = document.querySelectorAll("[data-sort]");
    const searchInput = document.querySelector("#search-input");
    const clearSearchBtn = document.querySelector("#clear-search");
    const recipeCounter = document.querySelector("#recipe-counter");

    let debounceTimer;

    /* ========= RECURSION ========= */
    const renderSteps = (steps) => `
        <ul>
            ${steps.map(step =>
                typeof step === "string"
                    ? `<li>${step}</li>`
                    : `<li>${step.text}${renderSteps(step.substeps)}</li>`
            ).join("")}
        </ul>
    `;

    /* ========= UI ========= */
    const createRecipeCard = (recipe) => `
        <div class="recipe-card">
            <span class="favorite-btn ${favorites.includes(recipe.id) ? "active" : ""}"
                  data-id="${recipe.id}">❤️</span>

            <h3>${recipe.title}</h3>

            <div class="recipe-meta">
                <span>⏱️ ${recipe.time} min</span>
                <span class="difficulty ${recipe.difficulty}">
                    ${recipe.difficulty}
                </span>
            </div>

            <p>${recipe.description}</p>

            <button class="toggle-btn" data-toggle="ingredients">Ingredients</button>
            <button class="toggle-btn" data-toggle="steps">Steps</button>

            <div class="ingredients-container">
                <ul>${recipe.ingredients.map(i => `<li>${i}</li>`).join("")}</ul>
            </div>

            <div class="steps-container">
                ${renderSteps(recipe.steps)}
            </div>
        </div>
    `;

    const renderRecipes = (list) => {
        recipeContainer.innerHTML = list.map(createRecipeCard).join("");
        recipeCounter.textContent = `Showing ${list.length} of ${recipes.length} recipes`;
    };

    /* ========= FILTERS ========= */
    const applySearch = (list) =>
        list.filter(r =>
            r.title.toLowerCase().includes(searchQuery) ||
            r.ingredients.some(i => i.includes(searchQuery))
        );

    const applyFilter = (list) => {
        if (currentFilter === "favorites")
            return list.filter(r => favorites.includes(r.id));
        if (currentFilter === "quick")
            return list.filter(r => r.time < 30);
        if (currentFilter === "all") return list;
        return list.filter(r => r.difficulty === currentFilter);
    };

    const applySort = (list) => {
        if (currentSort === "name")
            return [...list].sort((a, b) => a.title.localeCompare(b.title));
        if (currentSort === "time")
            return [...list].sort((a, b) => a.time - b.time);
        return list;
    };

    const updateDisplay = () => {
        let result = applySearch(recipes);
        result = applyFilter(result);
        result = applySort(result);
        renderRecipes(result);
    };

    /* ========= FAVORITES ========= */
    const toggleFavorite = (id) => {
        favorites = favorites.includes(id)
            ? favorites.filter(f => f !== id)
            : [...favorites, id];

        localStorage.setItem("recipeFavorites", JSON.stringify(favorites));
        updateDisplay();
    };

    /* ========= EVENTS ========= */
    recipeContainer.addEventListener("click", (e) => {
        if (e.target.classList.contains("favorite-btn")) {
            toggleFavorite(Number(e.target.dataset.id));
        }

        if (e.target.classList.contains("toggle-btn")) {
            const card = e.target.closest(".recipe-card");
            const type = e.target.dataset.toggle;
            card.querySelector(`.${type}-container`).classList.toggle("visible");
        }
    });

    filterButtons.forEach(btn =>
        btn.addEventListener("click", () => {
            currentFilter = btn.dataset.filter;
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            updateDisplay();
        })
    );

    sortButtons.forEach(btn =>
        btn.addEventListener("click", () => {
            currentSort = btn.dataset.sort;
            sortButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            updateDisplay();
        })
    );

    searchInput.addEventListener("input", () => {
        clearSearchBtn.style.display = "inline";
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
            searchQuery = searchInput.value.toLowerCase().trim();
            updateDisplay();
        }, 300);
    });

    clearSearchBtn.addEventListener("click", () => {
        searchInput.value = "";
        searchQuery = "";
        clearSearchBtn.style.display = "none";
        updateDisplay();
    });

    /* ========= INIT ========= */
    updateDisplay();
    console.log("RecipeApp ready!");

    return { init: updateDisplay };
})();
