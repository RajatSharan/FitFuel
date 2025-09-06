const today = new Date().toISOString().slice(0, 10);

const authView = document.getElementById('auth-view');
const dashboardView = document.getElementById('dashboard-view');
const errorAlert = document.getElementById('error-alert');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const logoutBtn = document.getElementById('logout-btn');
const mealsList = document.getElementById('meals-list');
const totalCaloriesElem = document.getElementById('total-calories');
const totalProteinElem = document.getElementById('total-protein');
const logMealForm = document.getElementById('log-meal-form');
const foodSearchInput = document.getElementById('food-search');
const foodResultsList = document.getElementById('food-results');
const foodIdInput = document.getElementById('food-id');

let myChart;

const showDashboard = () => {
    authView.classList.add('d-none');
    dashboardView.classList.remove('d-none');
    fetchAndDisplayMeals();
    fetchAndDisplayProgress();
};

const showAuth = () => {
    dashboardView.classList.add('d-none');
    authView.classList.remove('d-none');
};

const checkAuth = async () => {
    try {
        const response = await api.request('/api/profile');
        document.getElementById('dashboard-username').textContent = response.message.split(',')[0].replace('You have access to the profile', '');
        showDashboard();
    } catch (error) {
        showAuth();
    }
};

loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = e.target.querySelector('#login-username').value;
    const password = e.target.querySelector('#login-password').value;

    try {
        await api.request('/auth/login', 'POST', { username, password });
        checkAuth();
    } catch (error) {
        errorAlert.textContent = error.message;
        errorAlert.classList.remove('d-none');
    }
});

registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = e.target.querySelector('#register-username').value;
    const password = e.target.querySelector('#register-password').value;
    
    try {
        await api.request('/auth/register', 'POST', { username, password });
        alert('Registration successful! Please log in.');
        showAuth();
    } catch (error) {
        errorAlert.textContent = error.message;
        errorAlert.classList.remove('d-none');
    }
});

logMealForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const foodId = foodIdInput.value;
  const servingSize = document.getElementById('serving-size').value;

  try {
    await api.request('/api/meals', 'POST', { foodId, servingSize });
    logMealForm.reset();
    fetchAndDisplayMeals();
  } catch (error) {
    alert(error.message);
  }
});

const fetchAndDisplayMeals = async () => {
    try {
        const meals = await api.request(`/api/meals?date=${today}`);
        mealsList.innerHTML = '';
        let totalCalories = 0;
        let totalProtein = 0;

        meals.forEach(meal => {
            const li = document.createElement('li');
            li.className = 'list-group-item d-flex justify-content-between align-items-center';
            li.innerHTML = `
              <div>
                <strong>${meal.name}</strong><br>
                <small>${meal.serving_size_g}g</small>
              </div>
              <span class="badge bg-primary rounded-pill">
                ${meal.calories} kcal
              </span>
            `;
            mealsList.appendChild(li);
            totalCalories += meal.calories;
            totalProtein += meal.protein;
        });

        totalCaloriesElem.textContent = totalCalories;
        totalProteinElem.textContent = totalProtein;

    } catch (error) {
        console.error('Failed to fetch meals:', error);
    }
};

const fetchAndDisplayProgress = async () => {
    try {
        const progressData = await api.request('/api/progress?range=30');
        const dates = progressData.map(p => p.log_date);
        const weights = progressData.map(p => p.weight_kg);

        if (myChart) {
            myChart.destroy();
        }

        const ctx = document.getElementById('weight-chart').getContext('2d');
        myChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: dates,
                datasets: [{
                    label: 'Weight (kg)',
                    data: weights,
                    borderColor: '#3b5998',
                    tension: 0.4,
                    fill: false,
                    pointRadius: 5,
                    pointHoverRadius: 7
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: { beginAtZero: false }
                }
            }
        });

    } catch (error) {
        console.error('Failed to fetch progress:', error);
    }
};

logoutBtn.addEventListener('click', () => {
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    showAuth();
});

foodSearchInput.addEventListener('input', async (e) => {
    const query = e.target.value;
    foodResultsList.innerHTML = '';
    
    if (query.length < 2) return;

    try {
        const foods = await api.request(`/api/foods?query=${query}`);
        foods.forEach(food => {
            const li = document.createElement('li');
            li.className = 'list-group-item list-group-item-action';
            li.textContent = `${food.name} (${food.calories} kcal)`;
            li.onclick = () => {
                foodIdInput.value = food.id;
                foodSearchInput.value = food.name;
                foodResultsList.innerHTML = '';
            };
            foodResultsList.appendChild(li);
        });
    } catch (error) {
        console.error(error.message);
    }
});

checkAuth();