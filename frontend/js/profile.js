// js/profile.js

// Get necessary DOM elements
const dashboardSection = document.getElementById('dashboard-section');
const profileSection = document.getElementById('profile-section');
const statusBanner = document.getElementById('status-banner');
const bannerMessage = document.getElementById('banner-message');
const dismissBtn = document.getElementById('dismiss-btn');

// Navigation links
const desktopNavProfile = document.getElementById('desktop-nav-profile');
const mobileNavProfile = document.getElementById('mobile-nav-profile');
const desktopNavHome = document.getElementById('desktop-nav-home');
const mobileNavHome = document.getElementById('mobile-nav-home');

// Profile form elements
const fullNameInput = document.getElementById('full-name');
const usernameInput = document.getElementById('username');
const emailInput = document.getElementById('email');
const profilePicUpload = document.getElementById('profile-pic-upload');
const profilePic = document.getElementById('profile-pic');
const changePicBtn = document.getElementById('change-pic-btn');
const savePersonalBtn = document.getElementById('save-personal-btn');

const ageInput = document.getElementById('age');
const genderInput = document.getElementById('gender');
const heightInput = document.getElementById('height');
const weightInput = document.getElementById('weight');
const activityLevelSelect = document.getElementById('activity-level');
const goalSelect = document.getElementById('goal');
const saveHealthBtn = document.getElementById('save-health-btn');

const dietaryTypeSelect = document.getElementById('dietary-type');
const saveDietBtn = document.getElementById('save-diet-btn');

const changePasswordBtn = document.getElementById('change-password-btn');
const deleteAccountBtn = document.getElementById('delete-account-btn');

// State to store original data for "Cancel" functionality
let originalProfileData = {};

// Helper function to show/hide sections
function showSection(sectionToShow, sectionToHide) {
    sectionToHide.classList.add('hidden');
    sectionToShow.classList.remove('hidden');
}

// Helper function to show status banner
function showStatusBanner(message, type = 'success') {
    bannerMessage.textContent = message;
    statusBanner.style.backgroundColor = type === 'error' ? '#f8d7da' : '#d4edda';
    statusBanner.style.color = type === 'error' ? '#721c24' : '#155724';
    statusBanner.style.border = type === 'error' ? '1px solid #f5c6cb' : '1px solid #c3e6cb';
    statusBanner.classList.remove('hidden');
}

// Function to fetch and display user data
async function fetchUserProfile() {
    try {
        const response = await fetch('/api/profile');
        if (!response.ok) {
            if (response.status === 401) {
                window.location.href = '/login.html';
            }
            throw new Error('Failed to load profile data.');
        }
        const data = await response.json();
        const user = data.user;
        fullNameInput.value = `${user.first_name || ''} ${user.last_name || ''}`.trim();
        usernameInput.value = user.username || '';
        emailInput.value = user.email || '';

        // Now that the backend sends a flat object, we can remove the JSON.parse call
        ageInput.value = user.age || '';
        genderInput.value = user.gender || '';
        heightInput.value = user.height || '';
        weightInput.value = user.weight || '';
        activityLevelSelect.value = user.activity_level || 'sedentary';
        goalSelect.value = user.goal || 'lose';
        
        // Populate the new dietary type field
        dietaryTypeSelect.value = user.dietary_type || 'balanced';

    } catch (error) {
        console.error('Error fetching user profile:', error);
        showStatusBanner('Failed to load profile data. Please try again.', 'error');
    }
}

// Event listeners for navigation
desktopNavProfile.addEventListener('click', (e) => {
    e.preventDefault();
    showSection(profileSection, dashboardSection);
    fetchUserProfile();
});

mobileNavProfile.addEventListener('click', (e) => {
    e.preventDefault();
    showSection(profileSection, dashboardSection);
    fetchUserProfile();
});

desktopNavHome.addEventListener('click', (e) => {
    e.preventDefault();
    showSection(dashboardSection, profileSection);
});

mobileNavHome.addEventListener('click', (e) => {
    e.preventDefault();
    showSection(dashboardSection, profileSection);
});

// Event listener for saving personal info
savePersonalBtn.addEventListener('click', async () => {
    const [first_name, last_name] = fullNameInput.value.split(' ');
    const data = {
        first_name: first_name || '',
        last_name: last_name || '',
        // Removed bio since it's not in the original form
    };
    try {
        const response = await fetch('/api/profile', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        const result = await response.json();
        if (response.ok) {
            showStatusBanner(result.message);
        } else {
            showStatusBanner(result.message, 'error');
        }
    } catch (error) {
        showStatusBanner('An error occurred. Please try again.', 'error');
    }
});

// Event listener for saving health info
saveHealthBtn.addEventListener('click', async () => {
    const data = {
        age: ageInput.value,
        gender: genderInput.value,
        height: heightInput.value,
        weight: weightInput.value,
        activity_level: activityLevelSelect.value,
        goal: goalSelect.value,
    };
    try {
        const response = await fetch('/api/profile/health', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        const result = await response.json();
        if (response.ok) {
            showStatusBanner(result.message);
        } else {
            showStatusBanner(result.message, 'error');
        }
    } catch (error) {
        showStatusBanner('An error occurred. Please try again.', 'error');
    }
});

// Event listener for saving dietary info
saveDietBtn.addEventListener('click', async () => {
    const data = {
        dietary_type: dietaryTypeSelect.value,
    };
    try {
        const response = await fetch('/api/profile/dietary', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        const result = await response.json();
        if (response.ok) {
            showStatusBanner(result.message);
        } else {
            showStatusBanner(result.message, 'error');
        }
    } catch (error) {
        showStatusBanner('An error occurred. Please try again.', 'error');
    }
});

// Add event listeners for other buttons (cancel, change password, delete, etc.)
// ...

dismissBtn.addEventListener('click', () => {
    statusBanner.classList.add('hidden');
});

// Fetch user data when the page loads
document.addEventListener('DOMContentLoaded', fetchUserProfile);
